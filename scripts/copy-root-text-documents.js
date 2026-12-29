const fs = require("node:fs/promises");
const path = require("node:path");

async function copyRootTextDocuments(sourceDirectory, destinationDirectory) {
  const entries = await fs.readdir(sourceDirectory, { withFileTypes: true });
  const documents = entries.filter(
    (entry) => entry.isFile() && path.extname(entry.name).toLowerCase() === ".txt",
  );

  await Promise.all(
    documents.map((document) =>
      fs.copyFile(
        path.join(sourceDirectory, document.name),
        path.join(destinationDirectory, document.name),
      ),
    ),
  );
}

module.exports = copyRootTextDocuments;
