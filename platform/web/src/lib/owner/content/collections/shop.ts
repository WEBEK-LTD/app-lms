import type { Collection } from "../types";
import { BOUTIQUES } from "./shop-boutiques";
import { CATEGORIES } from "./shop-categories";
import { LIVES } from "./shop-lives";
import { OFFERS, OFFER_REQUESTS } from "./shop-offers";
import { PAY } from "./shop-pay";
import { PRODUCTS } from "./shop-products";
import { REQUESTS } from "./shop-requests";
import { CARD_MESSAGES, SELLING } from "./shop-selling";
import { SETTINGS } from "./shop-settings";

/** 315 A shop (its products kept in Yallapp or on a platform) and a restaurant's menu, as Dashboard › Products and Delivery & offers have them. */
export const SHOP: readonly Collection[] = [...PRODUCTS, ...CATEGORIES, ...OFFERS, ...LIVES, ...BOUTIQUES, ...CARD_MESSAGES, ...REQUESTS, ...OFFER_REQUESTS, ...SETTINGS, ...SELLING, ...PAY];
