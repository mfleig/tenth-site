import { DeveloperDashboard } from "@/features/demo/DeveloperDashboard";
import { Workspace } from "@/features/demo/Workspace";
import { resolveLocale } from "@/lib/i18n/locale";
import { messages } from "@/lib/i18n/messages";
import type { Metadata } from "next";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  return { title: messages[resolveLocale((await params).locale)].developerMeta };
}

export default function DevelopersPage() {
  return <Workspace role="developers"><DeveloperDashboard /></Workspace>;
}