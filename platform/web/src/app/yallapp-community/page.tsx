import type { Metadata } from "next";
import { CommunityPage, communityPageMetadata } from "@/site/community-page";

export async function generateMetadata(): Promise<Metadata> {
  return communityPageMetadata("en");
}

export default function Page() {
  return <CommunityPage lang="en" />;
}
