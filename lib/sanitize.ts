// Plain-text cleaner for names, addresses, messages. React escapes output as well;
// this keeps markup and control characters out of the database in the first place.
export function clean(v: unknown, max: number): string {
  return String(v ?? "")
    .normalize("NFC")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F\u200B-\u200F\u202A-\u202E\u2066-\u2069]/g, "")
    .replace(/[<>]/g, "")
    .replace(/[ \t]+/g, " ")
    .trim()
    .slice(0, max);
}
