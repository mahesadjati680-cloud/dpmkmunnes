require("dotenv").config();

const readline = require("node:readline/promises");
const mongoose = require("mongoose");
const { hashPassword } = require("../admin-auth");

function promptHidden(prompt) {
  const input = process.stdin;
  if (!input.isTTY || typeof input.setRawMode !== "function") {
    return Promise.reject(new Error("Jalankan perintah ini langsung di terminal."));
  }

  return new Promise((resolve, reject) => {
    let value = "";
    const cleanup = () => {
      input.off("data", onData);
      input.setRawMode(false);
      input.pause();
    };
    const onData = (chunk) => {
      for (const character of chunk) {
        if (character === "\u0003") {
          cleanup();
          process.stdout.write("\n");
          reject(new Error("Pembuatan akun dibatalkan."));
          return;
        }
        if (character === "\r" || character === "\n") {
          cleanup();
          process.stdout.write("\n");
          resolve(value);
          return;
        }
        if (character === "\u007f" || character === "\b") {
          value = Array.from(value).slice(0, -1).join("");
        } else if (character >= " ") {
          value += character;
        }
      }
    };

    process.stdout.write(prompt);
    input.setRawMode(true);
    input.setEncoding("utf8");
    input.resume();
    input.on("data", onData);
  });
}

async function main() {
  if (!process.env.MONGODB_URI) {
    throw new Error("Isi MONGODB_URI pada .env terlebih dahulu.");
  }

  const prompt = readline.createInterface({ input: process.stdin, output: process.stdout });
  let username;
  let email;
  try {
    username = (await prompt.question("Nama pengguna admin: ")).trim().toLowerCase();
    email = (await prompt.question("Email admin: ")).trim().toLowerCase();
  } finally {
    prompt.close();
  }
  if (!/^[a-z0-9._-]{3,100}$/.test(username)) {
    throw new Error("Nama pengguna harus 3-100 karakter: huruf kecil, angka, titik, _ atau -.");
  }
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error("Masukkan alamat email admin yang valid.");
  }

  await mongoose.connect(process.env.MONGODB_URI, {
    dbName: process.env.MONGODB_DB || "dpm_km_unnes",
    serverSelectionTimeoutMS: 10000,
  });
  try {
    const users = mongoose.connection.collection("users");
    await users.createIndex({ username: 1 }, { unique: true });
    const existing = await users.findOne({ username }, { projection: { role: 1 } });
    if (existing) {
      if (existing.role !== "admin") {
        throw new Error("Nama pengguna sudah dipakai akun non-admin; email tidak diperbarui.");
      }
      await users.updateOne({ username, role: "admin" }, { $set: { email } });
      console.info("Email akun admin berhasil diperbarui tanpa mengubah kata sandi.");
      return;
    }

    const password = await promptHidden("Kata sandi (minimal 16 karakter, tidak ditampilkan): ");
    if (Array.from(password).length < 16 || Buffer.byteLength(password, "utf8") > 1024) {
      throw new Error("Kata sandi harus minimal 16 karakter dan maksimal 1024 byte.");
    }
    const confirmation = await promptHidden("Ulangi kata sandi: ");
    if (password !== confirmation) throw new Error("Kata sandi tidak sama.");

    await users.insertOne({
      username,
      email,
      passwordHash: await hashPassword(password),
      role: "admin",
      isActive: true,
      createdAt: new Date(),
    });
    console.info("Akun admin berhasil dibuat di koleksi users.");
  } catch (error) {
    if (error.code === 11000) throw new Error("Nama pengguna tersebut sudah terdaftar.");
    throw error;
  } finally {
    await mongoose.disconnect();
  }
}

main().catch((error) => {
  console.error("Gagal membuat akun admin:", error.message);
  process.exitCode = 1;
});
