const fs = require("node:fs/promises");
const path = require("node:path");
const copyRootTextDocuments = require("./copy-root-text-documents");
const projectRoot = path.resolve(__dirname, "..");

async function buildVercel(outputDirectory = path.join(projectRoot, "public")) {
  const resolvedOutput = path.resolve(outputDirectory);
  if (resolvedOutput === projectRoot || !resolvedOutput.startsWith(`${projectRoot}${path.sep}`)) {
    throw new Error("Direktori output Vercel harus berada di dalam proyek.");
  }

  await fs.rm(resolvedOutput, { recursive: true, force: true });
  await fs.mkdir(resolvedOutput, { recursive: true });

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
  ];
  for (const file of files) {
    await fs.copyFile(path.join(projectRoot, file), path.join(resolvedOutput, file));
  }
  await copyRootTextDocuments(projectRoot, resolvedOutput);

  for (const directory of ["images"]) {
    await fs.cp(path.join(projectRoot, directory), path.join(resolvedOutput, directory), {
      recursive: true,
    });
  }

  const gsapOutput = path.join(resolvedOutput, "vendor", "gsap");
  await fs.mkdir(gsapOutput, { recursive: true });
  await fs.copyFile(
    path.join(projectRoot, "node_modules", "gsap", "dist", "gsap.min.js"),
    path.join(gsapOutput, "gsap.min.js"),
  );
  await fs.copyFile(
    path.join(projectRoot, "node_modules", "gsap", "dist", "ScrollTrigger.min.js"),
    path.join(gsapOutput, "ScrollTrigger.min.js"),
  );

  return resolvedOutput;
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
