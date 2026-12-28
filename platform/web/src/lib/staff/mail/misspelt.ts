/**
 * 301 The big email hosts' names as they are often mistyped. Mail to one of
 * these never reaches the person, so it's asked about before it goes.
 */
const HOSTS: Record<string, readonly string[]> = {
  "gmail.com": ["gmial.com", "gmai.com", "gmil.com", "gmal.com", "gamil.com", "gnail.com", "gmaill.com", "gmaik.com", "gmsil.com", "gmail.om"],
  "hotmail.com": ["hotmial.com", "hotmal.com", "hotmai.com", "hotmil.com", "hotamil.com", "hotmaill.com"],
  "outlook.com": ["outlok.com", "outloo.com", "outlool.com", "outllok.com"],
  "yahoo.com": ["yaho.com", "yahooo.com", "yhoo.com", "yahho.com", "yhaoo.com"],
  "icloud.com": ["iclod.com", "icoud.com", "iclould.com", "icluod.com"],
};
const RIGHT = new Map(Object.entries(HOSTS).flatMap(([right, wrong]) => wrong.map((w) => [w, right] as const)));

/** Endings that don't exist on the internet, each a slip for ".com". */
const NOT_COM = /\.(con|cim|cmo|ocm|comm|coom|vom|xom|cpm|clm)$/;

/** The address as it was probably meant; null when nothing looks mistyped. */
export function meant(address: string): string | null {
  const at = address.lastIndexOf("@");
  const host = address.slice(at + 1).toLowerCase();
  const dotted = host.replace(NOT_COM, ".com");
  const right = RIGHT.get(dotted) ?? dotted;
  return right === host ? null : `${address.slice(0, at)}@${right}`;
}
