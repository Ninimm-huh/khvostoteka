import { mkdir, open, readFile, rm } from "node:fs/promises";
import { basename, join, resolve } from "node:path";

const fileNamePattern = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}\.(jpg|png|webp)$/;
const contentTypes = new Map([
  ["jpg", "image/jpeg"],
  ["png", "image/png"],
  ["webp", "image/webp"],
]);

export function getPhotoContentType(fileName: string) {
  const match = fileNamePattern.exec(fileName);
  return match && match[0] === fileName ? contentTypes.get(match[1]) : undefined;
}

function uploadDir() {
  return resolve(process.env.UPLOAD_DIR || "uploads");
}

function photoPath(fileName: string) {
  if (!getPhotoContentType(fileName)) throw new Error("Недопустимое имя файла фото");
  return join(uploadDir(), fileName);
}

export async function writePhoto(fileName: string, bytes: Uint8Array, written: string[]) {
  const path = photoPath(fileName);
  await mkdir(uploadDir(), { recursive: true });
  const handle = await open(path, "wx");
  written.push(fileName);
  try {
    await handle.writeFile(bytes);
  } finally {
    await handle.close();
  }
}

export function readPhoto(fileName: string) {
  return readFile(photoPath(fileName));
}

export async function removePhoto(fileName: string) {
  // Legacy file names may differ from the format used for new uploads.
  if (!fileName || basename(fileName) !== fileName || /[/\\:\x00-\x1f]/.test(fileName)
    || fileName === "." || fileName === ".." || /[. ]$/.test(fileName)) {
    throw new Error("Недопустимое имя файла фото");
  }
  await rm(join(uploadDir(), fileName), { force: true });
}
