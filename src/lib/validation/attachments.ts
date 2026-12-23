export function attachmentsTooLarge(files: File[]) {
  return files.reduce((total, file) => total + file.size, 0) > 4 * 1024 * 1024;
}
