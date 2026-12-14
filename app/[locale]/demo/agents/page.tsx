import { AgentDashboard } from "@/features/demo/AgentDashboard";
import { Workspace } from "@/features/demo/Workspace";
import { resolveLocale } from "@/lib/i18n/locale";
import { messages } from "@/lib/i18n/messages";
import type { Metadata } from "next";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  return { title: messages[resolveLocale((await params).locale)].agentMeta };
}

export default function AgentsPage() {
  return <Workspace role="agents"><AgentDashboard /></Workspace>;
}
