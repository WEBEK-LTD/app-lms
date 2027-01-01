/**
 * What the audit log records (roadmap 11.7): an action key per kind of
 * change, with the label the Audit log page shows.
 */
export const AUDIT_ACTIONS = {
  "client.add": "Client added",
  "client.activate": "Client activated",
  "client.renew": "License extended or plan changed",
  "client.suspend": "Client suspended",
  "client.reinstate": "Client reinstated",
  "client.details": "Client details edited",
  "client.hosted_api": "Hosted API switched",
  "client.wordpress_ready": "WordPress site ready",
  "client.app_switches": "App switches",
  "client.travel_parts": "Travel parts",
  // 259
  "client.review_mode": "Reviewer sign-in",
  // 132
  "client.prime_gift": "Prime given as a gift",
  "client.prime_gift_remove": "Prime gift removed",
  "design.add": "Design added",
  "design.edit": "Design edited",
  "design.delete": "Design deleted",
  "design.hide": "Built-in design hidden or shown",
  "client.license_key": "New license key",
  "client.release_site": "Website released",
  "client.manage_app": "Client's dashboard opened",
  "client.app_settings": "Client's app changed",
  // 132.110 Working in a client's account; 132.111 to 132.114 apps made, moved and copied for clients.
  "client.staff_action": "Action in a client's account",
  "client.app_created": "App created for a client",
  "app.move_requested": "App move: approval code sent",
  "app.move_approved": "App move approved",
  "app.move_declined": "App move declined",
  "app.move_cancelled": "App move cancelled",
  "app.move_expired": "App move expired",
  "app.move_code_failed": "App move: wrong code",
  "app.moved": "App moved to another account",
  "app.copied": "App copied",
  "client.email": "Email sent again",
  "client.app_users": "App users changed",
  "client.notification": "Notification sent",
  "build.rerun": "Build run again",
  "build.mark_failed": "Build marked as not finished",
  // 316
  "file_request.approved": "File request approved",
  "file_request.rejected": "File request rejected",
  // 46
  "crash.status": "Crash marked resolved or opened again",
  // 78.3
  "alert.resolve": "Alert marked done",
  "publishing.status": "Publishing status changed",
  "publishing.notes": "Publishing notes saved",
  // 138
  "publishing.accounts": "Publishing accounts changed",
  "publishing.move": "App moved to another publishing account",
  "release.upload": "Plugin release uploaded",
  "release.publish": "Plugin release published",
  "release.unpublish": "Plugin release unpublished",
  "release.delete": "Plugin release deleted",
  "payout.release": "Payout released",
  // 95.2 A client paid a plan by bank transfer and the team recorded it.
  "payments.bank_transfer": "Bank transfer recorded",
  // 291.11 Test payments (an invoice is its payment) and test shop sales taken off, or brought back.
  "payments.delete": "Payments deleted",
  "payments.restore": "Deleted payments brought back",
  // 291.12 Paid, and given by our team itself.
  "payments.given": "Payment given by hand",
  // 291.12 A client's automatic renewal, by our team: stopped at Stripe or PayPal, or closed because it was stopped there.
  "renewals.stop": "Renewal stopped",
  "renewals.closed": "Renewal closed as stopped",
  // 47
  "payment.refund": "Payment refunded",
  "settings.save": "Platform setting saved",
  "settings.reset": "Platform setting removed",
  "plan.save": "Plan saved",
  "plan.reset": "Plan back to default",
  "plan.limits": "Plan features and limits changed",
  "plan.availability": "Plan availability changed",
  // 133 Plans for both families: added, copied, ordered, archived; the team's own limits; add-ons.
  "plan.add": "Plan added",
  "plan.duplicate": "Plan duplicated",
  "plan.order": "Plans reordered",
  "plan.archive": "Plan archived",
  "plan.unarchive": "Plan brought back",
  "plan.extras": "Plans' own limits or lifetime note changed",
  "plan.trial": "Free trial changed",
  "plan.regular_editor": "Regular editor opened or closed to new customers",
  "addon.save": "Add-on saved",
  "addon.delete": "Add-on removed",
  "addon.top": "Top plans for add-ons changed",
  "addon.grant": "Add-on given to a client",
  "addon.cancel": "Client's add-on ended by the team",
  "addon.task": "Add-on task updated",
  // 238 Yalla LMS & theme
  "yalla.prices": "Yalla LMS & theme prices saved",
  "yalla.discount": "Plan discount on Yalla LMS & theme changed",
  "yalla.grant": "Yalla LMS & theme year given to a client",
  "yalla.suspend": "Yalla LMS & theme code suspended",
  "yalla.unsuspend": "Yalla LMS & theme code restored",
  "yalla.release": "Yalla LMS & theme code's site released by the team",
  // 251
  "yalla.catalog": "Yalla bundle and sites per code saved",
  "yalla.rules": "Yalla rules per plan saved",
  "yalla.revoke": "Yalla LMS & theme code revoked",
  "yalla.issue": "Yalla LMS & theme code issued by hand",
  // 252 Contracts
  "contract.create": "Contract created",
  "contract.edit": "Contract changed (draft, or a new version sent)",
  "contract.send": "Contract sent to sign",
  "contract.resend": "Contract's link sent again",
  "contract.cancel": "Contract cancelled",
  "contract.template": "Contract template saved",
  "contract.party": "Yallapp's contract details saved",
  // 254 Automatic contracts
  "contract.auto_retry": "Automatic contract tried again",
  "contract.auto_note": "Automatic contract's note saved (a new version sent)",
  "contract.needed": "An account's contract marked not needed, or needed again",
  "contract.subscribers": "Contracts sent to current subscribers without one",
  "switches.save": "Switches changed",
  // 255 Custom apps and who may use them.
  "custom_app.add": "Custom app added",
  "custom_app.edit": "Custom app changed",
  "custom_app.assign": "Custom app assigned",
  "custom_app.unassign": "Custom app assignment removed",
  "custom_app.kit": "Custom app store kit changed",
  "custom_app.look": "Custom app changed in Studio",
  "custom_app.look_reset": "Custom app's Studio changes reset",
  "team.invite": "Team member invited",
  "team.role": "Team role changed",
  "team.remove": "Team member removed",
  // 301
  "mailbox.add": "Mailbox connected",
  "mailbox.edit": "Mailbox changed",
  "mailbox.people": "Who uses a mailbox changed",
  "mailbox.remove": "Mailbox removed",
  "mailbox.send": "Email sent from a team mailbox",
  // 70 Two-step sign-in
  "team.two_step_required": "Two-step sign-in for the team changed",
  "team.two_step_reset": "Team member's two-step sign-in reset",
  // 125 VIP: account managers and the calls clients ask for
  "team.profile": "Team member's contact card saved",
  "client.account_manager": "Account manager chosen",
  "client.team_note": "Team note on the client saved",
  "client.call": "Call with the account manager confirmed, moved or cancelled",
  "content.update": "Website content saved",
  "content.reset": "Website content back to default",
  "email_template.update": "Email template saved",
  "email_template.reset": "Email template back to default",
  "coupon.create": "Coupon created",
  "coupon.update": "Coupon saved",
  "coupon.enable": "Coupon turned on",
  "coupon.disable": "Coupon turned off",
  // 124 Occasions: an offer for a season, with its coupon
  "occasion.create": "Occasion created",
  "occasion.update": "Occasion saved",
  "occasion.next_year": "Occasion run again next year",
  // 253 Where the team is with a New Year buyer's website.
  "occasion.website": "Occasion website status changed",
  "occasion.delete": "Occasion deleted",
  "announcement.create": "Announcement created",
  "announcement.update": "Announcement saved",
  "announcement.email": "Announcement emailed",
  "announcement.end": "Announcement ended",
  "announcement.delete": "Announcement deleted",
  "demo.setup": "Demo apps created or refreshed",
  "demo.build": "Demo app build started",
  "demo.download": "Demo download changed",
  // 51 Media storage
  "storage.add": "Storage pack added",
  "storage.remove": "Storage pack removed",
  // 66 Deleting a Yallapp account
  "account_deletion.done": "Account deleted",
  "account_deletion.cancelled": "Account deletion request cancelled",
  // 73 Deleted apps
  "app_deletion.restore": "Deleted app restored",
  "app_deletion.purge": "Deleted app deleted for good",
  // 114 Email campaigns
  "mail.campaign_save": "Email campaign saved",
  "mail.campaign_delete": "Email campaign deleted",
  "mail.campaign_duplicate": "Email campaign duplicated",
  "mail.campaign_archive": "Email campaign archived or restored",
  "mail.test": "Test email sent",
  "mail.send": "Email campaign sent",
  "mail.schedule": "Email campaign scheduled",
  "mail.unschedule": "Email campaign schedule removed",
  "mail.pause": "Email campaign paused",
  "mail.resume": "Email campaign resumed",
  "mail.cancel": "Email campaign cancelled",
  "mail.template_save": "Email template saved",
  "mail.template_delete": "Email template deleted",
  "mail.segment_save": "Audience saved",
  "mail.segment_delete": "Audience deleted",
  "mail.suppress": "Address kept from campaigns",
  "mail.unsuppress": "Address allowed in campaigns again",
  "mail.contact_add": "Contact added",
  "mail.contact_import": "Contacts imported",
  "mail.contact_update": "Contact changed",
  "mail.contact_tag": "Contacts tagged or untagged",
  "mail.contact_delete": "Contacts deleted",
  "mail.contact_export": "Contacts exported",
  // The app-builder bot's dictionary
  "bot.phrase_add": "Bot phrase added",
  "bot.phrase_remove": "Bot phrase removed",
  "bot.phrase_switch": "Built-in bot phrase switched off or on",
  "bot.unmatched_map": "Unmatched phrase added to the bot's dictionary",
  "bot.unmatched_ignore": "Unmatched phrase ignored",
  // The website's live activity card
  "live.entry_add": "Live activity entry added",
  "live.entry_hide": "Live activity entry hidden or shown",
  "live.entry_delete": "Live activity entry deleted",
  // Customer reviews on the home page
  "review.add": "Review added",
  "review.hide": "Review hidden or shown",
  "review.move": "Review moved",
  "review.delete": "Review deleted",
  // 106 Studio Market: the team's review of a template's first publish
  "market.approve": "Studio Market template approved and published",
  "market.changes": "Studio Market template sent back with notes",
  // 106.2 The daily job: a buyer's plan for a template ended; and the team changing a licence's end date.
  "market.licence_ended": "Studio Market plan ended (daily job)",
  "market.licence_end_date": "Studio Market licence end date changed",
  // 106.11 The designer's money.
  "market.details_approved": "Studio Market payout checks approved",
  "market.details_fix": "Studio Market payout checks sent back for a fix",
  "market.details_viewed": "Studio Market ID document opened",
  "market.payouts_prepared": "Studio Market payouts prepared",
  "market.payouts_export": "Studio Market bank file downloaded",
  "market.payout_sent": "Studio Market payout marked as sent",
  "market.payout_cancelled": "Studio Market payout cancelled",
  // 106.14 A designer's public page: the team's first look at the photo and line, the page's lock, an abusive rating hidden.
  "market.profile_approved": "Studio Market designer photo and line approved",
  "market.profile_declined": "Studio Market designer photo and line declined",
  "market.page_locked": "Studio Market designer page locked",
  "market.page_unlocked": "Studio Market designer page unlocked",
  "market.rating_hidden": "Studio Market rating hidden",
  "market.rating_shown": "Studio Market rating shown again",
  // 218 Yallapp's own designer page (its photo or logo, and its line), changed by the team.
  "market.house_page_saved": "Studio Market Yallapp's own page changed",
  // 136 Yallapp's Firebase projects
  "firebase.project_add": "Yallapp Firebase project added",
  "firebase.project_edit": "Yallapp Firebase project changed",
  "firebase.project_create": "Yallapp Firebase project created by the platform",
  "firebase.check": "Yallapp's Firebase checked",
  // 269 Admin › SEO: the bot's changes to the website's titles and descriptions, and the team's
  "seo.bot_change": "SEO bot changed a page's text",
  "seo.undo": "SEO change undone",
  "seo.run": "SEO bot run started",
  "seo.pause": "SEO bot paused or resumed",
  "seo.settings": "SEO settings changed",
  "seo.competitors": "SEO competitors changed",
  "seo.gsc_connect": "Search Console connected",
  "seo.gsc_disconnect": "Search Console disconnected",
  // 277 Admin › SEO › Pages and Redirects
  "seo.page_edit": "SEO page text set by the team",
  "seo.page_lock": "SEO page locked or unlocked",
  "seo.page_index": "SEO page hidden from or shown to search engines",
  "seo.page_sitemap": "SEO page taken out of or put back in the sitemap",
  "seo.page_release": "SEO page given back to the bot",
  "seo.speed_check": "SEO speed check started",
  "seo.redirect_add": "Redirect added",
  "seo.redirect_edit": "Redirect changed",
  "seo.redirect_delete": "Redirect removed",
  // 280 Admin › SEO › Settings: the public website's SEO settings
  "seo.site_settings": "SEO site settings changed",
  "seo.site_settings_undo": "SEO site settings change undone",
  "seo.settings_import": "SEO settings imported",
  "seo.indexnow": "IndexNow submit",
  "seo.page_focus": "SEO page focus keyword set",
  // 281 The site editor: the public website's pages
  "site.draft": "Website page draft saved",
  "site.publish": "Website page published",
  "site.restore": "Website page version restored",
  "site.image": "Website image uploaded",
  // 281 Part 2: pages made from scratch
  "site.create": "Website page made",
  "site.unpublish": "Website page taken off the site",
  "site.delete": "Website page deleted",
  // 92 Agencies (resellers and white label)
  "agency.make": "Account made an agency",
  "agency.edit": "Agency changed",
  "agency.client_move": "Client moved under an agency",
  "agency.client_remove": "Client taken out of an agency",
  "agency.end": "Agency ended",
  "agency.tiers": "Agency tiers changed",
  "agency.billing": "How agencies pay changed",
  "agency.topup": "Agency bank top-up recorded",
  "agency.adjust": "Agency balance corrected",
  // 92.11 Applications from the resellers page
  "agency.application": "Agency application's status changed",
} as const;

export type AuditAction = keyof typeof AUDIT_ACTIONS;

export const AUDIT_TARGETS = {
  client: "Client",
  app: "App",
  build: "Build",
  release: "Plugin release",
  order: "Shop order",
  donation: "Donation",
  // 291.11 A client's plan payment (its invoice is the same record).
  payment: "Payment",
  // 291.12 What renews a client's plan or add-on on its own (Stripe or PayPal).
  renewal: "Renewal",
  setting: "Platform setting",
  plan: "Plan",
  switches: "Switches",
  // 255
  custom_app: "Custom app",
  admin: "Team member",
  content: "Website content",
  email_template: "Email template",
  coupon: "Coupon",
  occasion: "Occasion",
  announcement: "Announcement",
  account_deletion: "Account deletion request",
  app_deletion: "Deleted app",
  alert: "Alert",
  design: "Design",
  mail_campaign: "Email campaign",
  mail_template: "Email template (campaigns)",
  mail_segment: "Audience",
  mail_address: "Email address",
  mail_contact: "Contact (email campaigns)",
  bot_phrase: "Bot phrase",
  bot_unmatched: "Unmatched bot phrase",
  live_entry: "Live activity entry",
  review: "Customer review",
  // 106
  market_template: "Studio Market template",
  market_licence: "Studio Market licence",
  market_designer: "Studio Market designer",
  market_payout: "Studio Market payout",
  // 106.14 A buyer's rating of a template.
  market_rating: "Studio Market rating",
  // 133
  addon: "Add-on",
  // 136
  firebase_project: "Yallapp Firebase project",
  // 238
  yalla_code: "Yalla LMS & theme code",
  // 252
  contract: "Contract",
  contract_template: "Contract template",
  // 269
  seo_page: "Website page (SEO)",
  seo: "SEO bot",
  seo_redirect: "Website redirect",
  // 281
  site_page: "Website page (site editor)",
  // 92
  agency: "Agency",
  // 301
  mailbox: "Mailbox",
  // 92.11
  agency_application: "Agency application",
} as const;

export type AuditTargetType = keyof typeof AUDIT_TARGETS;

export function auditActionLabel(action: string): string {
  return (AUDIT_ACTIONS as Record<string, string>)[action] ?? action;
}
