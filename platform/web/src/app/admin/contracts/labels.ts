import type { ContractStatus, ContractVersionStatus } from "@/lib/contracts/types";

/** 252 The admin's words for a contract's and a version's status (the admin is in English). */
export const STATUS_LABEL: Record<ContractStatus, string> = {
  draft: "Draft",
  sent: "Sent",
  opened: "Opened",
  signed: "Signed",
  new_version: "New version waiting",
  cancelled: "Cancelled",
};

export const STATUS_TONE: Record<ContractStatus, "success" | "warn" | "danger" | "neutral" | "info"> = {
  draft: "neutral",
  sent: "info",
  opened: "info",
  signed: "success",
  new_version: "warn",
  cancelled: "danger",
};

export const VERSION_LABEL: Record<ContractVersionStatus, string> = {
  draft: "Draft",
  sent: "Sent",
  opened: "Opened",
  signed: "Signed",
  superseded: "Replaced",
  cancelled: "Cancelled",
};

export const LANG_NAME: Record<string, string> = { en: "English", ar: "Arabic", tr: "Turkish" };
