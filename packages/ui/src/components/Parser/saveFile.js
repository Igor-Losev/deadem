export default function saveFile(blob, name) {
  const url = URL.createObjectURL(blob);

  Object.assign(document.createElement('a'), { download: name, href: url }).click();

  URL.revokeObjectURL(url);
}
