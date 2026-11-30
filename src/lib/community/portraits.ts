/** Generated fictional portraits; identifiers, not bundled URLs, are stored in the database. */
const images = import.meta.glob<string>("/src/assets/portraits/*.{jpg,svg}", {
  eager: true,
  query: "?url",
  import: "default",
});
export const portraitCatalog = Object.fromEntries(
  Object.entries(images).map(([path, url]) => [
    path
      .split("/")
      .at(-1)
      ?.replace(/\.(jpg|svg)$/, ""),
    url,
  ]),
);

// Preserve identifiers assigned by the earlier 15-image migration before generation was stopped.
for (const group of ["male", "female"]) {
  for (let number = 11; number <= 15; number++) {
    portraitCatalog[`${group}-${number}`] = portraitCatalog[`${group}-0${number - 10}`] ?? "";
  }
}

export function predefinedPortraitUrl(path: string): string | null {
  const match = /\/predefined\/(male-\d{2}|female-\d{2}|neutral-\d{2})$/.exec(path);
  const id = match?.[1];
  return id ? (portraitCatalog[id] ?? null) : null;
}
