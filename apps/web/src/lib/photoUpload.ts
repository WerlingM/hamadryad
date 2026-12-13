import { authFetch } from "./authFetch";

const MAX_EDGE = 2048;
const JPEG_QUALITY = 0.85;

/**
 * Shrink a photo so its longest edge is at most 2048 px and re-encode it as JPEG. Phone photos
 * are often 4–12 MB; this keeps uploads fast and storage small. Also drops EXIF data, including location.
 */
export async function shrinkPhoto(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("Could not read that image."))), "image/jpeg", JPEG_QUALITY)
  );
}

/** Upload image bytes; returns the storage path to pass to addPlantingPhoto. */
export async function uploadPhoto(image: Blob): Promise<string> {
  const res = await authFetch("/upload", { method: "POST", headers: { "content-type": image.type }, body: image });
  const body = (await res.json().catch(() => ({}))) as { storagePath?: string; error?: string };
  if (!res.ok || !body.storagePath) throw new Error(body.error ?? "The photo couldn't be uploaded. Try again.");
  return body.storagePath;
}
