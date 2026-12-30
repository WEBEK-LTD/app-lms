import type { Collection } from "../types";
import { DELIVERY } from "./move-delivery";
import { FOOD } from "./move-food";
import { MARKET } from "./move-market";
import { PAYMENTS } from "./move-pay";
import { RIDES } from "./move-rides";

/** 315 Food companies and marketplaces, delivery companies, ride and taxi companies. */
export const MOVE: readonly Collection[] = [...FOOD, ...MARKET, ...DELIVERY, ...RIDES, ...PAYMENTS];
