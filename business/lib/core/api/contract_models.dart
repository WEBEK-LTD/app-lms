import 'json.dart';

/// 315 The account's contract with Yallapp (`GET /contract`): what waits for
/// the owner's signature, and what was signed.
class ContractState {
  const ContractState({this.toSign, this.signed = const []});

  factory ContractState.fromJson(Json json) {
    final waiting = optObject(json, 'to_sign');
    return ContractState(
      toSign: waiting == null ? null : ContractToSign.fromJson(waiting),
      signed: listOf(json, 'signed', SignedContract.fromJson),
    );
  }

  final ContractToSign? toSign;
  final List<SignedContract> signed;
}

enum ContractBlockKind { heading, point, paragraph }

class ContractToSign {
  const ContractToSign({
    required this.id,
    required this.number,
    required this.version,
    required this.language,
    required this.title,
    required this.yallapp,
    required this.client,
    required this.blocks,
    required this.contentHash,
    required this.email,
    required this.dueAt,
  });

  factory ContractToSign.fromJson(Json json) {
    final parties = optObject(json, 'parties') ?? const {};
    return ContractToSign(
      id: str(json, 'id'),
      number: str(json, 'number'),
      version: integer(json, 'version', 1),
      language: str(json, 'language', 'en'),
      title: str(json, 'title'),
      yallapp: str(parties, 'yallapp'),
      client: str(parties, 'client'),
      blocks: listOf(
        json,
        'blocks',
        (b) => (
          ContractBlockKind.values.asNameMap()[str(b, 'kind')] ??
              ContractBlockKind.paragraph,
          str(b, 'text'),
        ),
      ),
      contentHash: str(json, 'content_hash'),
      email: str(json, 'email'),
      dueAt: date(json, 'due_at'),
    );
  }

  final String id;
  final String number;
  final int version;

  /// The contract's own language, whatever the app's.
  final String language;
  final String title;
  final String yallapp;
  final String client;
  final List<(ContractBlockKind, String)> blocks;
  final String contentHash;

  /// Where the code goes, partly hidden.
  final String email;
  final DateTime dueAt;
}

class SignedContract {
  const SignedContract({
    required this.number,
    required this.version,
    required this.title,
    required this.signedAt,
    required this.signer,
    required this.pdfUrl,
  });

  factory SignedContract.fromJson(Json json) => SignedContract(
    number: str(json, 'number'),
    version: integer(json, 'version', 1),
    title: str(json, 'title'),
    signedAt: date(json, 'signed_at'),
    signer: str(json, 'signer'),
    pdfUrl: str(json, 'pdf_url'),
  );

  final String number;
  final int version;
  final String title;
  final DateTime signedAt;
  final String signer;

  /// Opens in the phone's browser, for 15 minutes.
  final String pdfUrl;
}

/// What the owner fills in to sign.
class ContractSignature {
  const ContractSignature({
    required this.proof,
    required this.name,
    required this.title,
    required this.agree,
    required this.image,
    required this.contentHash,
  });

  final String proof;
  final String name;
  final String title;
  final bool agree;

  /// A PNG data URL.
  final String image;
  final String contentHash;

  Json toJson() => {
    'proof': proof,
    'name': name,
    'title': title,
    'agree': agree,
    'image': image,
    'content_hash': contentHash,
  };
}
