import { eq } from "drizzle-orm";
import { requireStaff } from "@/server/auth/guard";
import { db } from "@/server/db";
import { photos } from "@/server/db/schema";
import { getPhotoContentType, readPhoto } from "@/server/photos/storage";

export const runtime = "nodejs";

export async function GET(request: Request, { params }: RouteContext<"/uploads/[file]">) {
  const { file } = await params;
  const contentType = getPhotoContentType(file);
  if (!contentType) return notFound();

  const photo = await db.query.photos.findFirst({
    where: eq(photos.fileName, file),
    columns: { id: true },
    with: { animal: { columns: { status: true, shelterId: true } } },
  });
  if (!photo) return notFound();

  const isHidden = photo.animal.status === "hidden";
  if (isHidden) {
    const staff = await requireStaff().catch(() => null);
    if (staff?.shelterId !== photo.animal.shelterId) return notFound();
  }

  const bytes = await readPhoto(file).catch((error: NodeJS.ErrnoException) => {
    if (error.code === "ENOENT") return null;
    throw error;
  });
  if (!bytes) return notFound();

  const etag = `"${file}"`;
  const headers = {
    "Content-Type": contentType,
    "Cache-Control": isHidden ? "private, no-store" : "private, max-age=0, must-revalidate",
    "X-Content-Type-Options": "nosniff",
    "ETag": etag,
  };
  if (!isHidden && request.headers.get("if-none-match") === etag) {
    return new Response(null, { status: 304, headers });
  }
  return new Response(bytes, { headers });
}

function notFound() {
  return new Response(null, { status: 404, headers: { "Cache-Control": "no-store" } });
}
