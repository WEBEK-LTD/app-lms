# Selling courses

Yalla LMS sells courses through **WooCommerce**. WooCommerce and its gateway plugins handle the cart, checkout, payments, coupons, taxes, invoices and the order admin. Yalla LMS only turns a paid order into course access.

## Setup

1. Install and activate **WooCommerce**. Set the store currency in WooCommerce › Settings.
2. Install the gateway plugin you want, from its official page, and enter its keys there. Keys never go in Yalla LMS.
   - **Egypt:** Paymob, Kashier, Fawaterak.
   - **Türkiye:** iyzico.
   - **Global and the Gulf:** WooCommerce Stripe Gateway (cards, Apple Pay, Google Pay) and Payoneer Checkout.
   - **Offline:** WooCommerce's own Direct bank transfer or Cash on delivery.
3. Give a course a price in the course builder (Pricing › Paid) and save. Yalla LMS creates a virtual WooCommerce product for it and keeps the product's title, regular and sale price, image and status in step with the course.

## Linking products by hand

On any WooCommerce product, go to **Product data › General › Yalla LMS courses** and pick the courses that buying it gives:

- **Several courses** make a bundle.
- Tick **Course page** to make the Buy button on those courses' pages sell this product, at the product's own price. The product that was made for the course goes back to draft.

## What happens

- **Buying:** a paid course's page shows **Buy now**. It adds the product to the cart (once) and opens the WooCommerce checkout. An enrolled student sees **Continue course** instead. A full, closed or paused course can't be bought.
- **Enrolment:** an order that reaches *processing* or *completed* enrols the buyer (source `order`). The access days come from the course's expiry setting.
- **Losing access:** *refunded*, *cancelled* or *failed* ends the access that order gave.
- **Guest orders:** a guest order is attached to the account that has the billing email. If no account has that email, a new account is created and the buyer is emailed a link to set a password. Settings › Monetization › Enable Guest Mode off means the checkout requires an account for courses.
- **Auto-complete:** Settings › Monetization › *Automatically Complete WooCommerce Orders* sends paid orders that contain only course products straight to *completed*.
- **Hiding from the shop:** Settings › Monetization › *Hide Course Products on Shop Page* keeps the course products out of the shop.
- **Orders for the student:** the dashboard's Order history and the Yallapp app list the orders that contain courses. Each order links to WooCommerce's My Account page for that order.

## Testing

Enable *Cash on delivery* in WooCommerce › Settings › Payments, buy a course as a student, and check that its page shows **Continue course**. Then refund the order in WooCommerce, and check that the access is gone.

## Currency

Settings › Monetization › **Currency** and **Currency Position** are the same values as WooCommerce's *Currency* and *Currency position* (`woocommerce_currency`, `woocommerce_currency_pos`): saving either screen changes both. The Currency list holds every currency WooCommerce knows. Without WooCommerce, the two settings drive Yalla LMS's own prices (course pages, catalogue, wishlist, the theme's prices).

## Marketplace (instructor earnings)

Settings › General › **Marketplace**: Enable Marketplace, Instructor Commission Rate (empty or 0 = instructors earn nothing), Holding Period (days), Minimum Withdrawal, Withdrawal Methods (bank transfer, Vodafone Cash, InstaPay, PayPal email, a custom method with its own name and fields).

- **What is counted:** each course line of an order that reaches *processing* or *completed*, after coupon discounts and without tax. Order fees (gateway surcharges, negative "discount" fees) and shipping are not part of a course price and stay with the site. A bundle line is split between its courses by their prices. Membership plan sales stay with the site.
- **Rate and split:** the course author's own rate (Yalla Admin › Instructors › the instructor › Commission rate) or the site rate. Co-instructors share the instructor part by the **Earnings split** in the course builder (admins set it; equal parts when empty). Administrators on a course team earn nothing; their part stays with the site.
- **Refunds:** a refund takes back the refunded line's share (or the same part of every line for an amount-only refund); *refunded*, *cancelled* or *failed* takes back what is left. A refund after a payout can leave a balance below 0, which later sales fill.
- **Withdrawals:** the instructor saves payout details and requests an amount from Dashboard › Earnings. When Settings › Login & Registration › Also Ask for a Code Before › *Instructor withdrawals* is ticked, a fresh code (WhatsApp, or email) is asked first (`Auth_Service::require_fresh_code()`, filter `yalla_lms_withdrawal_needs_code`). The admin approves, rejects (with a note) or marks it paid (with a reference) in Yalla Admin › Withdrawals; the instructor hears on WhatsApp, then by email. Payouts themselves are sent by the admin outside the site.
- **Statement:** Dashboard › Earnings › Download statement (CSV); admins download any instructor's from Withdrawals › Balances. Reports shows instructor earnings for the range.

## Memberships

Yalla Admin › Memberships › Plans: a plan gives all courses, chosen categories or chosen courses for some days, months, a year or a lifetime, at the admin's price. Each plan is a virtual WooCommerce product kept in step with it (a plan without a price is not on sale).

- Paying starts the period; a renewal paid early adds to the end. Courses joined through the plan ("Start with your membership" on the course page) end with it; a course bought separately stays.
- **Without WooCommerce Subscriptions:** Settings › Monetization › Renewal Reminder days before the end, a pending renewal order is created and the student is reminded on WhatsApp, then by email, with its payment link (also the *Renew* button in Dashboard › Membership). Paying it extends the plan.
- **With WooCommerce Subscriptions** (`WC_Subscriptions` and the `wcs_` functions present): plans with a period are sold as subscription products; `woocommerce_subscription_status_active`, `_renewal_payment_complete` and `_pending-cancel` keep the membership running until the next payment (plus a day), `_on-hold` pauses it and `_cancelled` / `_expired` end it. Tested against a stub only.
- Refunding or cancelling the order that started a membership ends it.
