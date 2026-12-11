import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../../core/auth/auth_controller.dart';
import '../../../core/l10n/l10n.dart';
import '../../../core/theme/app_icons.dart';
import '../../../core/widgets/common.dart';
import '../../real_estate/widgets/listing_widgets.dart' show SignInPrompt;
import '../data/showroom_providers.dart';
import '../showroom_paths.dart';
import '../widgets/showroom_widgets.dart';

/// 260 The cars the person saved (a car unsaved here leaves the list).
class ShowroomSavedScreen extends ConsumerWidget {
  const ShowroomSavedScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l10n = context.l10n;
    final signedIn = ref.watch(
      authControllerProvider.select((s) => s.isSignedIn),
    );
    final saved = ref.watch(showroomSavedProvider);
    final overrides = ref.watch(showroomSavedOverridesProvider);
    Future<void> refresh() => ref.refresh(showroomSavedProvider.future);
    final Widget body;
    if (!signedIn) {
      body = SignInPrompt(
        icon: AppIcons.favorite,
        title: l10n.showroomSavedSignIn,
        message: l10n.showroomSavedSignInMessage,
        from: ShowroomPaths.saved,
      );
    } else {
      body = switch (saved) {
        AsyncData(:final value) => RefreshIndicator(
          onRefresh: refresh,
          child: switch ([
            for (final car in value)
              if (overrides[car.id] ?? true) car,
          ]) {
            final cars when cars.isEmpty => ListView(
              children: [
                SizedBox(
                  height: 420,
                  child: MessageView(
                    icon: AppIcons.favorite,
                    title: l10n.showroomNoSaved,
                    message: l10n.showroomNoSavedMessage,
                    actionLabel: l10n.showroomBrowseCars,
                    onAction: () => context.go(ShowroomPaths.cars),
                  ),
                ),
              ],
            ),
            final cars => ShowroomCarGrid(
              cars: cars,
              padding: showroomListPadding(context),
            ),
          },
        ),
        AsyncError(:final error) => ErrorView(error: error, onRetry: refresh),
        _ => LoadingView(label: l10n.showroomLoadingCars),
      };
    }
    return Scaffold(
      body: SafeArea(
        bottom: false,
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            ShowroomHeader(title: l10n.tabSaved),
            Expanded(child: body),
          ],
        ),
      ),
    );
  }
}
