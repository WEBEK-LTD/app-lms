import { mobileAppCost } from "./mobile-app-cost";
import { shippingCompanyApp } from "./shipping-company-app";
import { storeAppPlatform } from "./store-app-platform";
import { ticimaxMobileApp } from "./ticimax-mobile-app";
import { turnWordpressWebsiteIntoAnApp } from "./turn-wordpress-website-into-an-app";
import { tutorLmsMobileApp } from "./tutor-lms-mobile-app";
import type { BlogPost } from "./types";
import { woocommerceMobileApp } from "./woocommerce-mobile-app";

export type { BlogPost, BlogText } from "./types";

/** 322 Every article, newest first; of one day, the widest question first. */
export const BLOG_POSTS: BlogPost[] = [storeAppPlatform, turnWordpressWebsiteIntoAnApp, woocommerceMobileApp, mobileAppCost, tutorLmsMobileApp, shippingCompanyApp, ticimaxMobileApp];

export function blogPost(slug: string): BlogPost | undefined {
  return BLOG_POSTS.find((p) => p.slug === slug);
}

export const blogPath = (slug: string) => `/blog/${slug}`;
