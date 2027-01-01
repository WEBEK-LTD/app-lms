/**
 * The legal pages as the team can edit them in the admin (Website content),
 * in Markdown (lib/content/markdown.ts). {{contact_email}},
 * {{contact_whatsapp}} and {{contact_whatsapp_url}} (the international number),
 * {{contact_whatsapp_turkiye}} and {{contact_whatsapp_turkiye_url}} (294 in Türkiye),
 * {{contact_whatsapp_egypt}} and {{contact_whatsapp_egypt_url}} (72 in Egypt) show the
 * contact details set in the admin's Settings.
 */

export interface LegalDefault {
  key: "privacy" | "terms" | "refund";
  path: string;
  title: string;
  updated: string;
  body: string;
}

export const LEGAL_UPDATED = "24 December 2026";
/** 298 The terms and the refund policy say how a subscription is cancelled and what a coupon lowers, and that the 3 days count from the first payment. 320 And how the free trial of an account's first plan works: its days are written here as text (scripts/legal-history.mjs reads this file alone) and are DEFAULT_TRIAL's (lib/billing/trial.ts; tests/unit/site-trial.test.ts). */
export const TERMS_UPDATED = "31 December 2026";
/** 298.13 The refund policy's. */
export const REFUND_UPDATED = "31 December 2026";

export const PRIVACY: LegalDefault = {
  key: "privacy",
  path: "/privacy",
  title: "Privacy policy",
  updated: LEGAL_UPDATED,
  body: `## 1. Who we are

Yallapp is run by YALLAPP LTD, a company registered in England and Wales under company number 17652807, with its registered office at 167-169 Great Portland Street, Fifth Floor, London, England, W1W 5PF. YALLAPP LTD is the data controller for the personal data described here. We follow the UK General Data Protection Regulation (UK GDPR) and the Data Protection Act 2018. We work with businesses in many countries, so we also follow the other data protection laws that apply to the data we handle, such as the EU General Data Protection Regulation (GDPR), the Turkish Personal Data Protection Law No. 6698 (KVKK) and Egypt's Personal Data Protection Law (Law No. 151 of 2020). Contact: [{{contact_email}}](mailto:{{contact_email}}).

Yallapp Community, our public community for app makers at community.yallapp.com.tr, has its own accounts and its own privacy policy: [community.yallapp.com.tr/privacy](https://community.yallapp.com.tr/privacy).

## 2. Data we collect from our clients

- **Account details:** name, email, WhatsApp number and a securely hashed password.
- **Website and app details:** your website address, app name, logo, icons, colors and store listing text.
- **Publishing credentials:** Google Play, App Store Connect, Samsung Galaxy Store and Huawei AppGallery keys, if you choose to add them. These are stored encrypted. When you turn on in-app purchases, your Google Play and App Store Connect keys are also used to make your in-app products and to check your app's purchases.
- **Billing records:** your plan, dates and payment notes.
- **Messages** you send us, and **technical logs** such as IP address, browser and sign-in times.
- **How you found us:** when you sign up, the source, medium and campaign of the link you came from, the name of the website that sent you (not the page), and whether you looked at our demo apps. We use it only to learn which pages and campaigns bring us clients, and nothing is stored in your browser for it.
- **Studio Market designers' details:** if you sell templates on Studio Market, before the first payout of your earnings we ask you for your name as it is on your ID, your country, your ID's type and number and a copy of it, the name of the bank account's holder, the IBAN or account number, the SWIFT/BIC code, the bank's name and country, and your address. We use these details only to verify your identity and to pay out your earnings. The ID number and the account number are stored encrypted, and only our dedicated payments team can see them.
- **Studio Market designers' public page:** if you join Studio Market as a designer, your page at yallapp.com.tr/designers/your-address is public. It shows your photo, the name you choose and the line about you (after our team has looked at them once), your templates and their prices, your ratings and the number of your buyers, and your country and links only if you choose to show them. You can change or remove them in the designer area at any time.
- **Ratings of Studio Market templates:** when you rate a template you got, your stars, your comment and your name (your first name and the first letter of your family name) are public on the template's page and the designer's page, with the designer's reply. You can change your rating at any time. Our team can hide a rating that breaks our rules.

## 3. Data about your app's users

How your app users' data is handled depends on where the app gets its content:

- **Your WordPress website (Yallapp plugin):** your users' accounts, phone numbers, progress and orders stay in your website's database, and Yallapp does not receive them. License checks send only your website address, plugin version and license key. When Yallapp sends your app's sign-in codes, your website sends us the phone number or email address and the code for that one message; we pass them on by WhatsApp or email and keep neither, only a one-way, keyed fingerprint of the number or address for a day, to limit abuse.
- **Another platform or your own API:** the app talks to that platform or API directly. We store only the connection details you give us, encrypted.
- **No website (content managed in the Yallapp dashboard):** we host the data your app needs, such as your users' names, phone numbers, sign-ins, orders, bookings and enquiries, and the content you add. For this data you are the data controller and Yallapp is your data processor: we use it only to run your app and on your instructions, keep it secure, and delete it when your account ends or when you ask.
- **Payments from your customers:** your customers pay you through your own payment provider account (your own iyzico, Kashier, Fawaterk, Stripe or PayPal account, or your website's own checkout). Yallapp isn't a party to those payments: it never receives the money or the card details, and keeps only an order's status and the provider's reference so your app can show them. When Stripe is your provider, your customers can also pay with Apple Pay or Google Pay in Stripe's form; Apple and Google pass the payment to Stripe, and Yallapp still doesn't receive the money or the card details.
- **Usage statistics (every app):** so you can see how your app is used, the app sends Yallapp what happens in it: app opens (and whether it's the first), the kind of screen opened, the courses, products or other items opened with their name, actions such as adding to the cart, enrolling, booking, giving or opening the checkout page (with the amount when there is one), search texts, opened notifications and shares, together with a random install number the app makes (not linked to the user's account, and new when they turn sharing off and on again), the platform, the app and system versions and the app's language. We work out the country from the connection when the data arrives and do not keep the IP address. No names, phone numbers, email addresses or advertising IDs are sent, there are no third-party analytics or advertising tools in the apps, and nothing is used to track people across apps or websites. Search texts are only counted per day, never stored with the install number. Reports show you totals only. Your app users can turn off "Share usage statistics" in the app's settings; the app then stops sending and deletes what it hadn't sent. For these statistics you are the data controller and Yallapp is your data processor.
- **In-app purchases (every plan but Starter, when you turn them on):** when someone buys a course or membership in your app through Google Play or the App Store, Yallapp checks the purchase with the store and keeps a record of it: the store's purchase token or transaction ID, the product, its status and dates, and the account it belongs to in your app (for WordPress apps, the website user's ID). Google and Apple take the payment; Yallapp never receives the money or the card details. For these records you are the data controller and Yallapp is your data processor; they are kept while your app exists, so that refunds and restored purchases work, and deleted with it.
- **Chat (Pro and Business plans):** when your app has a chat, Yallapp stores its messages and files, the name and picture of each person who writes (for WordPress apps, the website user's ID, name and picture, and their courses for course groups), and who reported or blocked whom. For this data you are the data controller and Yallapp is your data processor. Messages and files are deleted a year after they're sent unless you keep a conversation for longer, and at once when a person deletes their account or you delete them.
- **Live locations (delivery companies, rides and taxis, Yallapp Courier):** when your app is a delivery company's or a rides or taxi app, your couriers' and drivers' apps (your own app in your name, or Yallapp Courier) send their position while they work. For delivery companies, Yallapp keeps only each courier's last position with its time, and shows it to a customer only while that customer's parcel is on its way and the position is recent. For rides and taxis, drivers' positions go to the database of your own Firebase project, where riders see the free taxis near them and their own driver. The pick-up and drop-off places are kept with the rides and orders. For this data you are the data controller and Yallapp is your data processor.

In every case you are responsible for giving your app users your own privacy notice. Push notifications are sent through your own Firebase project. When you choose “Yallapp sets up notifications” for your app, your app's device push tokens are processed by Yallapp through Google Firebase Cloud Messaging, only to deliver your app's notifications. Sign-in codes may be sent on WhatsApp through waabek.com (from our number, or from yours if you connect it), or by email from our email server (or through your own email server if you set one up; we store its password encrypted). If you ask us for help with a problem involving one of your users, we use only the data you share with us, and only on your instructions.

## 4. Why we use your data, and our legal basis

- To provide your account, build your apps and publish them when you ask us to (performance of a contract).
- To support you and keep the service secure (legitimate interests).
- To keep accounting and tax records (legal obligation).
- To send service emails about your account and builds (performance of a contract).
- To email account owners news and offers about Yallapp, which you can stop at any time (legitimate interests, or your consent where the law requires it).
- To measure our ads on our website with Meta, Google and TikTok, only if you allow it in our cookie banner (your consent).

## 5. Emails from Yallapp

Besides the emails about your account, we sometimes email news, tips and offers about Yallapp to the owners of Yallapp accounts. People who work on an account as team members get them only when we choose to include them in a particular email.

- **What we record:** that the email was sent to your address and when. Unless we turn it off for an email, it holds a small image that tells us when it is opened, and its links pass through a Yallapp address that tells us which one was clicked before taking you to the page. We store the time, the email it was and your address, and we use them only to see which emails people find useful and to stop sending to addresses that don't work.
- **Addresses that don't work:** when the receiving mail server refuses an address because it doesn't exist, we no longer send these emails to it.
- **How long:** these records are kept for 12 months, then deleted. When you unsubscribe, or an address is refused, we keep the address on a list of addresses that get none of these emails, so that we keep to your choice.
- **How to stop:** use the unsubscribe link at the end of any of these emails or your email app's own unsubscribe button, or turn off "Emails from Yallapp" in Dashboard › Your account. Emails about your account and its security, such as sign-in codes, receipts and plan reminders, still come, because they're part of the service.

## 6. Who we share it with

We share data only with providers that help us run Yallapp: hosting (webek.org) for the website, the database, apps without a website and build files, WhatsApp messaging (waabek.com) for sign-in codes, Stripe and PayPal for your payments to Yallapp in US dollars (by card or with PayPal: they receive your name, email and the amount, and your card details go to them, never to us), the build service that compiles your apps, and Apple or Google when we publish for you or check your app's in-app purchases. Only if you allow it in our cookie banner, Meta, Google and TikTok receive what their ad tools collect on our website (see section 11). We may also share data with professional advisers or authorities when the law requires it. We send the transfer details to our bank only to pay out designers' earnings. A Studio Market designer's public page and the ratings and replies on Studio Market are public, and anyone can see them. We never sell personal data.

## 7. International transfers

Our company is in the United Kingdom, our team works from Egypt, and our clients are in many countries. Some of our providers are in other countries, such as the United States. When personal data moves from one country to another, we use the safeguards the law that applies requires, such as standard contractual clauses under the GDPR, the UK's transfer clauses under the UK GDPR and the transfer rules in Article 9 of KVKK, where they apply.

## 8. How long we keep it

We keep account data while your account is active and for up to 12 months after it closes. Billing records are kept for as long as accounting and tax laws require. We keep the record of designers' earnings and payouts for as long as accounting and tax laws require, and we delete the copy of the ID and the verification details when the account is closed. Signing keys are kept until you ask us to delete them after your account ends. Technical logs are kept for up to 12 months. Single usage events from your app (each app open, screen or search) are kept for 90 days. The daily totals made from them are kept for as long as your app's plan includes: by default 3 months on Starter, 1 year on Growth, 2 years on Pro and 3 years on Business, and never after your app is deleted. Chat messages and files are kept for a year after they're sent, or for as long as you keep their conversation. Records of Yallapp's news and offer emails (sent, opened, clicked) are kept for 12 months.

## 9. Security

All connections use HTTPS. Publishing credentials and signing keys are encrypted at rest, and only the people who need access have it.

## 10. Your rights

You can ask to access, correct or delete your data, restrict or object to how we use it, and receive a copy in a portable format. Where the UK GDPR, the GDPR or KVKK (Article 11) apply, they give you these rights, including the right to know who your data was shared with. We reply within one month. Email [{{contact_email}}](mailto:{{contact_email}}). To delete your Yallapp account and its apps' data, sign in and ask from your dashboard, or follow [Deleting your Yallapp account](/delete-account) if you can't sign in. You can also complain to the data protection authority of your country, such as the UK's (ico.org.uk), the Turkish Personal Data Protection Authority (kvkk.gov.tr) or the authority in your EU country.

## 11. Cookies and ad measurement

We use the cookies needed to keep you signed in, one that remembers the site language you choose, and one that remembers your choice in our cookie banner, for 6 months.

On our website's public pages, we may use the Meta Pixel, Google's tag (Google Ads) and the TikTok Pixel to measure our ads: to learn which ads bring people to Yallapp, and to show our ads to people who have visited us. They load only after you choose “Allow” in the cookie banner. If you choose “Only necessary”, or make no choice, nothing is sent to them. They never load in your dashboard, the payment pages or the apps we build.

When they load, Meta, Google and TikTok set their own cookies and receive the pages you open on our website, the page you came from, your browser's details and your IP address, and, when you create an account, that an account was created. We don't send them your name, email address or phone number. They use this data under their own privacy policies, and some of them are in other countries, such as the United States (see section 7). You can change your choice at any time with “Cookie settings” at the bottom of our pages.

## 12. Changes and contact

We will post changes here and email you about important ones. Questions: [{{contact_email}}](mailto:{{contact_email}}) or WhatsApp [{{contact_whatsapp}}]({{contact_whatsapp_url}}) (international), [{{contact_whatsapp_turkiye}}]({{contact_whatsapp_turkiye_url}}) (in Türkiye), [{{contact_whatsapp_egypt}}]({{contact_whatsapp_egypt_url}}) (in Egypt).
`,
};

export const TERMS: LegalDefault = {
  key: "terms",
  path: "/terms",
  title: "Terms of service",
  updated: TERMS_UPDATED,
  body: `## 1. About these terms

These terms cover your use of Yallapp: the website at yallapp.com.tr, the client dashboard, the Yallapp WordPress plugin and the mobile apps we build for you. Yallapp is run by YALLAPP LTD, a company registered in England and Wales under company number 17652807, with its registered office at 167-169 Great Portland Street, Fifth Floor, London, England, W1W 5PF. In these terms, “we” and “us” mean YALLAPP LTD. By creating an account, you agree to these terms.

## 2. Who Yallapp is for

Yallapp is a business service for academies, trainers, shops, service providers, real estate businesses and other organisations. By creating an account, you confirm that you are using Yallapp for your business, trade or profession, and not as a consumer.

## 3. What Yallapp provides

Yallapp builds branded Android and iOS apps that get their content from your WordPress website, a supported platform, your own API, or content you manage in the Yallapp dashboard. Depending on your plan, we provide the WordPress plugin, hosting for apps without a website, your app build files, publishing guides, and publishing to the app stores on your behalf. Each app in your account has its own plan.

When your app sells or takes donations, your customers pay you through your own payment provider account (your own iyzico, Kashier, Fawaterk, Stripe or PayPal account, or your website's own checkout). When your app sells courses or memberships through Google Play or the App Store (in-app purchases), the store charges your customers and pays you under its own terms, after its fee; Yallapp checks each purchase with the store and gives the access it buys. Yallapp doesn't collect, hold or pass on those payments and isn't a party to those sales: prices, delivery, refunds, taxes and disputes with your customers are between you and them (and the store, for in-app purchases). You pay Yallapp only for your plans and add-ons.

On Studio Market, designers sell templates to Yallapp Studio owners, with prices in US dollars. Yallapp takes the payment for each sale and keeps 25% of it, which covers taxes, card payment fees and payout fees, so the designer gets 75%. Designers' earnings are paid out on the 1st of each month for the sales paid up to the end of the month before, once their balance is USD 250 or more and the review of their details is complete; otherwise the balance carries over to the next month.

Yallapp Community (community.yallapp.com.tr) is our public community for app makers. Its accounts are separate from Yallapp accounts and need no plan, and it has its own privacy policy on its website.

## 4. Your account

You must give accurate details when you sign up. Your account becomes active after we confirm your plan. Keep your password private. You are responsible for activity on your account.

## 5. Plans, payment and renewal

Plans and prices are shown on our pricing page or agreed with our team before you pay. Prices are in US dollars. You can choose another currency to see an approximate price at the day's rate, but the charge is in US dollars. You pay by card through Stripe or with PayPal; the payment page shows the exact amount before you pay, and your bank may convert it at its own rate and fees. You can also arrange payment with our team. A plan paid by card renews on its own at the end of each period, for the same period, until you cancel the subscription in your dashboard; with PayPal, monthly and yearly plans renew this way and other periods are paid once. We show you the day and the amount of the next charge before you pay: it comes one period after the day you pay, even if your plan still had time left. That time is kept and added to your plan. You can cancel at any time, and your plan runs to the end of the period you paid for. A coupon lowers the price of the first period: after it, the plan renews at its full price, which we show you before you pay. A lifetime plan is paid once and never renews. Other payments, such as those arranged with our team, cover one period: your plan renews when you pay for the next one. If your plan is not renewed, your license becomes inactive and your apps stop loading content through the plugin.

The first time your account pays for a plan by card through Stripe, the plan can start with a free trial of 7 days. The page where you give your card says so, with the day and the amount of the first charge, before you confirm. A card is needed to start the trial, and nothing is charged during it. When the trial ends, we charge the full price of the period you chose, lowered by your coupon if you used one, and that period starts, unless you cancelled before. If you cancel during the trial, nothing is charged and your plan ends with the trial. Each account has one trial: another app, an upgrade during the trial or a later subscription starts without one. Lifetime plans, add-ons, storage and other ways of paying have no trial.

During the trial you can design and build your app, and its only file is the Android APK, to try it on a phone. Its other files (the Android App Bundle, the iPhone files and TestFlight), publishing it to any app store, and the license codes and downloads your plan includes open with the first charge, unless we open them earlier. If the plan isn't paid when the trial ends, because you cancelled or your card was declined, the app stops working and shows that a plan has to be chosen and paid for. Once it is paid, the same app works again and doesn't need to be installed again. If the first charge goes through, the app doesn't stop.

## 6. Cancellation and refunds

You can cancel within 3 days of your first payment for a plan and receive a full refund. After a free trial, the first payment is the charge made when the trial ends, and the 3 days count from it. After that, the fee for the current period is non-refundable. Full details are in our [Refund policy](/refund).

## 7. Your website, content and licenses

You keep ownership of your website, content and brand. You are responsible for holding valid licenses for the plugins, platforms and services your app uses, such as your LMS or store plugin, Digits, WooCommerce and your SMS or WhatsApp gateway. You allow us to use your name, logo and content only to build, publish and support your apps.

## 8. App store accounts and publishing

Your apps are published under your own developer accounts with each store you choose: Google Play, the App Store, Samsung Galaxy Store, Huawei AppGallery and Xiaomi GetApps. You are the publisher and are responsible for meeting each store’s policies, including your store listing and privacy disclosures. If you give us store API keys, we use them only to upload builds you request and, when you turn on in-app purchases, to make and update your in-app products, check purchases and read refunds. You can revoke them at any time.

## 9. Signing keys

We create your Android signing key and keep it encrypted so we can build your updates. You can ask us for a copy, or for your iPhone app’s file, in your dashboard. Our team checks each request first, to protect your app and your account, and tells you if it can’t be approved and why. Keep your copy safe. A lost key can prevent future updates to your app.

## 10. Acceptable use

You may not use Yallapp for unlawful content, content you don’t have the rights to, or malware, or resell the service without our written agreement.

## 11. Chat in your app

On the Pro and Business plans your app can have a chat: the people using your app write to you and, in academies that turn course groups on, talk with each other in each course's group. As your app's publisher, you are responsible for your app's chat and what is said in it: you answer as your business, deal with the messages people report, and stop people who misuse it from sending (Dashboard › Chat, or Yallapp Business). You may not use the chat to send unsolicited advertising. Messages and files are deleted a year after they're sent unless you keep a conversation for longer; you can delete a message or a whole conversation at any time. Chat files count in your app's storage.

## 12. Availability and support

We work to keep Yallapp available but can’t promise uninterrupted service. We announce planned maintenance in advance where possible. Support is available on WhatsApp at [{{contact_whatsapp}}]({{contact_whatsapp_url}}) (international), [{{contact_whatsapp_turkiye}}]({{contact_whatsapp_turkiye_url}}) (in Türkiye), [{{contact_whatsapp_egypt}}]({{contact_whatsapp_egypt_url}}) (in Egypt) and by email at [{{contact_email}}](mailto:{{contact_email}}).

## 13. Ending your account

You can stop using Yallapp at any time. We may suspend or close an account for non-payment or a breach of these terms. When an account ends, you keep the files and signing keys already delivered, but the plugin connection and new builds stop.

## 14. Liability

Nothing in these terms limits liability that the law does not allow us to limit, including liability for death or personal injury caused by negligence, or for fraud. Subject to that, we are not responsible for app store review decisions, changes made by third-party plugins or services, or indirect or consequential losses, such as lost profits. Our total liability is limited to the fees you paid in the 12 months before the claim.

## 15. Personal data

We handle personal data as described in our [Privacy policy](/privacy). When you choose “Yallapp sets up notifications” for your app, your app's device push tokens are processed by Yallapp through Google Firebase Cloud Messaging, only to deliver your app's notifications.

## 16. Changes to these terms

We may update these terms. We will email you about important changes at least 14 days before they take effect.

## 17. Disputes and your rights

We work with businesses in many countries. If you disagree with something we did, tell us first at [{{contact_email}}](mailto:{{contact_email}}): we will both try in good faith to settle it within 30 days of your message. If it isn’t settled, either of us can take it to the courts or authorities that have jurisdiction under the law that applies. Nothing in these terms removes the rights the law of your country gives you and that can’t be waived by agreement, including consumer and data protection rights.

## 18. Contact

YALLAPP LTD, 167-169 Great Portland Street, Fifth Floor, London, England, W1W 5PF. Email: [{{contact_email}}](mailto:{{contact_email}}) · WhatsApp: [{{contact_whatsapp}}]({{contact_whatsapp_url}}) (international), [{{contact_whatsapp_turkiye}}]({{contact_whatsapp_turkiye_url}}) (in Türkiye), [{{contact_whatsapp_egypt}}]({{contact_whatsapp_egypt_url}}) (in Egypt)
`,
};

export const REFUND: LegalDefault = {
  key: "refund",
  path: "/refund",
  title: "Refund policy",
  updated: REFUND_UPDATED,
  body: `## 1. How payments work

You pay for Yallapp plans in your dashboard in US dollars, by card through Stripe or with PayPal, to YALLAPP LTD, the company that runs Yallapp. You can also pay as arranged with our team. A plan paid by card, and a monthly or yearly plan paid with PayPal, renews on its own at the end of each period until you cancel the subscription; every other payment covers one period, and a lifetime plan is paid once.

The first plan your account pays for by card through Stripe can start with a free trial of 7 days, once per account. You give your card to start it, and nothing is charged during it. When it ends, the full price of the period you chose is charged, unless you cancelled before. If you cancel during the trial, nothing is charged, so there is nothing to refund.

## 2. Cancel within 3 days

You can cancel within 3 days of your first payment for a plan. After a free trial, the 3 days count from the first charge, made when the trial ends. We refund the full amount you paid for the current period, in the currency it was charged in. If your bank converted the payment, the amount you get back depends on its rate.

## 3. After 3 days

After the 3-day period, the fee for the current period is non-refundable, including when app files have been delivered or your app has been submitted to a store.

## 4. Renewals

A plan that renews on its own is charged again at the end of each period until you cancel the subscription. We show you the day and the amount of the next charge before you pay: it comes one period after the day you pay, even if your plan still had time left. That time is kept and added to your plan. You can cancel it at any time in your dashboard: nothing more is charged, and your plan runs to the end of the period you already paid for. After a period paid with a coupon, it renews at the plan's full price. Any other plan renews only when you pay for the next period; if you decide not to renew, nothing more is charged.

For a plan or add-on paid for 12, 24 or 36 months, we email you 7 days before it renews. We do the same before the first renewal at the full price after a coupon. A charge made by a renewal on its own is not refunded automatically: to ask for it back, contact us first (see section 7) and give a clear reason. We look at each request on its own.

## 5. Store and third-party fees

Fees you pay to other providers, such as the Apple Developer Program, Google Play registration, LMS or Digits licenses and SMS or WhatsApp gateways, are paid to those providers. We can’t refund them.

## 6. If something goes wrong on our side

If we can’t deliver a working build because of a problem on our side, we will fix it. If we can’t fix it, we refund the unused part of your current period.

## 7. How to ask for a refund

Message us on WhatsApp at [{{contact_whatsapp}}]({{contact_whatsapp_url}}) (international), [{{contact_whatsapp_turkiye}}]({{contact_whatsapp_turkiye_url}}) (in Türkiye), [{{contact_whatsapp_egypt}}]({{contact_whatsapp_egypt_url}}) (in Egypt) or email [{{contact_email}}](mailto:{{contact_email}}) from your account email. Once we approve a refund, we send it to your original payment method. Depending on your bank, it takes 5 to 14 business days to reach you.

## 8. Your legal rights

Yallapp is a business service. This policy does not affect any rights you have under the law that applies to you.
`,
};
