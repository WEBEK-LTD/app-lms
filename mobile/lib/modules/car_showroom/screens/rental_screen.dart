import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../../core/api/api_exception.dart';
import '../../../core/api/models/models.dart';
import '../../../core/format/dates.dart';
import '../../../core/format/money.dart';
import '../../../core/l10n/l10n.dart';
import '../../../core/theme/app_icons.dart';
import '../../../core/theme/palette.dart';
import '../../../core/widgets/buttons.dart';
import '../../../core/widgets/common.dart';
import '../../../core/widgets/studio_screen_scope.dart';
import '../data/showroom_providers.dart';
import '../showroom_paths.dart';
import '../widgets/showroom_widgets.dart';
import 'car_screen.dart' show ShowroomPlaceCard, ltrTime;
import 'rent_screen.dart' show ShowroomPriceCard, payShowroomRental;

/// 260 A rental: its state, the days, where the car is picked up (or
/// brought), the price, what is paid and still owed, the security deposit,
/// and paying or cancelling.
class ShowroomRentalScreen extends ConsumerStatefulWidget {
  const ShowroomRentalScreen({super.key, required this.rentalId});

  final int rentalId;

  @override
  ConsumerState<ShowroomRentalScreen> createState() =>
      _ShowroomRentalScreenState();
}

class _ShowroomRentalScreenState extends ConsumerState<ShowroomRentalScreen> {
  bool _busy = false;

  Future<void> _pay() async {
    if (_busy) return;
    setState(() => _busy = true);
    await payShowroomRental(context, ref, widget.rentalId);
    if (mounted) setState(() => _busy = false);
  }

  Future<void> _cancel(ShowroomRental rental) async {
    final l10n = context.l10n;
    final sure = await confirmAction(
      context,
      title: l10n.showroomCancelRentalTitle,
      message: rental.paidCents > 0
          ? l10n.showroomCancelPaidMessage
          : l10n.showroomCancelRentalMessage,
      confirmLabel: l10n.showroomCancelRental,
      destructive: true,
    );
    if (!sure || !mounted) return;
    setState(() => _busy = true);
    try {
      await ref.read(showroomApiProvider).cancelRental(rental.id);
      ref
        ..invalidate(showroomRentalProvider(rental.id))
        ..invalidate(showroomRentalsProvider);
      if (mounted) showMessage(context, l10n.showroomRentalCancelled);
    } on ApiException catch (e) {
      if (mounted) showMessage(context, e.message);
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    final rental = ref.watch(showroomRentalProvider(widget.rentalId));
    Future<void> refresh() =>
        ref.refresh(showroomRentalProvider(widget.rentalId).future);
    final loaded = rental.value;
    return Scaffold(
      appBar: studioBar(
        context,
        AppBar(
          leading: appBarBack(context),
          title: Text(l10n.showroomRentalTitle),
        ),
      ),
      body: switch (rental) {
        AsyncData(:final value) => RefreshIndicator(
          onRefresh: refresh,
          child: _RentalBody(rental: value),
        ),
        AsyncError(:final error) => ErrorView(error: error, onRetry: refresh),
        _ => LoadingView(label: l10n.showroomLoadingRental),
      },
      bottomNavigationBar: loaded != null && (loaded.canPay || loaded.canCancel)
          ? BottomActionBar(
              child: Column(
                mainAxisSize: MainAxisSize.min,
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  if (loaded.canPay && loaded.dueNowCents > 0)
                    PrimaryButton(
                      label: l10n.showroomPayAmount(
                        formatMoney(loaded.dueNowCents, loaded.currency),
                      ),
                      icon: AppIcons.lock,
                      loading: _busy,
                      onPressed: _pay,
                    ),
                  if (loaded.canPay && loaded.canCancel)
                    const SizedBox(height: 8),
                  if (loaded.canCancel)
                    TextButton(
                      onPressed: _busy ? null : () => _cancel(loaded),
                      style: TextButton.styleFrom(
                        foregroundColor: context.palette.danger,
                        minimumSize: const Size.fromHeight(48),
                      ),
                      child: Text(l10n.showroomCancelRental),
                    ),
                ],
              ),
            )
          : null,
    );
  }
}

class _RentalBody extends ConsumerWidget {
  const _RentalBody({required this.rental});

  final ShowroomRental rental;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final p = context.palette;
    final l10n = context.l10n;
    final config = ref.watch(showroomConfigProvider);
    String money(int cents) => formatMoney(cents, rental.currency);
    final hold = rental.holdUntil;
    final cancelled = rental.cancellation;
    final payment = showroomPaymentLabel(l10n, rental.paymentStatus);
    final security = showroomSecurityLabel(l10n, rental.securityStatus);
    return ListView(
      padding: readablePadding(context, top: 8, bottom: 32),
      children: [
        ShowroomBookedRow(
          car: rental.car,
          line: l10n.showroomReference(rental.reference),
          trailing: ShowroomStatusPill(
            showroomRentalStatusLabel(l10n, rental.status),
            tone: showroomRentalTone(rental.status),
          ),
          onTap: rental.car.id == null
              ? null
              : () => context.push(ShowroomPaths.car(rental.car.id!)),
        ),
        if (rental.status == ShowroomRentalStatus.awaitingPayment &&
            hold != null) ...[
          const SizedBox(height: 16),
          _Banner(
            icon: AppIcons.timer,
            text: l10n.showroomPayBy(dayAndTime(hold)),
          ),
        ],
        if (cancelled != null) ...[
          const SizedBox(height: 16),
          _Banner(
            icon: AppIcons.info,
            text: [
              cancelled.by == 'customer'
                  ? l10n.showroomCancelledByYou
                  : cancelled.by == 'unpaid'
                  ? l10n.showroomCancelledUnpaid
                  : l10n.showroomCancelledByShowroom,
              if (cancelled.reason case final reason?
                  when reason.trim().isNotEmpty)
                reason.trim(),
            ].join('\n'),
          ),
        ],
        ShowroomSection(
          title: l10n.showroomYourDays,
          child: AppCard(
            padding: const EdgeInsets.all(16),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                ShowroomLine(
                  label: rental.deliveryAddress == null
                      ? l10n.showroomPickupDay
                      : l10n.showroomBroughtOn,
                  value: l10n.showroomDayAt(
                    isoDayLabel(rental.pickupDate),
                    ltrTime(rental.pickupTime),
                  ),
                ),
                ShowroomLine(
                  label: l10n.showroomReturnDay,
                  value: isoDayLabel(rental.returnDate),
                  note: l10n.showroomDaysCount(rental.price.days),
                ),
                if (rental.deliveryAddress case final address?)
                  ShowroomLine(label: l10n.showroomBroughtTo, value: address),
                if (rental.insurance)
                  ShowroomLine(
                    label: l10n.showroomInsurance,
                    value: l10n.showroomIncluded,
                  ),
              ],
            ),
          ),
        ),
        ShowroomSection(
          title: l10n.showroomPriceTitle,
          child: ShowroomPriceCard(
            price: rental.price,
            currency: rental.currency,
          ),
        ),
        ShowroomSection(
          title: l10n.showroomPayment,
          child: AppCard(
            padding: const EdgeInsets.all(16),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                ShowroomLine(label: l10n.showroomState, value: payment),
                ShowroomLine(
                  label: l10n.showroomPaid,
                  value: money(rental.paidCents),
                ),
                if (rental.dueNowCents > 0)
                  ShowroomLine(
                    label: l10n.showroomDueNow,
                    value: money(rental.dueNowCents),
                    strong: true,
                  ),
                if (rental.owedAtPickupCents > 0)
                  ShowroomLine(
                    label: l10n.showroomAtPickup,
                    value: money(rental.owedAtPickupCents),
                  ),
                if (rental.refundCents > 0)
                  ShowroomLine(
                    label: l10n.showroomRefund,
                    value: money(rental.refundCents),
                  ),
                if (security != null)
                  ShowroomLine(
                    label: l10n.showroomSecurityDeposit,
                    value: security,
                  ),
              ],
            ),
          ),
        ),
        if (rental.deliveryAddress == null)
          ShowroomSection(
            title: l10n.showroomWhereToPickUp,
            child: ShowroomPlaceCard(place: config.place),
          ),
        if (rental.status == ShowroomRentalStatus.confirmed)
          Padding(
            padding: const EdgeInsets.only(top: 16),
            child: Text(
              l10n.showroomBringLicence,
              style: TextStyle(fontSize: 13, color: p.textSecondary),
            ),
          ),
      ],
    );
  }
}

class _Banner extends StatelessWidget {
  const _Banner({required this.icon, required this.text});

  final IconData icon;
  final String text;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    return Container(
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(
        color: p.accentSoft,
        borderRadius: BorderRadius.circular(12),
      ),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          AppIcon(icon, size: 20, color: p.text),
          const SizedBox(width: 10),
          Expanded(
            child: Text(
              text,
              style: TextStyle(fontSize: 14, height: 1.4, color: p.text),
            ),
          ),
        ],
      ),
    );
  }
}

String showroomRentalStatusLabel(
  AppLocalizations l10n,
  ShowroomRentalStatus status,
) => switch (status) {
  ShowroomRentalStatus.awaitingPayment => l10n.showroomAwaitingPayment,
  ShowroomRentalStatus.confirmed => l10n.showroomConfirmed,
  ShowroomRentalStatus.pickedUp => l10n.showroomPickedUp,
  ShowroomRentalStatus.returned => l10n.showroomReturned,
  ShowroomRentalStatus.cancelled => l10n.showroomCancelled,
};

ShowroomTone showroomRentalTone(ShowroomRentalStatus status) =>
    switch (status) {
      ShowroomRentalStatus.awaitingPayment => ShowroomTone.waiting,
      ShowroomRentalStatus.confirmed ||
      ShowroomRentalStatus.pickedUp => ShowroomTone.good,
      ShowroomRentalStatus.returned => ShowroomTone.plain,
      ShowroomRentalStatus.cancelled => ShowroomTone.over,
    };

String showroomPaymentLabel(
  AppLocalizations l10n,
  ShowroomPaymentStatus status,
) => switch (status) {
  ShowroomPaymentStatus.unpaid => l10n.showroomUnpaid,
  ShowroomPaymentStatus.depositPaid => l10n.showroomDepositPaid,
  ShowroomPaymentStatus.paid => l10n.showroomPaid,
  ShowroomPaymentStatus.refundDue => l10n.showroomRefundDue,
  ShowroomPaymentStatus.refunded => l10n.showroomRefunded,
};

/// The security deposit's state; null when there is none.
String? showroomSecurityLabel(
  AppLocalizations l10n,
  ShowroomSecurityStatus status,
) => switch (status) {
  ShowroomSecurityStatus.none => null,
  ShowroomSecurityStatus.due => l10n.showroomSecurityDue,
  ShowroomSecurityStatus.held => l10n.showroomSecurityHeld,
  ShowroomSecurityStatus.returnDue => l10n.showroomSecurityReturnDue,
  ShowroomSecurityStatus.returned => l10n.showroomSecurityReturned,
};
