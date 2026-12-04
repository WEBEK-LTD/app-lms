# Ready certificate designs

Each `*.json` file here is one read-only ready design in the v2 template format
(see `../class-schema.php` for the geometry and every key). "Use this design" makes
an editable copy; courses and exams can also point at a design directly as
`design-{slug}`.

| Slug | Name | Orientation | Look |
| --- | --- | --- | --- |
| classic | Classic | landscape | Ivory paper, double bronze frame, serif title |
| noir | Noir | landscape | Near-black, red accent, corner frame, white QR plate |
| modern | Modern | landscape | Deep green side band with logo and QR, bold sans |
| academy | Academy | landscape | Navy header, red rule, sky details |
| minimal | Minimal | landscape | White space, one typeface, hairlines |
| elegant | Elegant | landscape | Ornate gold frame, guilloche ground, gold seal |
| achievement | Achievement | landscape | Trophy medallion over a crimson ribbon |
| naskh | Arabic Naskh | landscape | Arabic first, right aligned, Naskh type, rosette |
| scholar | Scholar | portrait | Navy double frame, centred serif, seal |
| result | Exam Result | landscape | Score in a ring and grade, for exams |
| statement | Statement | portrait | Black top block, red accent, bold sans |
| participation | Participation | landscape | Dotted ground, sky accents, group icon |

## Keys besides the template

- `slug` (the file name), `name`, `description`, `tags`, `order` (gallery order).
- `asset` on `bg` or on an `image` element: a file name in `assets/`.
- `i18n` (optional): texts for another language, `{ "ar": { "<element id>": { props } } }`.
  The props replace the element's own (`text`, `role`, `font`, `size`, `spacing`, …).
  `"_mirror": true` also mirrors the layout for that language: `x` becomes
  `100 − x − w`, `rot` changes sign, and `left` / `right` alignment swap.
  English designs carry an `ar` version; the Arabic-first `naskh` carries `en`.
  Schema::clean() drops `i18n`, so a copy keeps the language it was made in.

## Rules the designs follow

- Every design has a logo, the title, the recipient's name, `{title}` (the course
  or exam), `{date}`, `{code}`, a QR code and a signature with name and role.
- Texts that hold names or titles use fonts with Arabic and Latin letters
  (`amiri`, `cairo`, `ibm-plex-sans-arabic`, `noto-naskh-arabic`) and `dir: auto`.
  `playfair` is used only for fixed English headings; their Arabic version
  switches to `amiri`. No letter spacing on texts that may be Arabic.
- Name boxes leave room for two lines (long four-part Arabic names).
- No gradients, shadows or glow; Western digits.

Icons (Material Symbols Rounded, from `../icons/icons.json`): `trophy`,
`groups`, `workspace_premium`.

## Pictures

`assets/khatam-rosette.svg` and `assets/khatam-rosette.png` (eight-point star
rosette, line work) are original artwork made for this module; see
`assets/LICENSE.txt` (CC0 1.0).
