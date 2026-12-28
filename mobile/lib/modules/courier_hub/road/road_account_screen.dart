import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../../core/auth/auth_controller.dart';
import '../../../core/l10n/l10n.dart';
import '../../../core/gate/app_gate.dart';
import '../../../core/routing/paths.dart';
import '../../../core/services/external_links.dart';
import '../../../core/theme/app_icons.dart';
import '../../../core/theme/palette.dart';
import '../../delivery/data/delivery_providers.dart';
import '../../shared/account/sign_out.dart';
import '../../shared/auth/country_codes.dart';
import '../data/courier_hub.dart';
import '../widgets/company_widgets.dart';
import 'road_look.dart';
import 'road_shell.dart';
import 'road_widgets.dart';

/// 302 The courier: their name over the speed lines, the company they are
/// on and how to reach it, and the app's own choices as large panels.
class RoadAccountScreen extends ConsumerWidget {
  const RoadAccountScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final road = Road.of(context);
    final l10n = context.l10n;
    final user = ref.watch(authControllerProvider).user;
    final link = ref.watch(courierHubLinkProvider);
    final me = ref.watch(isCourierProvider)
        ? ref.watch(courierProfileProvider).value
        : null;
    final site = ref.watch(appConfigProvider).site;
    final whatsapp = site.supportWhatsapp?.trim() ?? '';
    final email = site.supportEmail?.trim() ?? '';
    final reach = whatsapp.isNotEmpty
        ? whatsappLink(whatsapp)
        : email.isNotEmpty
        ? 'mailto:$email'
        : null;
    final open = ref.read(openExternalProvider);
    final about = [
      if ((user?.phone ?? me?.phone) case final phone?)
        ltrIsolate(formatPhone(phone))
      else
        ?user?.email,
      ?me?.vehicle,
    ].join(' · ');
    return RoadBarOver(
      scene: true,
      child: Scaffold(
        backgroundColor: road.ground,
        body: ListView(
          key: const ValueKey('road-account'),
          padding: EdgeInsets.only(bottom: roadEnd(context)),
          children: [
            RoadScene(
              height: 270,
              moving: me?.onDuty ?? false,
              child: Padding(
                padding: const EdgeInsets.fromLTRB(20, 176, 20, 18),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    Semantics(
                      header: true,
                      child: Text(
                        me?.name ?? user?.name ?? '',
                        style: TextStyle(
                          fontSize: 28,
                          height: 1.35,
                          fontWeight: FontWeight.w800,
                          color: Road.night.ink,
                        ),
                      ),
                    ),
                    if (about.isNotEmpty)
                      Text(
                        about,
                        style: TextStyle(
                          fontSize: 15,
                          height: 1.6,
                          color: Road.night.soft,
                        ),
                      ),
                  ],
                ),
              ),
            ),
            const SizedBox(height: 14),
            if (link != null)
              Padding(
                padding: const EdgeInsets.symmetric(horizontal: 12),
                child: Material(
                  key: const ValueKey('account-hub-company'),
                  color: road.panel,
                  borderRadius: BorderRadius.circular(32),
                  child: Padding(
                    padding: const EdgeInsets.all(14),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.stretch,
                      children: [
                        Row(
                          children: [
                            CompanyLogo(company: link.company, size: 52),
                            const SizedBox(width: 14),
                            Expanded(
                              child: Text(
                                link.company.name,
                                style: TextStyle(
                                  fontSize: 19,
                                  height: 1.4,
                                  fontWeight: FontWeight.w800,
                                  color: road.ink,
                                ),
                              ),
                            ),
                          ],
                        ),
                        if (reach != null) ...[
                          const SizedBox(height: 14),
                          RoadButton(
                            key: const ValueKey('account-contact'),
                            label: l10n.roadContactCompany(link.company.name),
                            icon: whatsapp.isNotEmpty
                                ? AppIcons.chat
                                : AppIcons.mail,
                            color: road.bar,
                            ink: road.onBar,
                            onPressed: () => open(reach),
                          ),
                        ],
                        const SizedBox(height: 9),
                        RoadButton(
                          key: const ValueKey('account-hub-switch'),
                          label: l10n.hubSwitchCompany,
                          icon: AppIcons.swap,
                          color: road.raised,
                          ink: road.ink,
                          onPressed: link.switchCompany,
                        ),
                      ],
                    ),
                  ),
                ),
              ),
            const SizedBox(height: 9),
            Padding(
              padding: const EdgeInsets.symmetric(horizontal: 12),
              child: IntrinsicHeight(
                child: Row(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    Expanded(
                      child: _Panel(
                        icon: AppIcons.notifications,
                        label: l10n.notifications,
                        onTap: () => context.push(Paths.notifications),
                      ),
                    ),
                    const SizedBox(width: 9),
                    Expanded(
                      child: _Panel(
                        icon: AppIcons.settings,
                        label: l10n.settings,
                        onTap: () => context.push(Paths.settings),
                      ),
                    ),
                  ],
                ),
              ),
            ),
            const SizedBox(height: 14),
            Wrap(
              alignment: WrapAlignment.center,
              spacing: 6,
              children: [
                _link(
                  l10n.logOut,
                  road.ink,
                  () => confirmSignOut(context, ref),
                ),
                if (site.privacyUrl case final url?)
                  _link(l10n.privacyPolicy, road.ink, () => open(url)),
                if (site.termsUrl case final url?)
                  _link(l10n.termsAndConditions, road.ink, () => open(url)),
                _link(
                  l10n.hubDeleteAccount,
                  context.palette.danger,
                  () => confirmDeleteAccount(context, ref),
                  key: const ValueKey('account-hub-delete'),
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }

  Widget _link(String label, Color color, VoidCallback onTap, {Key? key}) =>
      TextButton(
        key: key,
        onPressed: onTap,
        style: TextButton.styleFrom(
          foregroundColor: color,
          minimumSize: const Size(48, 48),
        ),
        child: Text(label),
      );
}

class _Panel extends StatelessWidget {
  const _Panel({required this.icon, required this.label, required this.onTap});

  final IconData icon;
  final String label;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final road = Road.of(context);
    return Material(
      color: road.panel,
      borderRadius: BorderRadius.circular(28),
      clipBehavior: Clip.antiAlias,
      child: InkWell(
        onTap: onTap,
        child: Container(
          constraints: const BoxConstraints(minHeight: 112),
          padding: const EdgeInsets.fromLTRB(18, 16, 18, 14),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              AppIcon(icon, size: 30, color: road.ink),
              const SizedBox(height: 14),
              Text(
                label,
                style: TextStyle(
                  fontSize: 16,
                  height: 1.4,
                  fontWeight: FontWeight.w700,
                  color: road.ink,
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
