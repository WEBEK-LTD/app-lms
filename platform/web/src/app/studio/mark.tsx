"use client";

/* eslint-disable @next/next/no-img-element -- the agency's own picture, served by our assets route. */
import { Logo } from "@/components/brand";
import { useDashBrand } from "@/components/dashboard-i18n";

/**
 * The mark on the dark bar of every Studio screen: Yallapp's logo, then
 * "Studio". 92.14 A white-labelled agency's client sees the agency there:
 * its logo on white (logos are drawn for light pages), or its name.
 */
export function StudioMark() {
  const brand = useDashBrand();
  return (
    <>
      {brand?.logoUrl ? (
        <img src={brand.logoUrl} alt={brand.name} data-brand="agency" className="h-7 w-auto max-w-[130px] rounded-md bg-white object-contain px-1.5 py-0.5" />
      ) : brand ? (
        <span dir="auto" data-brand="agency" className="max-w-[170px] truncate text-[17px] font-extrabold tracking-[0.2px]">
          {brand.name}
        </span>
      ) : (
        <Logo height={24} reversed alt="Yallapp" />
      )}{" "}
      <span dir="ltr" className="text-[17px] font-extrabold tracking-[0.2px]">
        Studio
      </span>
    </>
  );
}
