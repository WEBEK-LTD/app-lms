import { notFound } from "next/navigation";

/** 297.2 Any other address under /dashboard: "This page isn't here" in the dashboard's menu (../not-found.tsx), after signing in. */
export default function Page(): never {
  notFound();
}
