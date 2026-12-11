import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../../core/api/api_exception.dart';
import '../../../core/auth/auth_controller.dart';
import '../../../core/format/digits.dart';
import '../../../core/l10n/l10n.dart';
import '../../../core/theme/app_icons.dart';
import '../../../core/theme/app_theme.dart';
import '../../../core/theme/palette.dart';
import '../../../core/widgets/buttons.dart';
import '../../../core/widgets/common.dart';
import '../../chat/data/chat_api.dart';
import '../../chat/data/chat_media.dart';
import '../../real_estate/widgets/listing_widgets.dart' show SignInPrompt;
import '../data/showroom_providers.dart';
import '../showroom_paths.dart';
import '../widgets/showroom_widgets.dart';

const _photoTypes = {'image/jpeg', 'image/png', 'image/webp'};
const _photoMax = 8 * 1024 * 1024;
const _fuels = ['petrol', 'diesel', 'hybrid', 'plugin_hybrid', 'electric'];

/// 260 "Sell your car": the car's make, model, year and mileage, its
/// details, the price asked (or none, for an offer) and up to the
/// showroom's number of photos, sent in parts as chat files are. The
/// showroom answers with an offer or a message.
class ShowroomSellScreen extends ConsumerStatefulWidget {
  const ShowroomSellScreen({super.key});

  @override
  ConsumerState<ShowroomSellScreen> createState() => _ShowroomSellScreenState();
}

class _ShowroomSellScreenState extends ConsumerState<ShowroomSellScreen> {
  final _form = GlobalKey<FormState>();
  final _make = TextEditingController();
  final _model = TextEditingController();
  final _year = TextEditingController();
  final _trim = TextEditingController();
  final _mileage = TextEditingController();
  final _colour = TextEditingController();
  final _asking = TextEditingController();
  final _notes = TextEditingController();
  late final _phone = TextEditingController(text: showroomOwnPhone(ref));
  final _photos = <ChatFile>[];
  String? _fuel;
  String? _transmission;
  bool _sending = false;

  /// The photos sent so far, while sending.
  int _sent = 0;

  @override
  void dispose() {
    for (final c in [
      _make,
      _model,
      _year,
      _trim,
      _mileage,
      _colour,
      _asking,
      _notes,
      _phone,
    ]) {
      c.dispose();
    }
    super.dispose();
  }

  Future<void> _addPhoto() async {
    final l10n = context.l10n;
    final picked = await ref
        .read(chatPickerProvider)
        .pick(ChatPickSource.gallery);
    if (!mounted || picked == null) return;
    switch (picked) {
      case ChatPicked(:final file)
          when _photoTypes.contains(file.type) && file.size <= _photoMax:
        setState(() => _photos.add(file));
      case ChatPicked() || ChatPickUnsupported():
        showMessage(context, l10n.showroomPhotoType);
    }
  }

  Future<void> _send() async {
    final l10n = context.l10n;
    if (_sending || !(_form.currentState?.validate() ?? false)) return;
    setState(() {
      _sending = true;
      _sent = 0;
    });
    try {
      final uploads = ref.read(showroomUploadsProvider);
      final ids = <String>[];
      for (final photo in _photos) {
        ids.add(await uploadChatFile(uploads, photo));
        if (mounted) setState(() => _sent = ids.length);
      }
      String? text(TextEditingController c) =>
          c.text.trim().isEmpty ? null : c.text.trim();
      final request = await ref.read(showroomApiProvider).offerCar({
        'make': _make.text.trim(),
        'model': _model.text.trim(),
        'year': int.parse(latinDigits(_year.text.trim())),
        'trim': ?text(_trim),
        'mileage_km': parseTypedNumber(_mileage.text)?.round() ?? 0,
        'fuel': ?_fuel,
        'transmission': ?_transmission,
        'colour': ?text(_colour),
        'asking_price': ?text(_asking),
        'notes': ?text(_notes),
        'phone': ?text(_phone),
        'photo_ids': ids,
      });
      ref.invalidate(showroomSellRequestsProvider);
      if (!mounted) return;
      showMessage(context, l10n.showroomOfferSent);
      _form.currentState?.reset();
      for (final c in [_make, _model, _year, _trim, _mileage, _colour]) {
        c.clear();
      }
      _asking.clear();
      _notes.clear();
      setState(() {
        _photos.clear();
        _fuel = null;
        _transmission = null;
      });
      context.push(ShowroomPaths.sellRequest(request.id));
    } on ApiException catch (e) {
      if (mounted) showMessage(context, e.message);
    } finally {
      if (mounted) setState(() => _sending = false);
    }
  }

  String? _required(String? value) =>
      (value ?? '').trim().isEmpty ? context.l10n.showroomRequired : null;

  String? _yearRule(String? value) {
    final year = int.tryParse(latinDigits((value ?? '').trim()));
    final next = DateTime.now().year + 1;
    return year == null || year < 1950 || year > next
        ? context.l10n.showroomYearRule(next)
        : null;
  }

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    final p = context.palette;
    final config = ref.watch(showroomConfigProvider);
    final sell = config.sellYourCar;
    final signedIn = ref.watch(
      authControllerProvider.select((s) => s.isSignedIn),
    );
    final Widget body;
    if (sell == null) {
      body = MessageView(icon: ShowroomIcons.sell, title: l10n.showroomSellOff);
    } else if (!signedIn) {
      body = SignInPrompt(
        icon: ShowroomIcons.sell,
        title: l10n.showroomSellYourCar,
        message: l10n.showroomSellSignIn,
        from: ShowroomPaths.sell,
      );
    } else {
      body = Form(
        key: _form,
        // Every field is built (not a lazy list), so the form checks them
        // all before sending.
        child: SingleChildScrollView(
          padding: showroomListPadding(context),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              Text(
                sell.note?.trim().isNotEmpty == true
                    ? sell.note!.trim()
                    : l10n.showroomSellIntro,
                style: TextStyle(fontSize: 15, height: 1.5, color: p.textBody),
              ),
              ShowroomSection(
                title: l10n.showroomYourCar,
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    _Field(
                      controller: _make,
                      label: l10n.showroomMake,
                      validator: _required,
                      maxLength: 60,
                    ),
                    _Field(
                      controller: _model,
                      label: l10n.showroomModel,
                      validator: _required,
                      maxLength: 60,
                    ),
                    _Field(
                      controller: _year,
                      label: l10n.showroomYear,
                      validator: _yearRule,
                      number: true,
                      maxLength: 4,
                    ),
                    _Field(
                      controller: _mileage,
                      label: l10n.showroomMileageKm,
                      validator: (v) => parseTypedNumber(v ?? '') == null
                          ? l10n.showroomRequired
                          : null,
                      number: true,
                      maxLength: 9,
                    ),
                    _Field(
                      controller: _trim,
                      label: l10n.showroomTrimOptional,
                      maxLength: 60,
                    ),
                    _Field(
                      controller: _colour,
                      label: l10n.showroomColourOptional,
                      maxLength: 40,
                    ),
                  ],
                ),
              ),
              ShowroomSection(
                title: l10n.showroomFuel,
                child: Wrap(
                  spacing: 8,
                  runSpacing: 8,
                  children: [
                    for (final fuel in _fuels)
                      PillChip(
                        label: showroomFuelLabel(l10n, fuel),
                        selected: _fuel == fuel,
                        onTap: () => setState(
                          () => _fuel = _fuel == fuel ? null : fuel,
                        ),
                      ),
                  ],
                ),
              ),
              ShowroomSection(
                title: l10n.showroomTransmission,
                child: Wrap(
                  spacing: 8,
                  runSpacing: 8,
                  children: [
                    for (final gearbox in const ['automatic', 'manual'])
                      PillChip(
                        label: showroomTransmissionLabel(l10n, gearbox),
                        selected: _transmission == gearbox,
                        onTap: () => setState(
                          () => _transmission = _transmission == gearbox
                              ? null
                              : gearbox,
                        ),
                      ),
                  ],
                ),
              ),
              ShowroomSection(
                title: l10n.showroomPhotosCount(_photos.length, sell.maxPhotos),
                child: _Photos(
                  photos: _photos,
                  max: sell.maxPhotos,
                  sent: _sending ? _sent : null,
                  onAdd: _sending ? null : _addPhoto,
                  onRemove: _sending
                      ? null
                      : (i) => setState(() => _photos.removeAt(i)),
                ),
              ),
              ShowroomSection(
                title: l10n.showroomPriceAndContact,
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    _Field(
                      controller: _asking,
                      label: l10n.showroomAskingOptional(config.currency),
                      helper: l10n.showroomAskingHelp,
                      number: true,
                      maxLength: 14,
                    ),
                    ShowroomPhoneField(controller: _phone),
                    const SizedBox(height: 8),
                    _Field(
                      controller: _notes,
                      label: l10n.showroomNotesOptional,
                      lines: 4,
                      maxLength: 2000,
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 16),
              PrimaryButton(
                label: _sending && _photos.isNotEmpty && _sent < _photos.length
                    ? l10n.showroomSendingPhotos(_sent + 1, _photos.length)
                    : l10n.showroomSendOffer,
                icon: AppIcons.send,
                loading: _sending,
                onPressed: _send,
              ),
            ],
          ),
        ),
      );
    }
    return Scaffold(
      body: SafeArea(
        bottom: false,
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            ShowroomHeader(title: l10n.showroomSellYourCar),
            Expanded(child: body),
          ],
        ),
      ),
    );
  }
}

class _Field extends StatelessWidget {
  const _Field({
    required this.controller,
    required this.label,
    this.validator,
    this.helper,
    this.number = false,
    this.lines = 1,
    this.maxLength,
  });

  final TextEditingController controller;
  final String label;
  final String? helper;
  final FormFieldValidator<String>? validator;
  final bool number;
  final int lines;
  final int? maxLength;

  @override
  Widget build(BuildContext context) => Padding(
    padding: const EdgeInsets.only(bottom: 8),
    child: TextFormField(
      controller: controller,
      validator: validator,
      minLines: lines > 1 ? 2 : 1,
      maxLines: lines,
      maxLength: maxLength,
      keyboardType: number ? TextInputType.number : null,
      inputFormatters: number
          ? const [TypedNumberFormatter()]
          : <TextInputFormatter>[],
      textCapitalization: number
          ? TextCapitalization.none
          : TextCapitalization.sentences,
      decoration: InputDecoration(
        labelText: label,
        helperText: helper,
        helperMaxLines: 3,
        counterText: '',
      ),
    ),
  );
}

/// The photos chosen (each with a remove button) and a tile to add one;
/// while sending, those sent are ticked.
class _Photos extends StatelessWidget {
  const _Photos({
    required this.photos,
    required this.max,
    required this.onAdd,
    required this.onRemove,
    this.sent,
  });

  final List<ChatFile> photos;
  final int max;
  final int? sent;
  final VoidCallback? onAdd;
  final ValueChanged<int>? onRemove;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final l10n = context.l10n;
    final radius = BorderRadius.circular(context.shapes.r(12));
    final side = MediaQuery.textScalerOf(context).scale(96).clamp(96.0, 140.0);
    return Wrap(
      spacing: 10,
      runSpacing: 10,
      children: [
        for (final (i, photo) in photos.indexed)
          Semantics(
            label: l10n.photoOf(i + 1, photos.length),
            value: photo.name,
            child: Container(
              width: side,
              height: side,
              padding: const EdgeInsets.all(8),
              decoration: BoxDecoration(
                color: p.surfaceMuted,
                border: Border.all(color: p.border),
                borderRadius: radius,
              ),
              child: Stack(
                children: [
                  Align(
                    child: AppIcon(
                      sent != null && i < sent!
                          ? AppIcons.checkCircle
                          : AppIcons.image,
                      size: 30,
                      color: sent != null && i < sent! ? p.success : p.text,
                    ),
                  ),
                  Align(
                    alignment: AlignmentDirectional.bottomStart,
                    child: Text(
                      photo.name,
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                      style: TextStyle(fontSize: 11, color: p.textSecondary),
                    ),
                  ),
                  if (onRemove != null)
                    PositionedDirectional(
                      top: -6,
                      end: -6,
                      child: IconButton(
                        tooltip: l10n.showroomRemovePhoto,
                        onPressed: () => onRemove!(i),
                        icon: AppIcon(AppIcons.close, size: 18, color: p.text),
                      ),
                    ),
                ],
              ),
            ),
          ),
        if (photos.length < max)
          Semantics(
            button: true,
            label: l10n.showroomAddPhoto,
            excludeSemantics: true,
            child: InkWell(
              onTap: onAdd,
              borderRadius: radius,
              child: Container(
                width: side,
                height: side,
                decoration: BoxDecoration(
                  border: Border.all(color: p.border, width: 1.5),
                  borderRadius: radius,
                ),
                child: Column(
                  mainAxisAlignment: MainAxisAlignment.center,
                  children: [
                    AppIcon(ShowroomIcons.photo, size: 28, color: p.primary),
                    const SizedBox(height: 6),
                    Padding(
                      padding: const EdgeInsets.symmetric(horizontal: 6),
                      child: Text(
                        l10n.showroomAddPhoto,
                        textAlign: TextAlign.center,
                        maxLines: 2,
                        overflow: TextOverflow.ellipsis,
                        style: TextStyle(fontSize: 12, color: p.text),
                      ),
                    ),
                  ],
                ),
              ),
            ),
          ),
      ],
    );
  }
}
