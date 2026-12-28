import 'package:flutter/material.dart';
import 'package:intl/intl.dart';

import '../../core/api/staff_models.dart';
import '../../core/theme/icons.dart';
import '../../core/widgets/l10n.dart';
import '../../core/widgets/states.dart';

/// 301 The team's codes from the API in the person's language, and amounts.

String staffRole(BuildContext context, String role) => switch (role) {
  'owner' => context.l10n.tmRole_owner,
  'admin' => context.l10n.tmRole_admin,
  'support' => context.l10n.tmRole_support,
  _ => context.l10n.tmRole_viewer,
};

String groupName(BuildContext context, String group) => switch (group) {
  'waiting' => context.l10n.tmGroup_waiting,
  'renew' => context.l10n.tmGroup_renew,
  'expired' => context.l10n.tmGroup_expired,
  'suspended' => context.l10n.tmGroup_suspended,
  _ => context.l10n.tmGroup_live,
};

Tone groupTone(String group) => switch (group) {
  'waiting' => Tone.info,
  'renew' => Tone.warn,
  'expired' => Tone.bad,
  'live' => Tone.good,
  _ => Tone.neutral,
};

String paymentStatus(BuildContext context, String status) => switch (status) {
  'paid' => context.l10n.tmPay_paid,
  'failed' => context.l10n.tmPay_failed,
  _ => context.l10n.tmPay_pending,
};

String buildStatus(BuildContext context, String status) => switch (status) {
  'queued' => context.l10n.tmBuild_queued,
  'building' => context.l10n.tmBuild_building,
  'ready' => context.l10n.tmBuild_ready,
  _ => context.l10n.tmBuild_failed,
};

Tone buildTone(String status) => switch (status) {
  'ready' => Tone.good,
  'failed' => Tone.bad,
  'building' => Tone.info,
  _ => Tone.neutral,
};

String publishingStatus(BuildContext context, String status) =>
    switch (status) {
      'waiting_client' => context.l10n.tmPub_waiting_client,
      'accounts_ready' => context.l10n.tmPub_accounts_ready,
      'submitted' => context.l10n.tmPub_submitted,
      'in_review' => context.l10n.tmPub_in_review,
      'live' => context.l10n.tmPub_live,
      'rejected' => context.l10n.tmPub_rejected,
      _ => status,
    };

Tone publishingTone(String status) => switch (status) {
  'live' => Tone.good,
  'rejected' => Tone.bad,
  'waiting_client' => Tone.warn,
  'submitted' || 'in_review' => Tone.info,
  _ => Tone.neutral,
};

/// The stores' own names, the same in every language.
String storeName(String store) => switch (store) {
  'android' => 'Google Play',
  'ios' => 'App Store',
  'galaxy' => 'Galaxy Store',
  'huawei' => 'AppGallery',
  'xiaomi' => 'GetApps',
  _ => store,
};

String callStatus(BuildContext context, String status) => switch (status) {
  'confirmed' => context.l10n.tmCall_confirmed,
  'moved' => context.l10n.tmCall_moved,
  _ => context.l10n.tmCall_requested,
};

String providerName(BuildContext context, String provider) =>
    switch (provider) {
      'bank_transfer' => context.l10n.tmBankTransfer,
      'stripe' => 'Stripe',
      'paypal' => 'PayPal',
      'iyzico' => 'iyzico',
      'kashier' => 'Kashier',
      'fawaterk' => 'Fawaterk',
      _ => provider,
    };

/// "$149", "₺1,250.50": the cents only when there are some.
String amountText(BuildContext context, StaffAmount amount) {
  final whole = amount.cents % 100 == 0;
  return isolate(
    NumberFormat.simpleCurrency(
      // As written everywhere in Arabic too: "E£" would turn around.
      locale: context.lang == 'ar' ? 'en' : context.lang,
      name: amount.currency,
      decimalDigits: whole ? 0 : 2,
    ).format(amount.cents / 100),
  );
}

String amountsText(BuildContext context, List<StaffAmount> amounts) =>
    amounts.map((a) => amountText(context, a)).join(' · ');

({IconData icon, String label}) waitingItem(BuildContext context, String key) {
  final l10n = context.l10n;
  return switch (key) {
    'clients' => (icon: AppIcons.newUsers, label: l10n.tmWait_clients),
    'alerts' => (icon: AppIcons.alerts, label: l10n.tmWait_alerts),
    'publishing' => (icon: AppIcons.publish, label: l10n.tmWait_publishing),
    'calls' => (icon: AppIcons.phone, label: l10n.tmWait_calls),
    'failed_builds' => (icon: AppIcons.error, label: l10n.tmWait_failed_builds),
    'contracts' => (icon: AppIcons.contract, label: l10n.tmWait_contracts),
    'addon_tasks' => (icon: AppIcons.catalog, label: l10n.tmWait_addon_tasks),
    'market_reviews' => (
      icon: AppIcons.look,
      label: l10n.tmWait_market_reviews,
    ),
    'payouts' => (icon: AppIcons.sales, label: l10n.tmWait_payouts),
    'deletions' => (icon: AppIcons.deleteAccount, label: l10n.tmWait_deletions),
    _ => (icon: AppIcons.delete, label: l10n.tmWait_deleted_apps),
  };
}
