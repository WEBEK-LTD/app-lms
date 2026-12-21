/**
 * 291.2 The currency most people use in each country (ISO 3166 region to
 * ISO 4217 code), to guess a visitor's currency from the browser's region
 * ("de-DE" is EUR). Only a first guess: the visitor chooses any currency on
 * the page. Countries that use the dollar, and ones not listed, are USD.
 * No imports: client components read it.
 */

const EURO = ["AD", "AT", "BE", "BG", "CY", "DE", "EE", "ES", "FI", "FR", "GR", "HR", "IE", "IT", "LT", "LU", "LV", "MC", "ME", "MT", "NL", "PT", "SI", "SK", "SM", "VA", "XK"];

const OWN: Record<string, string> = {
  AE: "AED", AF: "AFN", AL: "ALL", AM: "AMD", AO: "AOA", AR: "ARS", AU: "AUD", AZ: "AZN",
  BA: "BAM", BD: "BDT", BH: "BHD", BI: "BIF", BN: "BND", BO: "BOB", BR: "BRL", BT: "BTN", BW: "BWP", BY: "BYN", BZ: "BZD",
  CA: "CAD", CD: "CDF", CH: "CHF", CL: "CLP", CN: "CNY", CO: "COP", CR: "CRC", CU: "CUP", CV: "CVE", CZ: "CZK",
  DJ: "DJF", DK: "DKK", DO: "DOP", DZ: "DZD",
  EG: "EGP", ER: "ERN", ET: "ETB",
  FJ: "FJD", GB: "GBP", GE: "GEL", GH: "GHS", GM: "GMD", GN: "GNF", GT: "GTQ", GY: "GYD",
  HK: "HKD", HN: "HNL", HT: "HTG", HU: "HUF",
  ID: "IDR", IL: "ILS", IN: "INR", IQ: "IQD", IR: "IRR", IS: "ISK",
  JM: "JMD", JO: "JOD", JP: "JPY",
  KE: "KES", KG: "KGS", KH: "KHR", KM: "KMF", KR: "KRW", KW: "KWD", KZ: "KZT",
  LA: "LAK", LB: "LBP", LK: "LKR", LR: "LRD", LS: "LSL", LY: "LYD",
  MA: "MAD", MD: "MDL", MG: "MGA", MK: "MKD", MM: "MMK", MN: "MNT", MO: "MOP", MR: "MRU", MU: "MUR", MV: "MVR", MW: "MWK", MX: "MXN", MY: "MYR", MZ: "MZN",
  NA: "NAD", NG: "NGN", NI: "NIO", NO: "NOK", NP: "NPR", NZ: "NZD",
  OM: "OMR", PE: "PEN", PG: "PGK", PH: "PHP", PK: "PKR", PL: "PLN", PY: "PYG", QA: "QAR",
  RO: "RON", RS: "RSD", RU: "RUB", RW: "RWF",
  SA: "SAR", SB: "SBD", SC: "SCR", SD: "SDG", SE: "SEK", SG: "SGD", SL: "SLE", SO: "SOS", SR: "SRD", SS: "SSP", SY: "SYP", SZ: "SZL",
  TH: "THB", TJ: "TJS", TM: "TMT", TN: "TND", TO: "TOP", TR: "TRY", TT: "TTD", TW: "TWD", TZ: "TZS",
  UA: "UAH", UG: "UGX", UY: "UYU", UZ: "UZS",
  VE: "VES", VN: "VND", VU: "VUV", WS: "WST", YE: "YER", ZA: "ZAR", ZM: "ZMW",
};

/** "DE" is EUR, "EG" EGP; a dollar country, an unknown one or none: USD. */
export function currencyForRegion(region: string | null | undefined): string {
  const code = region?.trim().toUpperCase() ?? "";
  if (EURO.includes(code)) return "EUR";
  return OWN[code] ?? "USD";
}

/**
 * The region of the browser's first language that names one: ["ar-EG", "en"]
 * is EG; ["en"] none. A numeric region ("es-419") isn't a country.
 */
export function browserRegion(languages: readonly string[] | null | undefined): string | null {
  for (const tag of languages ?? []) {
    const region = tag.split(/[-_]/).slice(1).find((part) => /^[A-Za-z]{2}$/.test(part));
    if (region) return region.toUpperCase();
  }
  return null;
}
