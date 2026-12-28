import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../core/api/api_exception.dart';
import '../../../core/l10n/l10n.dart';
import '../../../core/theme/app_icons.dart';
import '../../../core/theme/palette.dart';
import '../../../core/widgets/common.dart';
import '../data/courier_hub.dart';
import '../data/courier_hub_api.dart';
import '../road/road_jobs_screen.dart' show RoadTitle;
import '../road/road_look.dart';
import '../road/road_shell.dart';
import '../road/road_widgets.dart';
import '../widgets/company_widgets.dart';

/// 104.8.4 Asks, then deletes the Yallapp Courier account ([delete]); a
/// failure is shown and nothing changes.
Future<void> deleteHubAccount(
  BuildContext context,
  Future<void> Function() delete,
) async {
  final ok = await confirmAction(
    context,
    title: context.l10n.hubDeleteAccountTitle,
    message: context.l10n.hubDeleteAccountMessage,
    confirmLabel: context.l10n.deleteAccount,
    destructive: true,
  );
  if (!ok || !context.mounted) return;
  final messenger = ScaffoldMessenger.maybeOf(context);
  try {
    await delete();
  } on ApiException catch (e) {
    messenger?.showSnackBar(SnackBar(content: Text(e.message)));
  }
}

/// 104.8.4 The companies the person delivers for on Yallapp Courier
/// (`GET /companies`): one tap opens its courier screens. None yet: what to
/// ask the company.
class CompaniesScreen extends ConsumerWidget {
  const CompaniesScreen({super.key, required this.state});

  final HubCompanies state;

  Future<void> _signOut(BuildContext context, WidgetRef ref) async {
    final ok = await confirmAction(
      context,
      title: context.l10n.logOutTitle,
      message: context.l10n.hubSignOutMessage,
      confirmLabel: context.l10n.logOut,
      destructive: true,
    );
    if (ok) await ref.read(courierHubProvider.notifier).signOut();
  }

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final p = context.palette;
    final l10n = context.l10n;
    final hub = ref.read(courierHubProvider.notifier);
    final items = state.items;
    final notice = state.notice;
    final Widget body;
    if (items == null) {
      body = state.error != null
          ? ErrorView(error: state.error!, onRetry: hub.loadCompanies)
          : const LoadingView();
    } else if (items.isEmpty) {
      body = MessageView(
        key: const ValueKey('hub-no-companies'),
        icon: AppIcons.courier,
        title: l10n.hubNoCompaniesTitle,
        message: l10n.hubNoCompaniesMessage,
        actionLabel: l10n.hubCheckAgain,
        onAction: state.loading ? null : hub.loadCompanies,
      );
    } else {
      body = RefreshIndicator(
        onRefresh: hub.loadCompanies,
        child: ListView(
          padding: const EdgeInsets.only(top: 4, bottom: 24),
          children: [
            Padding(
              padding: const EdgeInsets.fromLTRB(20, 0, 20, 18),
              child: Text(
                l10n.hubCompaniesIntro,
                style: TextStyle(
                  fontSize: 16,
                  height: 1.6,
                  color: p.textSecondary,
                ),
              ),
            ),
            for (final (i, company) in items.indexed) ...[
              _CompanyLine(
                company: company,
                place: i,
                onTap: () => hub.open(company),
              ),
              const SizedBox(height: 10),
            ],
          ],
        ),
      );
    }
    return Scaffold(
      body: SafeArea(
        bottom: false,
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Padding(
              padding: const EdgeInsetsDirectional.fromSTEB(20, 14, 12, 4),
              child: Wrap(
                alignment: WrapAlignment.spaceBetween,
                crossAxisAlignment: WrapCrossAlignment.center,
                children: [
                  RoadTitle(l10n.hubCompaniesTitle, wrap: true),
                  TextButton(
                    key: const ValueKey('hub-sign-out'),
                    onPressed: () => _signOut(context, ref),
                    child: Text(l10n.logOut),
                  ),
                ],
              ),
            ),
            if (state.loading && items != null)
              const LinearProgressIndicator(minHeight: 2),
            if (notice != null)
              Padding(
                padding: const EdgeInsets.fromLTRB(20, 4, 20, 12),
                child: AppCard(
                  key: const ValueKey('hub-notice'),
                  padding: const EdgeInsets.all(14),
                  child: Row(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      AppIcon(AppIcons.info, size: 20, color: p.text),
                      const SizedBox(width: 10),
                      Expanded(
                        child: Semantics(
                          liveRegion: true,
                          child: Text(
                            notice,
                            style: TextStyle(
                              fontSize: 14,
                              height: 1.5,
                              color: p.text,
                            ),
                          ),
                        ),
                      ),
                    ],
                  ),
                ),
              ),
            Expanded(child: body),
            // The account can be deleted without any company too.
            SafeArea(
              top: false,
              child: Center(
                child: TextButton(
                  key: const ValueKey('hub-delete-account'),
                  onPressed: () => deleteHubAccount(context, hub.deleteAccount),
                  style: TextButton.styleFrom(foregroundColor: p.danger),
                  child: Text(
                    l10n.hubDeleteAccount,
                    textAlign: TextAlign.center,
                  ),
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }
}

/// 302 A company as a bar: Ember where the courier is on duty, with how many
/// jobs wait there in large type.
class _CompanyLine extends StatelessWidget {
  const _CompanyLine({
    required this.company,
    required this.place,
    required this.onTap,
  });

  final CourierCompany company;
  final int place;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final road = Road.of(context);
    final l10n = context.l10n;
    final on = company.onDuty && !company.paused;
    final color = on
        ? Road.ember
        : company.paused
        ? road.raised
        : road.steel;
    final ink = company.paused ? road.ink : Road.onEmber;
    final status = company.paused
        ? l10n.hubPaused
        : '${company.onDuty ? l10n.courierOnDuty : l10n.hubOffDuty}'
              ' · ${l10n.hubJobsWaiting(company.jobsWaiting)}';
    return RoadLine(
      key: ValueKey('hub-company-${company.appId}'),
      color: color,
      width: const [0.96, 0.88, 0.92][place % 3],
      minHeight: 96,
      delay: place.clamp(0, 4),
      onTap: onTap,
      trailing: company.paused
          ? AppIcon(AppIcons.paused, size: 32, color: ink)
          : RoadFigure('${company.jobsWaiting}', color: ink, size: 42),
      child: Row(
        children: [
          CompanyLogo(company: company, size: 52),
          const SizedBox(width: 14),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              mainAxisSize: MainAxisSize.min,
              children: [
                Text(
                  company.name,
                  maxLines: 2,
                  overflow: TextOverflow.ellipsis,
                  style: TextStyle(
                    fontSize: 18,
                    height: 1.4,
                    fontWeight: FontWeight.w800,
                    color: ink,
                  ),
                ),
                Text(
                  status,
                  style: TextStyle(fontSize: 14, height: 1.5, color: ink),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

/// 104.8.4 While a company's courier screens open.
class CompanyOpeningScreen extends StatelessWidget {
  const CompanyOpeningScreen({super.key, required this.company});

  final CourierCompany company;

  @override
  Widget build(BuildContext context) {
    final label = context.l10n.hubOpening(company.name);
    return RoadBarOver(
      scene: true,
      child: Scaffold(
        backgroundColor: Road.night.ground,
        body: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            const Expanded(flex: 5, child: RoadScene(height: 0, moving: true)),
            Expanded(
              flex: 4,
              child: SingleChildScrollView(
                padding: const EdgeInsets.fromLTRB(22, 0, 22, 32),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    CompanyLogo(company: company, size: 72),
                    const SizedBox(height: 18),
                    Semantics(
                      liveRegion: true,
                      child: Text(
                        label,
                        style: TextStyle(
                          fontSize: 25,
                          height: 1.45,
                          fontWeight: FontWeight.w800,
                          color: Road.night.ink,
                        ),
                      ),
                    ),
                  ],
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }
}
