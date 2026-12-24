/* eslint-disable @next/next/no-img-element -- the agency's own picture, served by our assets route */
import type { ClientBrand } from "@/lib/agencies/brand";

/** 92.8 A white-labelled agency's logo where ours would be, or its name in its colour; `large` on the sign-in pages. */
export function AgencyMark({ brand, large = false }: { brand: Pick<ClientBrand, "name" | "logoUrl" | "colour">; large?: boolean }) {
  return brand.logoUrl ? (
    <img src={brand.logoUrl} alt={brand.name} className={large ? "h-8 w-auto max-w-[200px] object-contain" : "h-7 w-auto max-w-[160px] object-contain"} />
  ) : (
    <span className={large ? "text-[22px] font-extrabold tracking-[-0.4px]" : "text-[19px] font-extrabold tracking-[-0.3px]"} style={{ color: brand.colour }}>
      {brand.name}
    </span>
  );
}
