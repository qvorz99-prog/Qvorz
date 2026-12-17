import { randomBytes } from "crypto";

export type Img = { buf: Buffer; ext: "jpg" | "png" | "webp"; mime: string };

// Only jpg / png / webp. The declared type AND the real file header must agree.
// SVG, HTML, PHP, EXE and anything else is rejected.
export async function readImage(file: File, maxBytes: number): Promise<Img | { error: string }> {
  if (file.size === 0) return { error: "The file is empty." };
  if (file.size > maxBytes) return { error: `The image is larger than ${(maxBytes / 1048576).toFixed(1)} MB.` };
  const buf = Buffer.from(await file.arrayBuffer());
  let kind: Img | null = null;
  if (buf.length > 12 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) kind = { buf, ext: "jpg", mime: "image/jpeg" };
  else if (buf.length > 12 && buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) kind = { buf, ext: "png", mime: "image/png" };
  else if (buf.length > 12 && buf.toString("ascii", 0, 4) === "RIFF" && buf.toString("ascii", 8, 12) === "WEBP") kind = { buf, ext: "webp", mime: "image/webp" };
  if (!kind) return { error: "Only JPG, PNG or WEBP images are allowed." };
  const declared = (file.type || "").toLowerCase();
  if (declared && !["image/jpeg", "image/jpg", "image/png", "image/webp"].includes(declared)) {
    return { error: "Only JPG, PNG or WEBP images are allowed." };
  }
  return kind;
}

// Random file name, extension from the real file type (never from the uploaded name).
export const randomName = (dir: string, ext: string) => `${dir}/${randomBytes(16).toString("hex")}.${ext}`;
