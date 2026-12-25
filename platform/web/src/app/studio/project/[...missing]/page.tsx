import { notFound } from "next/navigation";

/** 297.2 Any other address under /studio/project: "This page isn't here" in the project's menu (../not-found.tsx), after signing in. */
export default function Page(): never {
  notFound();
}
