/** Upload limits, shared by the browser (to check before uploading) and the server (to enforce). */

export const MAX_FILE_BYTES = 25 * 1024 * 1024;

/** What can be uploaded, by MIME type. SVGs are allowed but always downloaded, never shown inline. */
export const allowedTypes: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
  "image/avif": "avif",
  "image/gif": "gif",
  "image/svg+xml": "svg",
  "application/pdf": "pdf",
  "text/plain": "txt",
  "text/markdown": "md",
  "application/msword": "doc",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "docx",
  "application/vnd.ms-excel": "xls",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": "xlsx",
  "application/vnd.ms-powerpoint": "ppt",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation": "pptx",
  "application/zip": "zip",
  "application/postscript": "eps",
  "image/vnd.adobe.photoshop": "psd",
  "application/illustrator": "ai",
};

/** Shown inline in the browser (previews). Everything else downloads. */
export function isInlineType(contentType: string): boolean {
  return /^image\/(png|jpeg|webp|avif|gif)$/.test(contentType) || contentType === "application/pdf";
}

/** For <input accept>: the same list as file extensions. */
export const acceptList = Object.values(allowedTypes)
  .map((ext) => `.${ext}`)
  .concat(".jpeg")
  .join(",");

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(bytes < 10 * 1024 * 1024 ? 1 : 0)} MB`;
}

/** A short label for a file type, like "PDF" or "PNG". */
export function typeLabel(contentType: string, name = ""): string {
  const ext = allowedTypes[contentType] ?? name.split(".").pop() ?? "";
  return ext ? ext.toUpperCase() : "File";
}
