import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../../core/api/api_exception.dart';
import '../../../core/api/models/models.dart';
import '../../../core/auth/auth_controller.dart';
import '../../../core/data/paged_controller.dart';
import '../../../core/format/dates.dart';
import '../../../core/format/money.dart';
import '../../../core/l10n/l10n.dart';
import '../../../core/theme/palette.dart';
import '../../../core/widgets/buttons.dart';
import '../../../core/widgets/common.dart';
import '../../../core/widgets/studio_screen_scope.dart';
import '../../real_estate/widgets/listing_widgets.dart' show SignInPrompt;
import '../data/showroom_providers.dart';
import '../showroom_paths.dart';
import '../widgets/showroom_widgets.dart';
import 'car_screen.dart'
    show
        ShowroomPlaceCard,
        ltrTime,
        openShowroomInquiry,
        showroomInquiryKindLabel;
import 'rental_screen.dart';

/// 260 The person's showroom: rentals, test drives, the cars offered to
/// the showroom and the inquiries, each part only when the showroom has it.
enum ShowroomMine { rentals, testDrives, offered, inquiries }

/// The parts the showroom has, in their order.
List<ShowroomMine> showroomMineParts(ShowroomConfig config) => [
  if (config.rentals != null) ShowroomMine.rentals,
  if (config.testDrives != null) ShowroomMine.testDrives,
  if (config.sellYourCar != null) ShowroomMine.offered,
  if (config.inquiries) ShowroomMine.inquiries,
];

/// The Bookings tab ([standalone]: one of its lists opened on its own,
/// with a back button).
class ShowroomMineScreen extends ConsumerStatefulWidget {
  const ShowroomMineScreen({super.key, this.initial, this.standalone = false});

  final ShowroomMine? initial;
  final bool standalone;

  @override
  ConsumerState<ShowroomMineScreen> createState() => _ShowroomMineScreenState();
}

class _ShowroomMineScreenState extends ConsumerState<ShowroomMineScreen> {
  late ShowroomMine? _part = widget.initial;

  String _label(AppLocalizations l10n, ShowroomMine part) => switch (part) {
    ShowroomMine.rentals => l10n.showroomRentals,
    ShowroomMine.testDrives => l10n.showroomTestDrives,
    ShowroomMine.offered => l10n.showroomCarsOffered,
    ShowroomMine.inquiries => l10n.showroomInquiries,
  };

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    final config = ref.watch(showroomConfigProvider);
    final signedIn = ref.watch(
      authControllerProvider.select((s) => s.isSignedIn),
    );
    final parts = showroomMineParts(config);
    final part = parts.contains(_part) ? _part! : parts.firstOrNull;
    final title = widget.standalone && part != null
        ? _label(l10n, part)
        : l10n.showroomTabBookings;

    final Widget body;
    if (!signedIn) {
      body = SignInPrompt(
        icon: ShowroomIcons.key,
        title: l10n.showroomSignInTitle,
        message: l10n.showroomSignInMessage,
        from: ShowroomPaths.mine,
      );
    } else if (part == null) {
      body = MessageView(
        icon: ShowroomIcons.showroom,
        title: l10n.showroomNothingHere,
      );
    } else {
      body = Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          if (!widget.standalone && parts.length > 1)
            SizedBox(
              height: chipRowHeight(context),
              // At most four chips: all built, so each can be scrolled to.
              child: SingleChildScrollView(
                scrollDirection: Axis.horizontal,
                padding: const EdgeInsets.symmetric(horizontal: 20),
                child: Row(
                  children: [
                    for (final p in parts)
                      Padding(
                        padding: const EdgeInsetsDirectional.only(end: 8),
                        child: PillChip(
                          label: _label(l10n, p),
                          selected: p == part,
                          onTap: () => setState(() => _part = p),
                        ),
                      ),
                  ],
                ),
              ),
            ),
          const SizedBox(height: 8),
          Expanded(
            child: switch (part) {
              ShowroomMine.rentals => const _RentalsList(),
              ShowroomMine.testDrives => const _TestDrivesList(),
              ShowroomMine.offered => const _OfferedList(),
              ShowroomMine.inquiries => const _InquiriesList(),
            },
          ),
        ],
      );
    }

    if (widget.standalone) {
      return Scaffold(
        appBar: studioBar(
          context,
          AppBar(leading: appBarBack(context), title: Text(title)),
        ),
        body: body,
      );
    }
    return Scaffold(
      body: SafeArea(
        bottom: false,
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            ShowroomHeader(title: title),
            Expanded(child: body),
          ],
        ),
      ),
    );
  }
}

/// A paged list of the person's: loading, error, empty, the rows, and
/// (optionally) a button above them.
class _MineList<T> extends StatelessWidget {
  const _MineList({
    required this.state,
    required this.onRefresh,
    required this.onRetry,
    required this.onMore,
    required this.row,
    required this.empty,
    this.top,
  });

  final PagedState<T> state;
  final Future<void> Function() onRefresh;
  final VoidCallback onRetry;
  final VoidCallback onMore;
  final Widget Function(T item) row;
  final Widget empty;
  final Widget? top;

  @override
  Widget build(BuildContext context) {
    final error = state.error;
    if (state.isInitialLoading) return const LoadingView();
    final items = state.items;
    return RefreshIndicator(
      onRefresh: onRefresh,
      child: NotificationListener<ScrollNotification>(
        onNotification: (n) {
          if (n.metrics.extentAfter < 400 && state.hasMore) onMore();
          return false;
        },
        child: ListView(
          padding: showroomListPadding(context),
          children: [
            ?top,
            if (error != null && items.isEmpty)
              SizedBox(
                height: 360,
                child: ErrorView(error: error, onRetry: onRetry),
              )
            else if (state.isEmpty)
              SizedBox(height: 360, child: empty)
            else ...[
              for (final item in items)
                Padding(
                  padding: const EdgeInsets.only(bottom: 12),
                  child: row(item),
                ),
              if (state.hasMore && error == null) const LoadingMore(),
            ],
          ],
        ),
      ),
    );
  }
}

class _RentalsList extends ConsumerWidget {
  const _RentalsList();

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l10n = context.l10n;
    final state = ref.watch(showroomRentalsProvider);
    final controller = ref.read(showroomRentalsProvider.notifier);
    return _MineList<ShowroomRental>(
      state: state,
      onRefresh: controller.refresh,
      onRetry: controller.retry,
      onMore: controller.loadMore,
      empty: MessageView(
        icon: ShowroomIcons.rent,
        title: l10n.showroomNoRentals,
        message: l10n.showroomNoRentalsMessage,
        actionLabel: l10n.showroomSeeCarsForRent,
        onAction: () => context.push(ShowroomPaths.rent),
      ),
      row: (r) => ShowroomBookedRow(
        car: r.car,
        line: l10n.showroomDayToDay(
          isoDayLabel(r.pickupDate),
          isoDayLabel(r.returnDate),
        ),
        trailing: ShowroomStatusPill(
          showroomRentalStatusLabel(l10n, r.status),
          tone: showroomRentalTone(r.status),
        ),
        onTap: () => context.push(ShowroomPaths.rental(r.id)),
      ),
    );
  }
}

class _TestDrivesList extends ConsumerWidget {
  const _TestDrivesList();

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l10n = context.l10n;
    final state = ref.watch(showroomTestDrivesProvider);
    final controller = ref.read(showroomTestDrivesProvider.notifier);
    return _MineList<ShowroomTestDrive>(
      state: state,
      onRefresh: controller.refresh,
      onRetry: controller.retry,
      onMore: controller.loadMore,
      empty: MessageView(
        icon: ShowroomIcons.testDrive,
        title: l10n.showroomNoTestDrives,
        message: l10n.showroomNoTestDrivesMessage,
      ),
      row: (t) => ShowroomBookedRow(
        car: t.car,
        line: l10n.showroomDayAt(isoDayLabel(t.date), ltrTime(t.time)),
        trailing: ShowroomStatusPill(
          showroomTestDriveStatusLabel(l10n, t.status),
          tone: showroomTestDriveTone(t.status),
        ),
        onTap: () => context.push(ShowroomPaths.testDriveBooked(t.id)),
      ),
    );
  }
}

class _OfferedList extends ConsumerWidget {
  const _OfferedList();

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l10n = context.l10n;
    final state = ref.watch(showroomSellRequestsProvider);
    final controller = ref.read(showroomSellRequestsProvider.notifier);
    return _MineList<ShowroomSellRequest>(
      state: state,
      onRefresh: controller.refresh,
      onRetry: controller.retry,
      onMore: controller.loadMore,
      top: state.items.isEmpty
          ? null
          : Padding(
              padding: const EdgeInsets.only(bottom: 12),
              child: SecondaryButton(
                label: l10n.showroomOfferAnother,
                icon: ShowroomIcons.sell,
                height: 48,
                onPressed: () => context.push(ShowroomPaths.sell),
              ),
            ),
      empty: MessageView(
        icon: ShowroomIcons.sell,
        title: l10n.showroomNoCarsOffered,
        message: l10n.showroomNoCarsOfferedMessage,
        actionLabel: l10n.showroomSellYourCar,
        onAction: () => context.push(ShowroomPaths.sell),
      ),
      row: (s) => ShowroomBookedRow(
        car: ShowroomBookedCar(
          title: '${s.make} ${s.model}',
          year: s.year,
          photo: s.photos.firstOrNull,
        ),
        line: s.offerCents != null
            ? l10n.showroomOfferOf(formatMoney(s.offerCents!, s.currency))
            : showroomKm(context, s.mileageKm),
        trailing: ShowroomStatusPill(
          showroomSellStatusLabel(l10n, s.status),
          tone: showroomSellTone(s.status),
        ),
        onTap: () => context.push(ShowroomPaths.sellRequest(s.id)),
      ),
    );
  }
}

class _InquiriesList extends ConsumerWidget {
  const _InquiriesList();

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l10n = context.l10n;
    final p = context.palette;
    final state = ref.watch(showroomInquiriesProvider);
    final controller = ref.read(showroomInquiriesProvider.notifier);
    return _MineList<ShowroomInquiry>(
      state: state,
      onRefresh: controller.refresh,
      onRetry: controller.retry,
      onMore: controller.loadMore,
      top: Padding(
        padding: const EdgeInsets.only(bottom: 12),
        child: SecondaryButton(
          label: l10n.showroomAskShowroom,
          icon: ShowroomIcons.inquiry,
          height: 48,
          onPressed: () => openShowroomInquiry(context, ref),
        ),
      ),
      empty: MessageView(
        icon: ShowroomIcons.inquiry,
        title: l10n.showroomNoInquiries,
        message: l10n.showroomNoInquiriesMessage,
      ),
      row: (i) => AppCard(
        padding: const EdgeInsets.all(14),
        onTap: () => context.push(ShowroomPaths.inquiry(i.id)),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              i.car?.name ?? showroomInquiryKindLabel(l10n, i.kind),
              maxLines: 1,
              overflow: TextOverflow.ellipsis,
              style: TextStyle(
                fontSize: 15,
                fontWeight: FontWeight.w700,
                color: p.text,
              ),
            ),
            const SizedBox(height: 4),
            Text(
              i.message,
              maxLines: 2,
              overflow: TextOverflow.ellipsis,
              style: TextStyle(fontSize: 13, color: p.textSecondary),
            ),
            const SizedBox(height: 8),
            ShowroomStatusPill(
              showroomInquiryStatusLabel(l10n, i.status),
              tone: showroomInquiryTone(i.status),
            ),
          ],
        ),
      ),
    );
  }
}

/// A test drive: the car, the day and time, the state, the showroom's
/// word, and cancelling.
class ShowroomTestDriveDetailScreen extends ConsumerStatefulWidget {
  const ShowroomTestDriveDetailScreen({super.key, required this.testDriveId});

  final int testDriveId;

  @override
  ConsumerState<ShowroomTestDriveDetailScreen> createState() =>
      _ShowroomTestDriveDetailScreenState();
}

class _ShowroomTestDriveDetailScreenState
    extends ConsumerState<ShowroomTestDriveDetailScreen> {
  bool _busy = false;

  Future<void> _cancel() async {
    final l10n = context.l10n;
    final sure = await confirmAction(
      context,
      title: l10n.showroomCancelTestDriveTitle,
      message: l10n.showroomCancelTestDriveMessage,
      confirmLabel: l10n.showroomCancelTestDrive,
      destructive: true,
    );
    if (!sure || !mounted) return;
    setState(() => _busy = true);
    try {
      await ref.read(showroomApiProvider).cancelTestDrive(widget.testDriveId);
      ref
        ..invalidate(showroomTestDriveProvider(widget.testDriveId))
        ..invalidate(showroomTestDrivesProvider);
      if (mounted) showMessage(context, l10n.showroomTestDriveCancelled);
    } on ApiException catch (e) {
      if (mounted) showMessage(context, e.message);
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    final drive = ref.watch(showroomTestDriveProvider(widget.testDriveId));
    final loaded = drive.value;
    return Scaffold(
      appBar: studioBar(
        context,
        AppBar(
          leading: appBarBack(context),
          title: Text(l10n.showroomTestDrive),
        ),
      ),
      body: switch (drive) {
        AsyncData(:final value) => ListView(
          padding: readablePadding(context, top: 8, bottom: 32),
          children: [
            ShowroomBookedRow(
              car: value.car,
              line: l10n.showroomDayAt(
                isoDayLabel(value.date),
                ltrTime(value.time),
              ),
              trailing: ShowroomStatusPill(
                showroomTestDriveStatusLabel(l10n, value.status),
                tone: showroomTestDriveTone(value.status),
              ),
              onTap: value.car.id == null
                  ? null
                  : () => context.push(ShowroomPaths.car(value.car.id!)),
            ),
            ShowroomSection(
              title: l10n.showroomDetails,
              child: AppCard(
                padding: const EdgeInsets.all(16),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    ShowroomLine(
                      label: l10n.showroomHowLong,
                      value: l10n.showroomMinutes(value.minutes),
                    ),
                    if (value.note case final note? when note.trim().isNotEmpty)
                      ShowroomLine(label: l10n.notes, value: note.trim()),
                  ],
                ),
              ),
            ),
            if (value.reply case final reply? when reply.trim().isNotEmpty)
              ShowroomSection(
                title: l10n.showroomTheirReply,
                child: _Reply(text: reply.trim()),
              ),
            ShowroomSection(
              title: l10n.showroomVisit,
              child: const _PlaceCard(),
            ),
          ],
        ),
        AsyncError(:final error) => ErrorView(
          error: error,
          onRetry: () =>
              ref.invalidate(showroomTestDriveProvider(widget.testDriveId)),
        ),
        _ => const LoadingView(),
      },
      bottomNavigationBar: loaded != null && loaded.canCancel
          ? BottomActionBar(
              child: SecondaryButton(
                label: l10n.showroomCancelTestDrive,
                onPressed: _busy ? null : _cancel,
              ),
            )
          : null,
    );
  }
}

class _PlaceCard extends ConsumerWidget {
  const _PlaceCard();

  @override
  Widget build(BuildContext context, WidgetRef ref) =>
      ShowroomPlaceCard(place: ref.watch(showroomConfigProvider).place);
}

/// A car offered to the showroom: what was sent, its state, the offer and
/// the showroom's word.
class ShowroomSellRequestScreen extends ConsumerWidget {
  const ShowroomSellRequestScreen({super.key, required this.requestId});

  final int requestId;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l10n = context.l10n;
    final p = context.palette;
    final request = ref.watch(showroomSellRequestProvider(requestId));
    return Scaffold(
      appBar: studioBar(
        context,
        AppBar(
          leading: appBarBack(context),
          title: Text(l10n.showroomCarOffered),
        ),
      ),
      body: switch (request) {
        AsyncData(:final value) => ListView(
          padding: readablePadding(context, top: 8, bottom: 32),
          children: [
            Text(
              value.name,
              style: TextStyle(
                fontSize: 20,
                fontWeight: FontWeight.w800,
                color: p.text,
              ),
            ),
            const SizedBox(height: 8),
            Align(
              alignment: AlignmentDirectional.centerStart,
              child: ShowroomStatusPill(
                showroomSellStatusLabel(l10n, value.status),
                tone: showroomSellTone(value.status),
              ),
            ),
            if (value.offerCents case final offer?)
              ShowroomSection(
                title: l10n.showroomTheirOffer,
                child: AppCard(
                  padding: const EdgeInsets.all(16),
                  child: Text(
                    formatMoney(offer, value.currency),
                    style: TextStyle(
                      fontSize: 24,
                      fontWeight: FontWeight.w800,
                      color: p.text,
                    ),
                  ),
                ),
              ),
            if (value.reply case final reply? when reply.trim().isNotEmpty)
              ShowroomSection(
                title: l10n.showroomTheirReply,
                child: _Reply(text: reply.trim()),
              ),
            ShowroomSection(
              title: l10n.showroomWhatYouSent,
              child: AppCard(
                padding: const EdgeInsets.all(16),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    if (value.trim case final trim?)
                      ShowroomLine(label: l10n.showroomTrim, value: trim),
                    ShowroomLine(
                      label: l10n.showroomMileage,
                      value: showroomKm(context, value.mileageKm),
                    ),
                    if (value.fuel case final fuel?)
                      ShowroomLine(
                        label: l10n.showroomFuel,
                        value: showroomFuelLabel(l10n, fuel),
                      ),
                    if (value.transmission case final gearbox?)
                      ShowroomLine(
                        label: l10n.showroomTransmission,
                        value: showroomTransmissionLabel(l10n, gearbox),
                      ),
                    if (value.colour case final colour?)
                      ShowroomLine(label: l10n.showroomColour, value: colour),
                    if (value.askingCents case final asking?)
                      ShowroomLine(
                        label: l10n.showroomAskingPrice,
                        value: formatMoney(asking, value.currency),
                      ),
                    if (value.notes case final notes?
                        when notes.trim().isNotEmpty)
                      ShowroomLine(label: l10n.notes, value: notes.trim()),
                  ],
                ),
              ),
            ),
            if (value.photos.isNotEmpty)
              ShowroomSection(
                title: l10n.showroomPhotos,
                child: Wrap(
                  spacing: 8,
                  runSpacing: 8,
                  children: [
                    for (var i = 0; i < value.photos.length; i++)
                      AppNetworkImage(
                        url: value.photos[i],
                        seed: value.id + i,
                        width: 96,
                        height: 72,
                        radius: 10,
                        semanticLabel: l10n.photoOf(i + 1, value.photos.length),
                        placeholderIcon: ShowroomIcons.car,
                      ),
                  ],
                ),
              ),
          ],
        ),
        AsyncError(:final error) => ErrorView(
          error: error,
          onRetry: () => ref.invalidate(showroomSellRequestProvider(requestId)),
        ),
        _ => const LoadingView(),
      },
    );
  }
}

/// An inquiry: what was asked, and the showroom's answer when there is one.
class ShowroomInquiryScreen extends ConsumerWidget {
  const ShowroomInquiryScreen({super.key, required this.inquiryId});

  final int inquiryId;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l10n = context.l10n;
    final p = context.palette;
    final inquiry = ref.watch(showroomInquiryProvider(inquiryId));
    return Scaffold(
      appBar: studioBar(
        context,
        AppBar(leading: appBarBack(context), title: Text(l10n.showroomInquiry)),
      ),
      body: switch (inquiry) {
        AsyncData(:final value) => ListView(
          padding: readablePadding(context, top: 8, bottom: 32),
          children: [
            if (value.car case final car?)
              ShowroomBookedRow(
                car: car,
                line: showroomInquiryKindLabel(l10n, value.kind),
                onTap: car.id == null
                    ? null
                    : () => context.push(ShowroomPaths.car(car.id!)),
              )
            else
              Text(
                showroomInquiryKindLabel(l10n, value.kind),
                style: TextStyle(
                  fontSize: 18,
                  fontWeight: FontWeight.w700,
                  color: p.text,
                ),
              ),
            const SizedBox(height: 12),
            Align(
              alignment: AlignmentDirectional.centerStart,
              child: ShowroomStatusPill(
                showroomInquiryStatusLabel(l10n, value.status),
                tone: showroomInquiryTone(value.status),
              ),
            ),
            ShowroomSection(
              title: l10n.showroomYouAsked,
              child: AppCard(
                padding: const EdgeInsets.all(16),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    Text(
                      value.message.isEmpty ? '—' : value.message,
                      style: TextStyle(
                        fontSize: 15,
                        height: 1.5,
                        color: p.textBody,
                      ),
                    ),
                    if (value.createdAt case final at?) ...[
                      const SizedBox(height: 8),
                      Text(
                        dayAndTime(at),
                        style: TextStyle(fontSize: 12, color: p.textTertiary),
                      ),
                    ],
                  ],
                ),
              ),
            ),
            ShowroomSection(
              title: l10n.showroomTheirReply,
              child: switch (value.reply?.trim()) {
                final reply? when reply.isNotEmpty => _Reply(
                  text: reply,
                  at: value.repliedAt,
                ),
                _ => Text(
                  l10n.showroomNoReplyYet,
                  style: TextStyle(fontSize: 14, color: p.textSecondary),
                ),
              },
            ),
          ],
        ),
        AsyncError(:final error) => ErrorView(
          error: error,
          onRetry: () => ref.invalidate(showroomInquiryProvider(inquiryId)),
        ),
        _ => const LoadingView(),
      },
    );
  }
}

class _Reply extends StatelessWidget {
  const _Reply({required this.text, this.at});

  final String text;
  final DateTime? at;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: p.primarySoft,
        borderRadius: BorderRadius.circular(14),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Text(
            text,
            style: TextStyle(fontSize: 15, height: 1.5, color: p.onPrimarySoft),
          ),
          if (at != null) ...[
            const SizedBox(height: 8),
            Text(
              dayAndTime(at!),
              style: TextStyle(fontSize: 12, color: p.onPrimarySoft),
            ),
          ],
        ],
      ),
    );
  }
}

String showroomTestDriveStatusLabel(
  AppLocalizations l10n,
  ShowroomTestDriveStatus status,
) => switch (status) {
  ShowroomTestDriveStatus.requested => l10n.showroomRequested,
  ShowroomTestDriveStatus.confirmed => l10n.showroomConfirmed,
  ShowroomTestDriveStatus.completed => l10n.showroomCompleted,
  ShowroomTestDriveStatus.cancelled => l10n.showroomCancelled,
};

ShowroomTone showroomTestDriveTone(ShowroomTestDriveStatus status) =>
    switch (status) {
      ShowroomTestDriveStatus.requested => ShowroomTone.waiting,
      ShowroomTestDriveStatus.confirmed => ShowroomTone.good,
      ShowroomTestDriveStatus.completed => ShowroomTone.plain,
      ShowroomTestDriveStatus.cancelled => ShowroomTone.over,
    };

String showroomSellStatusLabel(
  AppLocalizations l10n,
  ShowroomSellStatus status,
) => switch (status) {
  ShowroomSellStatus.received => l10n.showroomReceived,
  ShowroomSellStatus.contacted => l10n.showroomContacted,
  ShowroomSellStatus.offerMade => l10n.showroomOfferMade,
  ShowroomSellStatus.bought => l10n.showroomBought,
  ShowroomSellStatus.declined => l10n.showroomDeclined,
};

ShowroomTone showroomSellTone(ShowroomSellStatus status) => switch (status) {
  ShowroomSellStatus.received ||
  ShowroomSellStatus.contacted => ShowroomTone.waiting,
  ShowroomSellStatus.offerMade ||
  ShowroomSellStatus.bought => ShowroomTone.good,
  ShowroomSellStatus.declined => ShowroomTone.over,
};

String showroomInquiryStatusLabel(
  AppLocalizations l10n,
  ShowroomInquiryStatus status,
) => switch (status) {
  ShowroomInquiryStatus.waiting => l10n.showroomWaitingReply,
  ShowroomInquiryStatus.answered => l10n.showroomAnswered,
  ShowroomInquiryStatus.closed => l10n.showroomClosedInquiry,
};

ShowroomTone showroomInquiryTone(ShowroomInquiryStatus status) =>
    switch (status) {
      ShowroomInquiryStatus.waiting => ShowroomTone.waiting,
      ShowroomInquiryStatus.answered => ShowroomTone.good,
      ShowroomInquiryStatus.closed => ShowroomTone.plain,
    };
