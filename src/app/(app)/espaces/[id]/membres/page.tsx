import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MembersPanel } from "@/components/app-forms";
import { SpaceTabs } from "@/components/space-tabs";
import { PageHeader } from "@/components/ui";
import { requirePageUser } from "@/server/page-auth";
import { getSpaceDetail, listSpaceInvitations } from "@/server/views";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const user = await requirePageUser();
  const space = await getSpaceDetail(user.id, id);
  return { title: `Membres · ${space?.name ?? "Espace"}` };
}

export default async function MembersPage({ params }: Props) {
  const { id } = await params;
  const user = await requirePageUser();
  const space = await getSpaceDetail(user.id, id);
  if (!space) notFound();
  const isOwner = space.role === "owner";
  const invitations = isOwner ? ((await listSpaceInvitations(user.id, id)) ?? []) : [];

  return (
    <>
      <PageHeader
        title={space.name}
        subtitle="Invitez des personnes à contribuer ou consultez les membres de cet espace."
      />
      <SpaceTabs spaceId={id} active="membres" isOwner={isOwner} />
      <div className="max-w-3xl">
        <MembersPanel
          spaceId={id}
          role={space.role}
          initialMembers={space.members}
          initialInvitations={invitations.map((invite) => ({ ...invite, spaceId: id }))}
        />
      </div>
    </>
  );
}
