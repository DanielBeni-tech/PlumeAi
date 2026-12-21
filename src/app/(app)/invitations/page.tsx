import type { Metadata } from "next";
import { InvitationsList } from "@/components/mock-forms";
import { PageHeader } from "@/components/ui";
import { mockReceivedInvitations } from "@/lib/mock";

export const metadata: Metadata = { title: "Mes invitations" };

export default function InvitationsPage() {
  return (
    <>
      <PageHeader
        title="Mes invitations"
        subtitle="Acceptez ou refusez les invitations reçues pour rejoindre un espace."
      />
      <div className="max-w-3xl">
        <InvitationsList initial={mockReceivedInvitations} />
      </div>
    </>
  );
}
