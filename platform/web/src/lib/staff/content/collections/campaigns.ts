import type { AdminArea } from "../types";
import { campaignAudience, mailAudiences } from "./campaigns-audience";
import { contactsExport, contactsImport, mailContacts, mailNever } from "./campaigns-contacts";
import { mailBlocks, mailDesign } from "./campaigns-design";
import { emailCampaigns, mailRecipients } from "./campaigns-list";
import { mailTemplates } from "./campaigns-templates";
import { CAMPAIGN_SAYS } from "./campaigns-words";

/** 326 Admin › Email campaigns: the campaigns with their email builder and reports, and the pages beside them (templates, audiences, contacts, addresses never mailed). */
export const campaignsArea: AdminArea = {
  collections: [emailCampaigns, mailRecipients, campaignAudience, mailDesign, mailBlocks, mailTemplates, mailAudiences, mailContacts, contactsImport, contactsExport, mailNever],
  says: CAMPAIGN_SAYS,
  pages: {
    "email-campaigns": "email-campaigns",
    "email-campaigns/new": "email-campaigns",
    "email-campaigns/[id]": "email-campaigns",
    "email-campaigns/[id]/report": "email-campaigns",
    "email-campaigns/templates": "mail-templates",
    "email-campaigns/audiences": "mail-audiences",
    "email-campaigns/contacts": "mail-contacts",
    "email-campaigns/never-mailed": "mail-never",
  },
};
