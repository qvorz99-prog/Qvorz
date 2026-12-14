// Shrinks a phone photo or screenshot in the browser so the upload stays small
// (Vercel accepts at most about 4.5 MB per request).
export async function prepareReceipt(file: File): Promise<File> {
  try {
    const bmp = await createImageBitmap(file);
    const scale = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bmp.width * scale);
    canvas.height = Math.round(bmp.height * scale);
    canvas.getContext("2d")!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
    const blob: Blob | null = await new Promise((r) => canvas.toBlob(r, "image/jpeg", 0.8));
    if (blob) return new File([blob], "receipt.jpg", { type: "image/jpeg" });
  } catch {
    // fall through: send the original if it is small enough
  }
  if (file.size > 3_500_000) throw new Error("This image is too large. Please upload a screenshot of the receipt.");
  return file;
}
