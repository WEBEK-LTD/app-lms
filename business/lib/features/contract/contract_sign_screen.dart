import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../core/api/api_exception.dart';
import '../../core/api/contract_models.dart';
import '../../core/providers.dart';
import '../../core/routing/paths.dart';
import '../../core/session.dart';
import '../../core/theme/theme.dart';
import '../../core/widgets/adaptive.dart';
import '../../core/widgets/digits.dart';
import '../../core/widgets/l10n.dart';
import '../../core/widgets/states.dart';
import '../studio/studio_widgets.dart';
import 'contract_data.dart';
import 'signature_pad.dart';

/// 315 Signing the contract, with the website's own steps: a code sent to the
/// contract's email, then the name, the role, "I have read and agree" and a
/// signature.
class ContractSignScreen extends ConsumerStatefulWidget {
  const ContractSignScreen({super.key});

  @override
  ConsumerState<ContractSignScreen> createState() => _ContractSignScreenState();
}

class _ContractSignScreenState extends ConsumerState<ContractSignScreen> {
  final _code = TextEditingController();
  final _name = TextEditingController();
  final _title = TextEditingController();
  final _drawing = SignatureDrawing();
  Size _size = Size.zero;
  bool _sent = false;
  bool _agree = false;
  bool _busy = false;
  String? _proof;
  Map<String, String> _errors = const {};

  @override
  void initState() {
    super.initState();
    _name.text = ref.read(meProvider)?.user.name ?? '';
  }

  @override
  void dispose() {
    _code.dispose();
    _name.dispose();
    _title.dispose();
    _drawing.dispose();
    super.dispose();
  }

  Future<void> _run(Future<void> Function() step) async {
    FocusScope.of(context).unfocus();
    setState(() {
      _busy = true;
      _errors = const {};
    });
    try {
      await step();
    } on ApiException catch (e) {
      if (!mounted) return;
      setState(() {
        _errors = e.fieldErrors;
        // The proof of the code is over: another code.
        if (_proof != null && e.fieldErrors.containsKey('code')) _proof = null;
      });
      if (e.fieldErrors.isEmpty) showError(context, e);
    } on Object catch (e) {
      if (mounted) showError(context, e);
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  Future<void> _sendCode() => _run(() async {
    await ref.read(apiProvider).sendContractCode();
    if (mounted) setState(() => _sent = true);
  });

  Future<void> _verify() => _run(() async {
    final proof = await ref
        .read(apiProvider)
        .checkContractCode(latinDigits(_code.text).trim());
    if (mounted) setState(() => _proof = proof);
  });

  Future<void> _sign(ContractToSign contract) async {
    final l10n = context.l10n;
    final errors = {
      if (_name.text.trim().length < 2) 'name': l10n.contractNameMissing,
      if (_title.text.trim().isEmpty) 'title': l10n.contractRoleMissing,
      if (!_agree) 'agree': l10n.contractAgreeMissing,
      if (_drawing.isEmpty) 'signature': l10n.contractSignatureMissing,
    };
    if (errors.isNotEmpty) return setState(() => _errors = errors);
    await _run(() async {
      final image = await _drawing.image(_size);
      final after = await ref
          .read(apiProvider)
          .signContract(
            ContractSignature(
              proof: _proof!,
              name: _name.text.trim(),
              title: _title.text.trim(),
              agree: _agree,
              image: image!,
              contentHash: contract.contentHash,
            ),
          );
      if (!mounted) return;
      showMessage(context, l10n.contractThanks);
      final router = GoRouter.of(context);
      await ref.read(contractProvider.notifier).signed(after);
      router.go(Paths.today);
    });
  }

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    final c = context.yb;
    final contract = ref.watch(contractProvider).value?.toSign;
    const gap = SizedBox(height: 14);
    final confirmed = _proof != null;
    return Scaffold(
      appBar: AppBar(title: Text(l10n.contractAgree)),
      body: contract == null
          ? const LoadingState()
          : SingleChildScrollView(
              padding: const EdgeInsets.fromLTRB(16, 4, 16, 32),
              child: ReadingWidth(
                child: AnimatedSwitcher(
                  duration: const Duration(milliseconds: 200),
                  child: Column(
                    key: ValueKey(confirmed),
                    crossAxisAlignment: CrossAxisAlignment.stretch,
                    children: [
                      if (!confirmed) ...[
                        Text(
                          l10n.contractCodeText(isolate(contract.email)),
                          style: const TextStyle(fontSize: 15, height: 1.5),
                        ),
                        gap,
                        if (_sent) ...[
                          TextField(
                            key: const ValueKey('contract-code'),
                            controller: _code,
                            keyboardType: TextInputType.number,
                            textDirection: TextDirection.ltr,
                            autofillHints: const [AutofillHints.oneTimeCode],
                            decoration: InputDecoration(
                              labelText: l10n.contractCode,
                              errorText: _errors['code'],
                              errorMaxLines: 3,
                            ),
                          ),
                          gap,
                          BigButton(
                            key: const ValueKey('contract-verify'),
                            label: l10n.contractConfirm,
                            busy: _busy,
                            onPressed: _verify,
                          ),
                          TextButton(
                            onPressed: _busy ? null : _sendCode,
                            child: Text(l10n.contractCodeAgain),
                          ),
                        ] else ...[
                          if (_errors['code'] != null) ...[
                            Text(
                              _errors['code']!,
                              style: TextStyle(color: c.danger, height: 1.4),
                            ),
                            gap,
                          ],
                          BigButton(
                            key: const ValueKey('contract-send-code'),
                            label: l10n.contractSendCode,
                            busy: _busy,
                            onPressed: _sendCode,
                          ),
                        ],
                      ] else ...[
                        TextField(
                          key: const ValueKey('contract-name'),
                          controller: _name,
                          textCapitalization: TextCapitalization.words,
                          decoration: InputDecoration(
                            labelText: l10n.contractName,
                            errorText: _errors['name'],
                          ),
                        ),
                        gap,
                        TextField(
                          key: const ValueKey('contract-role'),
                          controller: _title,
                          decoration: InputDecoration(
                            labelText: l10n.contractRole,
                            helperText: l10n.contractRoleHint,
                            errorText: _errors['title'],
                          ),
                        ),
                        gap,
                        SignaturePad(
                          key: const ValueKey('contract-pad'),
                          drawing: _drawing,
                          onSize: (size) => _size = size,
                          error: _errors['signature'],
                        ),
                        CheckboxListTile(
                          key: const ValueKey('contract-agree'),
                          contentPadding: EdgeInsets.zero,
                          controlAffinity: ListTileControlAffinity.leading,
                          value: _agree,
                          onChanged: (v) => setState(() => _agree = v ?? false),
                          title: Text(l10n.contractRead),
                          subtitle: _errors['agree'] == null
                              ? null
                              : Text(
                                  _errors['agree']!,
                                  style: TextStyle(color: c.danger),
                                ),
                        ),
                        gap,
                        BigButton(
                          key: const ValueKey('contract-send'),
                          label: l10n.contractAgree,
                          busy: _busy,
                          onPressed: () => _sign(contract),
                        ),
                      ],
                    ],
                  ),
                ),
              ),
            ),
    );
  }
}
