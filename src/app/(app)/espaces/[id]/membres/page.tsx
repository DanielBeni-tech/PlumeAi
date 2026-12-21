import type { Metadata } from "next";
import { MembersPanel } from "@/components/mock-forms";
import { SpaceTabs } from "@/components/space-tabs";
import { PageHeader } from "@/components/ui";
import {
  getMockSpace,
  mockMembersOfSpace,
  mockPendingInvitationsOfSpace,
} from "@/lib/mock";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  return { title: `Membres · ${getMockSpace(id).name}` };
}

export default async function MembersPage({ params }: Props) {
  const { id } = await params;
  const space = getMockSpace(id);
  const isOwner = space.role === "owner";

  return (
    <>
      <PageHeader
        title={space.name}
        subtitle="Invitez des personnes à contribuer ou consultez les membres de cet espace."
      />
      <SpaceTabs spaceId={id} active="membres" isOwner={isOwner} />
      <div className="max-w-3xl">
        <MembersPanel
          role={space.role}
          initialMembers={mockMembersOfSpace(id)}
          initialInvitations={isOwner ? mockPendingInvitationsOfSpace(id) : []}
        />
      </div>
    </>
  );
}
