/** The drawn map's colours by day and by night (the land is the element's background when it has one). */
export const MAP_COLORS = {
  light: { land: "#ECE8DF", water: "#BCD7E2", road: "#FFFFFF", park: "#D7E4CB" },
  dark: { land: "#151B2B", water: "#1F3550", road: "#262E44", park: "#1B2A26" },
} as const;
