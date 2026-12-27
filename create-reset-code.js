require("dotenv").config();

const crypto = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");

const envPath = path.join(__dirname, "..", ".env");
const resetCode = crypto.randomBytes(32).toString("base64url");
const env = fs.existsSync(envPath) ? fs.readFileSync(envPath, "utf8") : "";
const updatedEnv = /^ADMIN_PASSWORD_RESET_CODE=.*$/m.test(env)
  ? env.replace(/^ADMIN_PASSWORD_RESET_CODE=.*$/m, `ADMIN_PASSWORD_RESET_CODE=${resetCode}`)
  : `${env.trimEnd()}\nADMIN_PASSWORD_RESET_CODE=${resetCode}\n`;

fs.writeFileSync(envPath, updatedEnv);
console.info("Kode pemulihan admin baru telah dibuat.");
console.info("Kode pemulihan:");
console.info(resetCode);
console.info("Simpan kode ini dengan aman dan restart server.");
