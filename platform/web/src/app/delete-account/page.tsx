import type { Metadata } from "next";
import { DeleteAccountPage, deleteAccountMetadata } from "@/site/delete-account";

export async function generateMetadata(): Promise<Metadata> {
  return deleteAccountMetadata("en");
}

export default function Page() {
  return <DeleteAccountPage lang="en" />;
}
