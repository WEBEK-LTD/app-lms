import 'package:flutter/material.dart';

import '../../../core/l10n/l10n.dart';
import '../../../core/theme/palette.dart';
import '../../../core/widgets/common.dart';
import '../data/courier_hub_api.dart';

/// 104.8.4 A company's logo, else its initials on its colour.
class CompanyLogo extends StatelessWidget {
  const CompanyLogo({super.key, required this.company, this.size = 44});

  final CourierCompany company;
  final double size;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final radius = size * 0.27;
    final logo = company.logoUrl;
    if (logo != null && logo.isNotEmpty) {
      return AppNetworkImage(
        url: logo,
        width: size,
        height: size,
        radius: radius,
        fit: BoxFit.contain,
        semanticLabel: context.l10n.logoOf(company.name),
      );
    }
    final color = company.primaryColor == null
        ? p.primary
        : Color(company.primaryColor!);
    final dark = ThemeData.estimateBrightnessForColor(color) == Brightness.dark;
    return Semantics(
      label: context.l10n.logoOf(company.name),
      child: Container(
        width: size,
        height: size,
        decoration: BoxDecoration(
          color: color,
          borderRadius: BorderRadius.circular(radius),
        ),
        alignment: Alignment.center,
        child: ExcludeSemantics(
          child: Text(
            InitialsAvatar.initialsOf(company.name),
            style: TextStyle(
              color: dark ? Colors.white : const Color(0xFF0E0D24),
              fontSize: size * 0.36,
              fontWeight: FontWeight.w700,
            ),
          ),
        ),
      ),
    );
  }
}
