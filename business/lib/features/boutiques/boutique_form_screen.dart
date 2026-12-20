import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../core/api/api_exception.dart';
import '../../core/api/models.dart';
import '../../core/providers.dart';
import '../../core/routing/paths.dart';
import '../../core/session.dart';
import '../../core/theme/icons.dart';
import '../../core/theme/theme.dart';
import '../../core/widgets/digits.dart';
import '../../core/widgets/l10n.dart';
import '../../core/widgets/states.dart';
import '../../l10n/app_localizations.dart';
import '../studio/studio_widgets.dart';
import 'boutiques_screen.dart';

/// The share typed ("12,5", "15%", Arabic digits) as the server reads it:
/// a number from 0 to 50 (empty: 0); null when it isn't one.
double? sharePercent(String text) {
  final t = latinDigits(text).trim().replaceAll(',', '.').replaceAll('%', '');
  if (t.isEmpty) return 0;
  final value = double.tryParse(t);
  if (value == null || !value.isFinite || value < 0) return null;
  return (value * 100).round() > 5000 ? null : value;
}

/// A place in the list typed: a whole number from 0 to 10,000; null when
/// empty or not one.
int? listPosition(String text) {
  final value = double.tryParse(latinDigits(text).trim());
  if (value == null ||
      value != value.truncateToDouble() ||
      value < 0 ||
      value > 10000) {
    return null;
  }
  return value.toInt();
}

/// 289 The dashboard's checks of a boutique (lib/catalog/boutiques.ts
/// `parseBoutiqueForm`), made before anything is sent, by the Owner API's
/// field names: a name, a share from 0 to 50%, a fixed amount the server
/// reads as one, a phone number or nothing, a whole place from 0.
Map<String, String> boutiqueFormErrors(
  AppLocalizations l10n, {
  required String name,
  required String share,
  required String fixed,
  required String phone,
  required String position,
  String? currency,
}) {
  final fixedText = latinDigits(fixed).trim();
  final phoneText = latinDigits(phone).trim();
  final positionText = latinDigits(position).trim();
  return {
    if (name.trim().isEmpty) 'name': l10n.boutiqueNameRequired,
    if (sharePercent(share) == null)
      'commission_percent': l10n.boutiqueShareInvalid,
    if (fixedText.isNotEmpty &&
        priceCents(fixedText, currency: currency) == null)
      'commission_fixed': l10n.boutiqueFixedInvalid,
    if (phoneText.isNotEmpty &&
        !RegExp(r'^\+?[\d\s()-]{6,24}$').hasMatch(phoneText))
      'phone': l10n.boutiquePhoneInvalid,
    if (positionText.isNotEmpty && listPosition(positionText) == null)
      'position': l10n.boutiquePositionInvalid,
  };
}

/// 289 Adding a boutique ([boutiqueId] null) or editing one, with the
/// dashboard's fields: about it (name, about, phone, area), its pictures
/// (shown; they are added on the dashboard, as the Owner API takes none),
/// your commission (a share and a fixed amount per order) and how it shows
/// in the app (shown, paused, its place in the list).
class BoutiqueFormScreen extends ConsumerWidget {
  const BoutiqueFormScreen({super.key, this.boutiqueId});

  final int? boutiqueId;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l10n = context.l10n;
    final value = ref.watch(boutiquesProvider);
    // The store's currency, from a boutique's fixed amount when one has it.
    final currency = value.value
        ?.map((b) => b.commissionFixed?.currency)
        .nonNulls
        .firstOrNull;
    final id = boutiqueId;
    return Scaffold(
      appBar: AppBar(
        title: Text(id == null ? l10n.boutiqueNew : l10n.boutiqueEdit),
      ),
      body: id == null
          ? _BoutiqueForm(currency: currency)
          : AsyncBody(
              value: value,
              onRetry: () => ref.invalidate(boutiquesProvider),
              builder: (items) {
                final b = items.where((b) => b.id == id).firstOrNull;
                if (b == null) {
                  return EmptyState(
                    icon: AppIcons.store,
                    title: l10n.errorNotFound,
                  );
                }
                return _BoutiqueForm(
                  key: ValueKey(b.id),
                  boutique: b,
                  currency: b.commissionFixed?.currency ?? currency,
                );
              },
            ),
    );
  }
}

class _BoutiqueForm extends ConsumerStatefulWidget {
  const _BoutiqueForm({super.key, this.boutique, this.currency});

  final Boutique? boutique;
  final String? currency;

  @override
  ConsumerState<_BoutiqueForm> createState() => _BoutiqueFormState();
}

class _BoutiqueFormState extends ConsumerState<_BoutiqueForm> {
  late final Boutique? _b = widget.boutique;
  late final _name = TextEditingController(text: _b?.name ?? '');
  late final _about = TextEditingController(text: _b?.description ?? '');
  late final _phone = TextEditingController(text: _b?.phone ?? '');
  late final _area = TextEditingController(text: _b?.area ?? '');
  late final _share = TextEditingController(text: _b?.percentText ?? '');
  late final _fixed = TextEditingController(
    text: _b?.commissionFixed?.major ?? '',
  );
  late final _position = TextEditingController(
    text: _b?.position.toString() ?? '',
  );
  late bool _active = _b?.active ?? true;
  late bool _paused = _b?.paused ?? false;
  Map<String, String> _errors = const {};
  bool _busy = false;

  /// The app's plan has no marketplaces (403 `feature_disabled`).
  bool _planNeeded = false;

  @override
  void dispose() {
    for (final c in [_name, _about, _phone, _area, _share, _fixed, _position]) {
      c.dispose();
    }
    super.dispose();
  }

  Future<void> _save() async {
    final l10n = context.l10n;
    final errors = boutiqueFormErrors(
      l10n,
      name: _name.text,
      share: _share.text,
      fixed: _fixed.text,
      phone: _phone.text,
      position: _position.text,
      currency: widget.currency,
    );
    setState(() {
      _errors = errors;
      _planNeeded = false;
    });
    if (errors.isNotEmpty) return;
    final input = BoutiqueInput(
      name: _name.text,
      description: _about.text,
      // Typed on an Arabic keyboard too.
      phone: latinDigits(_phone.text),
      area: _area.text,
      commissionPercent: sharePercent(_share.text) ?? 0,
      commissionFixed: latinDigits(_fixed.text).trim(),
      active: _active,
      paused: _paused,
      position: listPosition(_position.text),
    );
    setState(() => _busy = true);
    try {
      final api = ref.read(apiProvider);
      final appId = ref.read(appIdProvider);
      final b = _b;
      if (b == null) {
        await api.addBoutique(appId, input);
      } else {
        await api.updateBoutique(appId, b.id, input);
      }
      ref.invalidate(boutiquesProvider);
      if (!mounted) return;
      showMessage(context, b == null ? l10n.boutiqueAdded : l10n.saved);
      context.pop();
    } on ApiException catch (e) {
      if (!mounted) return;
      if (e.code == ApiException.featureDisabled) {
        setState(() => _planNeeded = true);
        return;
      }
      setState(() => _errors = e.fieldErrors);
      if (e.fieldErrors.isEmpty) showError(context, e);
    } on Object catch (e) {
      if (mounted) showError(context, e);
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  TextField _field(
    String key,
    TextEditingController controller,
    String label, {
    String? helper,
    int maxLength = 80,
    bool counter = false,
    TextInputType? keyboard,
    bool ltr = false,
    int maxLines = 1,
  }) => TextField(
    key: ValueKey('boutique-$key'),
    controller: controller,
    keyboardType: keyboard,
    textDirection: ltr ? TextDirection.ltr : null,
    minLines: 1,
    maxLines: maxLines,
    maxLength: counter ? maxLength : null,
    inputFormatters: counter
        ? null
        : [LengthLimitingTextInputFormatter(maxLength)],
    textInputAction: maxLines > 1
        ? TextInputAction.newline
        : TextInputAction.next,
    decoration: InputDecoration(
      labelText: label,
      helperText: helper,
      helperMaxLines: 3,
      errorText: _errors[_apiField(key)],
      errorMaxLines: 3,
    ),
  );

  /// The Owner API's name of a field.
  static String _apiField(String key) => switch (key) {
    'about' => 'description',
    'share' => 'commission_percent',
    'fixed' => 'commission_fixed',
    _ => key,
  };

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    final c = context.yb;
    const gap = SizedBox(height: 12);
    const decimal = TextInputType.numberWithOptions(decimal: true);
    final currency = widget.currency;
    return ListView(
      padding: const EdgeInsets.fromLTRB(16, 4, 16, 32),
      children: [
        _Section(
          title: l10n.boutiqueFormAbout,
          hint: l10n.boutiqueFormAboutHint,
          children: [
            _field('name', _name, l10n.boutiqueName),
            gap,
            _field(
              'about',
              _about,
              l10n.boutiqueAbout,
              maxLength: 500,
              counter: true,
              maxLines: 5,
              keyboard: TextInputType.multiline,
            ),
            gap,
            _field(
              'phone',
              _phone,
              l10n.boutiquePhone,
              helper: l10n.boutiquePhoneHint,
              maxLength: 24,
              keyboard: TextInputType.phone,
              ltr: true,
            ),
            gap,
            _field(
              'area',
              _area,
              l10n.boutiqueArea,
              helper: l10n.boutiqueAreaHint,
            ),
          ],
        ),
        _Section(
          title: l10n.boutiquePictures,
          children: [
            Row(
              children: [
                Expanded(
                  child: _Picture(
                    label: l10n.boutiqueLogo,
                    child: _b?.logoUrl == null
                        ? null
                        : BoutiqueLogo(boutique: _b!, size: 56),
                  ),
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: _Picture(
                    label: l10n.boutiqueCover,
                    child: _b?.coverUrl == null
                        ? null
                        : ClipRRect(
                            borderRadius: BorderRadius.circular(12),
                            child: Image.network(
                              _b!.coverUrl!,
                              width: 96,
                              height: 56,
                              fit: BoxFit.cover,
                              excludeFromSemantics: true,
                              errorBuilder: (_, _, _) => Container(
                                width: 96,
                                height: 56,
                                color: c.muted,
                              ),
                            ),
                          ),
                  ),
                ),
              ],
            ),
            const SizedBox(height: 10),
            Text(
              l10n.boutiquePicturesNote,
              style: TextStyle(fontSize: 13, height: 1.4, color: c.ink2),
            ),
          ],
        ),
        _Section(
          title: l10n.boutiqueCommission,
          hint: l10n.boutiqueCommissionHint,
          children: [
            _field(
              'share',
              _share,
              l10n.boutiqueShareField,
              helper: l10n.boutiqueShareFieldHint,
              maxLength: 12,
              keyboard: decimal,
              ltr: true,
            ),
            gap,
            _field(
              'fixed',
              _fixed,
              currency == null
                  ? l10n.boutiqueFixed
                  : l10n.boutiqueFixedIn(currency),
              helper: l10n.boutiqueFixedHint,
              maxLength: 20,
              keyboard: decimal,
              ltr: true,
            ),
          ],
        ),
        _Section(
          title: l10n.boutiqueInTheApp,
          children: [
            SwitchListTile(
              key: const ValueKey('boutique-active'),
              contentPadding: EdgeInsets.zero,
              value: _active,
              onChanged: _busy ? null : (v) => setState(() => _active = v),
              title: Text(l10n.boutiqueActive),
              subtitle: Text(l10n.boutiqueActiveHint),
            ),
            SwitchListTile(
              key: const ValueKey('boutique-paused'),
              contentPadding: EdgeInsets.zero,
              value: _paused,
              onChanged: _busy ? null : (v) => setState(() => _paused = v),
              title: Text(l10n.boutiquePauseIt),
              subtitle: Text(l10n.boutiquePauseHint),
            ),
            gap,
            _field(
              'position',
              _position,
              l10n.boutiquePosition,
              helper: l10n.boutiquePositionHint,
              maxLength: 6,
              keyboard: TextInputType.number,
              ltr: true,
            ),
          ],
        ),
        const SizedBox(height: 20),
        if (_planNeeded) ...[
          _PlanNeeded(onPlan: () => context.push(Paths.plan)),
          const SizedBox(height: 12),
        ],
        BigButton(
          key: const ValueKey('boutique-save'),
          label: l10n.boutiqueSave,
          busy: _busy,
          onPressed: _busy ? null : _save,
        ),
      ],
    );
  }
}

/// A heading, its hint, and its fields on a card.
class _Section extends StatelessWidget {
  const _Section({required this.title, required this.children, this.hint});

  final String title;
  final String? hint;
  final List<Widget> children;

  @override
  Widget build(BuildContext context) {
    final c = context.yb;
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        Padding(
          padding: const EdgeInsetsDirectional.fromSTEB(4, 20, 4, 8),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Semantics(
                header: true,
                child: Text(
                  title,
                  style: Theme.of(context).textTheme.titleMedium,
                ),
              ),
              if (hint != null) ...[
                const SizedBox(height: 2),
                Text(
                  hint!,
                  style: TextStyle(fontSize: 13, height: 1.4, color: c.ink2),
                ),
              ],
            ],
          ),
        ),
        Box(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: children,
          ),
        ),
      ],
    );
  }
}

/// A picture of the boutique as it is, or "None yet".
class _Picture extends StatelessWidget {
  const _Picture({required this.label, this.child});

  final String label;
  final Widget? child;

  @override
  Widget build(BuildContext context) {
    final c = context.yb;
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(
          label,
          style: TextStyle(
            fontSize: 12,
            fontWeight: FontWeight.w600,
            color: c.ink2,
          ),
        ),
        const SizedBox(height: 6),
        child ??
            Container(
              height: 56,
              alignment: Alignment.center,
              decoration: BoxDecoration(
                color: c.muted,
                borderRadius: BorderRadius.circular(12),
              ),
              child: Row(
                mainAxisSize: MainAxisSize.min,
                children: [
                  Icon(AppIcons.image, size: 18, color: c.ink2),
                  const SizedBox(width: 6),
                  Flexible(
                    child: Text(
                      context.l10n.boutiqueNoPicture,
                      style: TextStyle(fontSize: 13, color: c.ink2),
                    ),
                  ),
                ],
              ),
            ),
      ],
    );
  }
}

/// Boutiques come with the marketplace plans: the plan, read-only, is a
/// tap away (nothing to buy in the app).
class _PlanNeeded extends StatelessWidget {
  const _PlanNeeded({required this.onPlan});

  final VoidCallback onPlan;

  @override
  Widget build(BuildContext context) {
    final c = context.yb;
    return Box(
      key: const ValueKey('boutique-plan-needed'),
      color: c.warningBg,
      border: BorderSide.none,
      radius: 16,
      padding: const EdgeInsetsDirectional.fromSTEB(14, 10, 6, 10),
      child: Row(
        children: [
          Icon(AppIcons.info, color: c.warning),
          const SizedBox(width: 10),
          Expanded(
            child: Text(
              context.l10n.boutiquePlanNeeded,
              style: TextStyle(fontSize: 14, color: c.ink),
            ),
          ),
          TextButton(onPressed: onPlan, child: Text(context.l10n.seePlan)),
        ],
      ),
    );
  }
}
