import type { Lang } from "@/i18n/config";

/**
 * 252 Contracts between Yallapp and its clients. A template (one per
 * language, versioned: an edit is a new row) gives a contract its words; a
 * contract has versions, each an immutable snapshot of the words as sent,
 * with the hash of exactly what is signed. Only the team changes a
 * contract, and only by a new version, which the client signs again; the
 * signed versions stay as they were.
 */

export const CONTRACT_LANGS = ["en", "ar", "tr"] as const satisfies readonly Lang[];

/** The fill-in fields of a template, in the order of the admin's form. */
export const CONTRACT_FIELDS = ["client_company", "service", "service_details", "price", "period", "our_duties", "client_duties"] as const;
export type ContractField = (typeof CONTRACT_FIELDS)[number];
export type ContractFields = Record<ContractField, string>;

/** The longest each field may be. */
export const CONTRACT_FIELD_MAX: Record<ContractField, number> = {
  client_company: 160,
  service: 200,
  service_details: 4000,
  price: 200,
  period: 200,
  our_duties: 4000,
  client_duties: 4000,
};

/** The template's own review: a draft until a lawyer has read it. */
export type ContractTemplateReview = "draft" | "reviewed";

export interface ContractTemplate {
  id: string;
  /** The template's family ("service"): its versions in each language share it. */
  family: string;
  lang: Lang;
  /** 1, 2, …: an edit is a new version; the newest is used for new contracts. */
  version: number;
  name: string;
  title: string;
  /** Lines: "## Heading", "- Point", paragraphs; {{field}} placeholders. */
  body: string;
  review: ContractTemplateReview;
  createdBy: string;
  createdAt: Date;
}

/** A contract as the lists show it. */
export const CONTRACT_STATUSES = ["draft", "sent", "opened", "signed", "new_version", "cancelled"] as const;
export type ContractStatus = (typeof CONTRACT_STATUSES)[number];

/** A version's own state. A version no longer the newest is "superseded" (unless it was signed). */
export const CONTRACT_VERSION_STATUSES = ["draft", "sent", "opened", "signed", "superseded", "cancelled"] as const;
export type ContractVersionStatus = (typeof CONTRACT_VERSION_STATUSES)[number];

export interface Contract {
  id: string;
  /** "YC-7Q2K9D", shown to both sides. */
  number: string;
  /** The client's account on Yallapp, when it has one. */
  clientId: string | null;
  companyName: string;
  /** Where the link and the email code go; the signer proves they read it. */
  recipientEmail: string;
  lang: Lang;
  templateId: string | null;
  status: ContractStatus;
  /** The newest version's number. */
  currentVersion: number;
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
  cancelledAt: Date | null;
  /** 252 When the client's account was deleted: the contract is kept CONTRACT_KEEP_DAYS more, then deleted. */
  accountDeletedAt: Date | null;
  /** 254 The account whose automatic contract this is (one per account); null for a contract the team made. */
  autoClientId: string | null;
  /** 254 The team's note on an automatic contract, added to its services. */
  note: string | null;
  /** 315 When what waits for a signature was first shown in Yallapp Business (lib/contracts/in-app.ts); null: not shown yet, or signed. */
  appShownAt?: Date | null;
}

/** Each side as the version names it (Yallapp's from Admin › Contracts › Yallapp's details). */
export interface ContractParty {
  name: string;
  /** Registration (trade register, tax number), as the team wrote it. */
  registration: string;
  address: string;
  email: string;
}

export interface ContractParties {
  yallapp: ContractParty;
  client: { company: string; email: string };
}

export interface ContractVersion {
  id: string;
  contractId: string;
  version: number;
  status: ContractVersionStatus;
  title: string;
  /** The words as sent, placeholders filled: never changed once sent. */
  body: string;
  fields: ContractFields;
  parties: ContractParties;
  /** SHA-256 (hex) of the canonical content (lib/contracts/content.ts). */
  contentHash: string;
  /** SHA-256 of the signing link's token; a resend replaces it. */
  tokenHash: string | null;
  sentAt: Date | null;
  openedAt: Date | null;
  signedAt: Date | null;
  createdBy: string;
  createdAt: Date;
  /** 254 An automatic contract's services, as a key: a version is made when it changes (not on a plain renewal). */
  servicesKey: string | null;
}

export const SIGNATURE_METHODS = ["typed", "drawn", "touch"] as const;
export type SignatureMethod = (typeof SIGNATURE_METHODS)[number];

export interface ContractSignature {
  id: string;
  contractId: string;
  versionId: string;
  signerName: string;
  signerTitle: string;
  signerEmail: string;
  method: SignatureMethod;
  /** What was typed, for a typed signature. */
  typedText: string | null;
  /** The signature as a PNG data URL. */
  image: string;
  /** The hash of the content signed, as checked at signing. */
  contentHash: string;
  /** The email code that proved the signer reads the email. */
  codeId: string;
  emailVerifiedAt: Date;
  ip: string;
  userAgent: string;
  signedAt: Date;
}

export interface ContractCode {
  id: string;
  versionId: string;
  email: string;
  codeHash: string;
  expiresAt: Date;
  attempts: number;
  /** When the right code was entered; the page then holds a proof (its hash here) until signing. */
  verifiedAt: Date | null;
  proofHash: string | null;
  usedAt: Date | null;
  createdAt: Date;
}

export const CONTRACT_EVENT_KINDS = ["created", "edited", "sent", "resent", "opened", "code_sent", "code_verified", "signed", "new_version", "cancelled"] as const;
export type ContractEventKind = (typeof CONTRACT_EVENT_KINDS)[number];

export interface ContractEvent {
  id: string;
  contractId: string;
  version: number | null;
  kind: ContractEventKind;
  /** A team member's email, "signer", or "system". */
  actor: string;
  ip: string | null;
  userAgent: string | null;
  note: string | null;
  createdAt: Date;
}

/** 252 Yallapp's side of its contracts, as saved in Admin › Contracts. */
export type ContractPartySetting = ContractParty;

export interface ContractFilter {
  clientId?: string;
  /** Contracts sent to this address (an account that has none yet). */
  email?: string;
  statuses?: readonly ContractStatus[];
  /** 254 Only automatic contracts (true), or only the team's (false). */
  auto?: boolean;
  limit?: number;
}

/**
 * 254 An account waiting for its automatic contract to be made or brought
 * up to date: due after a short wait (changes in a row make one version);
 * a failure keeps it here with its error, for the team to see and retry.
 */
export interface ContractSync {
  clientId: string;
  dueAt: Date;
  attempts: number;
  lastError: string | null;
  failedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}
