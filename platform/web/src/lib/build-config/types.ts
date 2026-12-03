import type { AppType, AppVertical } from "../data/types";

/** TypeScript view of docs/build-config.schema.json (schema_version 1). */

export const APP_FONTS = [
  "Bricolage Grotesque",
  "Plus Jakarta Sans",
  "Outfit",
  "Manrope",
  "DM Sans",
  "Lexend",
] as const;
export type AppFont = (typeof APP_FONTS)[number];

export const APP_TEMPLATES = ["classic", "bold", "minimal"] as const;

export interface BuildConfig {
  schema_version: 1;
  client_id?: string;
  /** The engine: the module the build includes (lib/app/kinds.ts). */
  app_type: AppType;
  /** 20 The kind of business; left out when the app has none. */
  vertical?: AppVertical;
  /** 104.6 "courier": a delivery company's second app for its couriers; 105.2 "driver": a ride company's for its drivers; 115 "vendor": a marketplace's for its places; 116 "staff": a school's or academy's for its teachers and staff; left out for the customers' app. */
  role?: "customer" | "courier" | "driver" | "vendor" | "staff";
  /** 104.8.4 Only in Yallapp Courier, Yallapp's own courier app for every company that picks it. */
  courier_hub?: boolean;
  /** Only for apps whose content isn't served by the WordPress plugin. */
  api_base_url?: string;
  /** 34 Own API apps Yallapp signs people in to: the hosted API's address for the app, for sign-in and the account. */
  auth_base_url?: string;
  /** 241 WordPress apps whose host doesn't serve /wp-json/: the plugin's `?rest_route=` base on the site (lib/app/rest-base.ts). */
  rest_base?: string;
  app_name: string;
  short_name: string;
  site_url: string;
  android_package: string;
  ios_bundle_id: string;
  version_name: string;
  version_code: number;
  branding: {
    primary_color: string;
    splash_color: string;
    template: (typeof APP_TEMPLATES)[number];
    font: AppFont;
    icon_url?: string;
    logo_url?: string;
  };
  firebase?: {
    android_config_url?: string;
    ios_config_url?: string;
  };
  /** 44 Where the app sends its usage statistics; left out of the preview's config. */
  analytics?: {
    events_url: string;
    key: string;
  };
  /** 36 Huawei Push Kit (agconnect-services.json), for phones without Google Play services. */
  huawei?: {
    agconnect_config_url?: string;
  };
  /** 46 Links that open the app (App Links, Universal Links) and where crash reports go. */
  links?: {
    app_id: string;
    yallapp_base_url: string;
    site_base_url?: string;
    /** 48 The site's own paths that open the app on Android (permalink bases). */
    site_paths?: string[];
    crash_report_url: string;
  };
  /** 188 The app's Stripe PaymentSheet: the owner's Apple Pay merchant ID (Payments › Stripe). */
  payments?: {
    apple_pay_merchant_id?: string;
  };
}

/** Field rules, kept identical to the patterns in the schema. */
export const RULES = {
  appNameMax: 30,
  shortNameMax: 12,
  androidPackage: /^[a-z][a-z0-9_]*(\.[a-z][a-z0-9_]*)+$/,
  iosBundleId: /^[A-Za-z][A-Za-z0-9-]*(\.[A-Za-z][A-Za-z0-9-]*)+$/,
  versionName: /^\d+\.\d+\.\d+$/,
  color: /^#[0-9A-Fa-f]{6}$/,
  httpsUrl: /^https:\/\//,
} as const;
