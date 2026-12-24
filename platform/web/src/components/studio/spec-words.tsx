import type { CSSProperties } from "react";

const ARABIC = /[\u0621-\u064A]/;

/**
 * 295.10 A product's detail as the app writes it (`specLine` in
 * mobile/lib/core/format/bidi.dart): each value of a line joined by " · "
 * whole in its own direction, and one with Arabic words in it from the
 * right even where a Latin letter comes first ("65 W سلكي، 25 W لاسلكي").
 */
export function SpecWords({ text, style }: { text: string; style?: CSSProperties }) {
  const values = text.split(" · ");
  return (
    <span style={style}>
      {values.map((value, i) => (
        <span key={i}>
          {i ? " · " : null}
          <bdi dir={ARABIC.test(value) ? "rtl" : undefined}>{value}</bdi>
        </span>
      ))}
    </span>
  );
}
