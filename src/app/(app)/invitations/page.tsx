import type { Metadata } from "next";
import { InvitationsList } from "@/components/app-forms";
import { PageHeader } from "@/components/ui";
import { requirePageUser } from "@/server/page-auth";
import { listMyInvitations } from "@/server/views";

export const metadata: Metadata = { title: "Mes invitations" };

export default async function InvitationsPage() {
  const user = await requirePageUser();
  const invitations = await listMyInvitations(user.id);
  return (
    <>
      <PageHeader
        title="Mes invitations"
        subtitle="Acceptez ou refusez les invitations reçues pour rejoindre un espace."
      />
      <div className="max-w-3xl">
        <InvitationsList initial={invitations} />
      </div>
    </>
  );
}
