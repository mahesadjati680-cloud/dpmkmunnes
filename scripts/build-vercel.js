const fs = require("node:fs/promises");
const path = require("node:path");

async function buildVercel() {
  const projectRoot = path.resolve(__dirname, "..");
  const publicDirectory = path.join(projectRoot, "public");
  await fs.rm(publicDirectory, { recursive: true, force: true });
  await fs.mkdir(publicDirectory, { recursive: true });

  const files = [
    "index.html",
    "about.html",
    "legislation.html",
    "legislation-history.html",
    "news.html",
    "services.html",
    "admin.html",
    "styles.css",
    "admin.css",
    "script.js",
    "admin.js",
    "reset-password.js",
    "intro.js",
    "magnetic.js",
    "page-transition.js",
    "gsap-secondary-effects.js",
    "UU No. 6 Tahun 2025 tentang PEMIRA KM UNNES.txt",
  ];
  for (const file of files) {
    await fs.copyFile(path.join(projectRoot, file), path.join(publicDirectory, file));
  }

  for (const directory of ["images", "arsip"]) {
    await fs.cp(path.join(projectRoot, directory), path.join(publicDirectory, directory), {
      recursive: true,
    });
  }

  const gsapOutput = path.join(publicDirectory, "vendor", "gsap");
  await fs.mkdir(gsapOutput, { recursive: true });
  await fs.copyFile(
    path.join(projectRoot, "node_modules", "gsap", "dist", "gsap.min.js"),
    path.join(gsapOutput, "gsap.min.js"),
  );
  await fs.copyFile(
    path.join(projectRoot, "node_modules", "gsap", "dist", "ScrollTrigger.min.js"),
    path.join(gsapOutput, "ScrollTrigger.min.js"),
  );

  return publicDirectory;
}

if (require.main === module) {
  buildVercel()
    .then((output) => console.info(`Vercel public assets built in ${output}`))
    .catch((error) => {
      console.error("Vercel build failed:", error.message);
      process.exitCode = 1;
    });
}

module.exports = buildVercel;
