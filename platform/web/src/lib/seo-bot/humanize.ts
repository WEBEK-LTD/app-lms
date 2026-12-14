/** 269 "car-showroom" as "Car showroom": an address's last part as words, for what tells a page apart. */
export function humanize(slug: string): string {
  const words = slug.replace(/[-_]+/g, " ").trim();
  return words ? words[0]!.toUpperCase() + words.slice(1) : "";
}
