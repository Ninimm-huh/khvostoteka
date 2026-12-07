import { eq, inArray } from "drizzle-orm";
import { db } from "../db";
import { photoFileDeletions, photos } from "../db/schema";
import { removePhoto } from "./storage";

export async function purgeQueuedPhotos(fileNames?: string[]) {
  if (fileNames?.length === 0) return 0;
  const entries = await db.select().from(photoFileDeletions)
    .where(fileNames ? inArray(photoFileDeletions.fileName, fileNames) : undefined);

  let failed = 0;
  for (const { fileName } of entries) {
    try {
      await removePhoto(fileName);
      await db.delete(photoFileDeletions).where(eq(photoFileDeletions.fileName, fileName));
    } catch {
      failed++;
    }
  }
  return failed;
}

export async function purgeFailedUpload(fileNames: string[]) {
  if (!fileNames.length) return;
  const storedPhotos = await db.select({ fileName: photos.fileName }).from(photos)
    .where(inArray(photos.fileName, fileNames));
  const referenced = new Set(storedPhotos.map((photo) => photo.fileName));
  const unused = fileNames.filter((fileName) => !referenced.has(fileName));
  if (!unused.length) return;

  await db.insert(photoFileDeletions).values(unused.map((fileName) => ({ fileName })))
    .onConflictDoNothing();
  await purgeQueuedPhotos(unused);
}
