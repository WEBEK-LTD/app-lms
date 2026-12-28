/** 300 The names of the filters in the address of the website's pages; the tabs keep them from one to the next. */
export const FILTER_PARAMS = ["area", "country", "city", "channel", "source", "campaign", "device", "os", "browser", "lang", "page"] as const;
export type FilterParam = (typeof FILTER_PARAMS)[number];

export const FILTER_LABEL: Record<FilterParam, string> = {
  area: "Site",
  country: "Country",
  city: "City",
  channel: "Came through",
  source: "Source",
  campaign: "Campaign",
  device: "Device",
  os: "System",
  browser: "Browser",
  lang: "Language",
  page: "Saw the page",
};
