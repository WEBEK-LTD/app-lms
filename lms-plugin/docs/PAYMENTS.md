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
