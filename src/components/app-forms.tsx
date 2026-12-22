"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useRef, useState, type FormEvent, type ReactNode } from "react";
import { Icon, type IconName } from "@/components/icons";
import {
  Avatar,
  btnDanger,
  btnGhost,
  btnPrimary,
  btnQuiet,
  btnSmall,
  Card,
  Chip,
} from "@/components/ui";
import { apiFetch, errorMessage } from "@/lib/api";
import { OUTPUT_MODE_LABEL, emailLooksValid, formatDate, initials } from "@/lib/format";
import type { Invitation, Member, OutputMode } from "@/lib/types";

/* ---------- Boîte de confirmation réutilisable ---------- */

export function ConfirmAction({
  label,
  title,
  description,
  confirmLabel,
  onConfirm,
  variant = "ghost",
  icon,
  ariaLabel,
  small = true,
  disabled = false,
}: {
  label: string;
  title: string;
  description: string;
  confirmLabel: string;
  onConfirm: () => void;
  variant?: "ghost" | "danger" | "quiet";
  icon?: IconName;
  ariaLabel?: string;
  small?: boolean;
  disabled?: boolean;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const descId = useId();
  const className =
    variant === "danger"
      ? btnDanger
      : variant === "quiet"
        ? `${btnQuiet} ${small ? btnSmall : ""}`
        : `${btnGhost} ${small ? btnSmall : ""}`;

  return (
    <>
      <button
        type="button"
        disabled={disabled}
        onClick={() => dialogRef.current?.showModal()}
        className={className}
        aria-label={ariaLabel}
      >
        {icon && <Icon name={icon} className="size-4" />}
        {label}
      </button>
      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        aria-describedby={descId}
        className="m-auto w-[min(92vw,26rem)] rounded-2xl border-0 bg-surface p-0 text-ink shadow-[0_24px_64px_rgba(27,36,48,.35)]"
      >
        <div className="px-5 py-4">
          <h2 id={titleId} className="mb-2 text-[1.1875rem] font-bold">
            {title}
          </h2>
          <p id={descId} className="mb-2 text-ink-2">
            {description}
          </p>
        </div>
        <div className="flex flex-wrap-reverse justify-end gap-2 px-5 pb-5">
          <button
            type="button"
            autoFocus
            onClick={() => dialogRef.current?.close()}
            className={`${btnGhost} min-h-12 flex-auto`}
          >
            Annuler
          </button>
          <button
            type="button"
            onClick={() => {
              dialogRef.current?.close();
              onConfirm();
            }}
            className={`${variant === "danger" ? btnDanger : btnPrimary} min-h-12 flex-auto`}
          >
            {confirmLabel}
          </button>
        </div>
      </dialog>
    </>
  );
}

function SavedNote({ children }: { children: ReactNode }) {
  return (
    <p role="status" className="flex items-center gap-1.5 text-sm font-semibold text-green-hover">
      <Icon name="check" className="size-4" />
      {children}
    </p>
  );
}

function ErrorNote({ children }: { children: ReactNode }) {
  return (
    <p role="alert" className="mt-2 text-sm font-semibold text-red">
      {children}
    </p>
  );
}

/* ---------- H2 : Nouvel espace ---------- */

export function NewSpaceForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [mode, setMode] = useState<OutputMode>("table");
  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");
  const [pending, setPending] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const clean = name.trim();
    if (clean.length < 2) {
      setError("Donnez un nom à l’espace (2 caractères minimum).");
      return;
    }
    setError("");
    setFormError("");
    setPending(true);
    try {
      const res = await apiFetch<{ space: { id: string } }>("/api/spaces", {
        method: "POST",
        body: { name: clean, description: description.trim(), outputMode: mode },
      });
      router.push(`/espaces/${res.space.id}`);
      router.refresh();
    } catch (err) {
      setFormError(errorMessage(err));
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-5" noValidate>
      {formError && (
        <p role="alert" className="rounded-xl border border-red/40 bg-red-soft px-3.5 py-3 text-sm font-semibold text-red">
          {formError}
        </p>
      )}
      <div>
        <label htmlFor="space-name" className="mb-1 block text-sm font-semibold text-ink">
          Nom de l’espace
        </label>
        <input
          id="space-name"
          name="name"
          type="text"
          required
          autoComplete="off"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Ex. Présences de la réunion du 2 février"
          aria-describedby={error ? "space-name-error" : undefined}
          className="min-h-12 w-full rounded-xl border border-line-strong bg-surface px-3 py-2"
        />
        {error && (
          <p id="space-name-error" role="alert" className="mt-1.5 text-sm font-semibold text-red">
            {error}
          </p>
        )}
      </div>

      <div>
        <label htmlFor="space-desc" className="mb-1 block text-sm font-semibold text-ink">
          Description <span className="font-normal text-ink-2">(facultatif)</span>
        </label>
        <textarea
          id="space-desc"
          name="description"
          rows={3}
          maxLength={300}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="À quoi sert ce carnet de travail ?"
          className="w-full rounded-xl border border-line-strong bg-surface px-3 py-2"
        />
      </div>

      <fieldset>
        <legend className="mb-2 text-sm font-semibold text-ink">Mode de sortie préféré</legend>
        <div className="grid gap-2 sm:grid-cols-2">
          {(["table", "pages"] as const).map((option) => (
            <label
              key={option}
              className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 ${
                mode === option
                  ? "border-green bg-green-soft"
                  : "border-line-strong bg-surface hover:bg-paper"
              }`}
            >
              <input
                type="radio"
                name="outputMode"
                value={option}
                checked={mode === option}
                onChange={() => setMode(option)}
                className="mt-1 size-4 accent-[#1B7F5A]"
              />
              <span>
                <span className="block font-semibold">{OUTPUT_MODE_LABEL[option]}</span>
                <span className="mt-0.5 block text-sm text-ink-2">
                  {option === "table"
                    ? "Une ligne par personne, des colonnes. Idéal pour les listes et les tableaux."
                    : "Un document mis en forme, une section par feuille. Idéal pour les comptes rendus."}
                </span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" disabled={pending} className={btnPrimary}>
          <Icon name="plus" className="size-5" />
          {pending ? "Création…" : "Créer l’espace"}
        </button>
        <Link href="/accueil" className={btnQuiet}>
          Annuler
        </Link>
      </div>
    </form>
  );
}

/* ---------- S2 : Membres ---------- */

export function MembersPanel({
  spaceId,
  role,
  initialMembers,
  initialInvitations,
}: {
  spaceId: string;
  role: "owner" | "contributor";
  initialMembers: Member[];
  initialInvitations: Invitation[];
}) {
  const router = useRouter();
  const [members, setMembers] = useState(initialMembers);
  const [invites, setInvites] = useState(initialInvitations);
  const [inviteError, setInviteError] = useState("");
  const [inviteOk, setInviteOk] = useState("");
  const [actionError, setActionError] = useState("");
  const [busy, setBusy] = useState(false);

  async function invite(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setInviteOk("");
    setInviteError("");
    const form = e.currentTarget;
    const email = String(new FormData(form).get("email") ?? "")
      .trim()
      .toLowerCase();
    if (!emailLooksValid(email)) {
      setInviteError("Entrez une adresse email valide.");
      return;
    }
    if (members.some((m) => m.email.toLowerCase() === email)) {
      setInviteError("Cette personne est déjà membre de l’espace.");
      return;
    }
    if (invites.some((i) => i.email.toLowerCase() === email)) {
      setInviteError("Une invitation est déjà en attente pour cet email.");
      return;
    }
    setBusy(true);
    try {
      const res = await apiFetch<{ invitation: Invitation }>(`/api/spaces/${spaceId}/invitations`, {
        method: "POST",
        body: { email },
      });
      setInvites((prev) => [res.invitation, ...prev]);
      setInviteOk(`Invitation envoyée à ${email}.`);
      form.reset();
      router.refresh();
    } catch (err) {
      setInviteError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  async function revokeInvitation(id: string) {
    setActionError("");
    try {
      await apiFetch(`/api/spaces/${spaceId}/invitations/${id}`, { method: "DELETE" });
      setInvites((prev) => prev.filter((i) => i.id !== id));
      router.refresh();
    } catch (err) {
      setActionError(errorMessage(err));
    }
  }

  async function removeMember(userId: string) {
    setActionError("");
    try {
      await apiFetch(`/api/spaces/${spaceId}/members/${userId}`, { method: "DELETE" });
      setMembers((prev) => prev.filter((m) => m.userId !== userId));
      router.refresh();
    } catch (err) {
      setActionError(errorMessage(err));
    }
  }

  async function leaveSpace() {
    setActionError("");
    try {
      await apiFetch(`/api/spaces/${spaceId}/leave`, { method: "POST" });
      router.push("/accueil");
      router.refresh();
    } catch (err) {
      setActionError(errorMessage(err));
    }
  }

  return (
    <div className="grid gap-5">
      {actionError && (
        <p role="alert" className="rounded-xl border border-red/40 bg-red-soft px-3.5 py-3 text-sm font-semibold text-red">
          {actionError}
        </p>
      )}

      {role === "owner" && (
        <Card>
          <h2 className="text-base font-bold">Inviter une personne</h2>
          <p className="mt-1 text-sm text-ink-2">
            Elle recevra une invitation pour rejoindre l’espace comme contributeur. Elle doit avoir un
            compte avec cet email.
          </p>
          <form onSubmit={invite} className="mt-4 flex flex-col gap-2 sm:flex-row" noValidate>
            <label htmlFor="invite-email" className="sr-only">
              Email de la personne à inviter
            </label>
            <input
              id="invite-email"
              name="email"
              type="email"
              autoComplete="off"
              placeholder="prenom.nom@exemple.cm"
              aria-describedby={inviteError ? "invite-error" : undefined}
              className="min-h-12 w-full flex-1 rounded-xl border border-line-strong bg-surface px-3 py-2"
            />
            <button type="submit" disabled={busy} className={btnPrimary}>
              <Icon name="mail" className="size-5" />
              {busy ? "Envoi…" : "Inviter"}
            </button>
          </form>
          {inviteError && <ErrorNote>{inviteError}</ErrorNote>}
          {inviteOk && (
            <div className="mt-2">
              <SavedNote>{inviteOk}</SavedNote>
            </div>
          )}
        </Card>
      )}

      <Card>
        <h2 className="text-base font-bold">Membres de l’espace</h2>
        <ul className="mt-3 grid list-none gap-1 p-0">
          {members.map((member) => (
            <li key={member.userId} className="flex flex-wrap items-center gap-3 rounded-xl px-1 py-2">
              <Avatar label={initials(member.name)} />
              <div className="min-w-0 flex-1">
                <p className="font-semibold">{member.name}</p>
                <p className="truncate text-sm text-ink-2">{member.email}</p>
              </div>
              <Chip tone={member.role === "owner" ? "green" : "neutral"}>
                {member.role === "owner" ? "Propriétaire" : "Contributeur"}
              </Chip>
              {role === "owner" && member.role !== "owner" && (
                <ConfirmAction
                  label="Retirer"
                  icon="trash"
                  title={`Retirer ${member.name} de l’espace ?`}
                  description="Cette personne n’aura plus accès aux feuilles de l’espace. Ses contributions déjà validées restent dans l’espace."
                  confirmLabel="Retirer le membre"
                  variant="danger"
                  onConfirm={() => removeMember(member.userId)}
                />
              )}
            </li>
          ))}
        </ul>
        {role === "contributor" && (
          <div className="mt-4 border-t border-line pt-4">
            <ConfirmAction
              label="Quitter l’espace"
              icon="logout"
              title="Quitter cet espace ?"
              description="Vous ne verrez plus les feuilles de cet espace et ne pourrez plus y contribuer. Le propriétaire devra vous réinviter pour revenir."
              confirmLabel="Quitter l’espace"
              variant="danger"
              small={false}
              onConfirm={leaveSpace}
            />
          </div>
        )}
      </Card>

      {role === "owner" && (
        <Card>
          <h2 className="text-base font-bold">Invitations en attente</h2>
          {invites.length === 0 ? (
            <p className="mt-2 text-sm text-ink-2">Aucune invitation en attente.</p>
          ) : (
            <ul className="mt-3 grid list-none gap-1 p-0">
              {invites.map((invite) => (
                <li
                  key={invite.id}
                  className="flex flex-wrap items-center gap-3 rounded-xl border border-line px-3 py-2.5"
                >
                  <Icon name="mail" className="size-5 shrink-0 text-ink-2" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold">{invite.email}</p>
                    <p className="text-sm text-ink-2">En attente depuis le {formatDate(invite.createdAt)}</p>
                  </div>
                  <Chip tone="amber" icon="clock">
                    En attente
                  </Chip>
                  <ConfirmAction
                    label="Révoquer"
                    title="Révoquer cette invitation ?"
                    description={`${invite.email} ne pourra plus rejoindre l’espace avec cette invitation.`}
                    confirmLabel="Révoquer l’invitation"
                    variant="quiet"
                    onConfirm={() => revokeInvitation(invite.id)}
                  />
                </li>
              ))}
            </ul>
          )}
          <p className="mt-3 text-sm text-ink-2">
            Les invitations expirent après 14 jours. Si la personne n’a pas encore de compte, elle
            verra l’invitation à la création de son compte avec cet email.
          </p>
        </Card>
      )}
    </div>
  );
}

/* ---------- S3 : Réglages de l'espace ---------- */

export function SpaceSettingsForm({
  space,
}: {
  space: { id: string; name: string; description: string; outputMode: OutputMode };
}) {
  const router = useRouter();
  const [name, setName] = useState(space.name);
  const [description, setDescription] = useState(space.description);
  const [mode, setMode] = useState<OutputMode>(space.outputMode);
  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");
  const [saved, setSaved] = useState(false);
  const [pending, setPending] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (name.trim().length < 2) {
      setError("Le nom de l’espace est obligatoire.");
      setSaved(false);
      return;
    }
    setError("");
    setFormError("");
    setPending(true);
    try {
      await apiFetch(`/api/spaces/${space.id}`, {
        method: "PATCH",
        body: { name: name.trim(), description: description.trim(), outputMode: mode },
      });
      setSaved(true);
      router.refresh();
    } catch (err) {
      setFormError(errorMessage(err));
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-5" noValidate>
      {formError && <ErrorNote>{formError}</ErrorNote>}
      <div>
        <label htmlFor="settings-name" className="mb-1 block text-sm font-semibold text-ink">
          Nom de l’espace
        </label>
        <input
          id="settings-name"
          type="text"
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            setSaved(false);
          }}
          className="min-h-12 w-full rounded-xl border border-line-strong bg-surface px-3 py-2"
        />
        {error && (
          <p role="alert" className="mt-1.5 text-sm font-semibold text-red">
            {error}
          </p>
        )}
      </div>
      <div>
        <label htmlFor="settings-desc" className="mb-1 block text-sm font-semibold text-ink">
          Description <span className="font-normal text-ink-2">(facultatif)</span>
        </label>
        <textarea
          id="settings-desc"
          rows={3}
          maxLength={300}
          value={description}
          onChange={(e) => {
            setDescription(e.target.value);
            setSaved(false);
          }}
          className="w-full rounded-xl border border-line-strong bg-surface px-3 py-2"
        />
      </div>
      <fieldset>
        <legend className="mb-2 text-sm font-semibold text-ink">Mode de sortie préféré</legend>
        <div className="grid gap-2 sm:grid-cols-2">
          {(["table", "pages"] as const).map((option) => (
            <label
              key={option}
              className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3.5 ${
                mode === option
                  ? "border-green bg-green-soft"
                  : "border-line-strong bg-surface hover:bg-paper"
              }`}
            >
              <input
                type="radio"
                name="settings-output"
                value={option}
                checked={mode === option}
                onChange={() => {
                  setMode(option);
                  setSaved(false);
                }}
                className="size-4 accent-[#1B7F5A]"
              />
              <span className="font-semibold">{OUTPUT_MODE_LABEL[option]}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" disabled={pending} className={btnPrimary}>
          {pending ? "Enregistrement…" : "Enregistrer"}
        </button>
        {saved && <SavedNote>Espace mis à jour.</SavedNote>}
      </div>
    </form>
  );
}

export function DeleteSpaceButton({ spaceId, spaceName }: { spaceId: string; spaceName: string }) {
  const router = useRouter();
  const [error, setError] = useState("");

  async function remove() {
    setError("");
    try {
      await apiFetch(`/api/spaces/${spaceId}`, { method: "DELETE" });
      router.push("/accueil");
      router.refresh();
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  return (
    <>
      <ConfirmAction
        label="Supprimer l’espace"
        icon="trash"
        title={`Supprimer « ${spaceName} » ?`}
        description="Toutes les feuilles, les photos restantes et les exports de cet espace seront supprimés définitivement. Les membres n’y auront plus accès."
        confirmLabel="Supprimer l’espace"
        variant="danger"
        small={false}
        onConfirm={remove}
      />
      {error && <ErrorNote>{error}</ErrorNote>}
    </>
  );
}

/* ---------- I1 : Mes invitations ---------- */

export function InvitationsList({ initial }: { initial: Invitation[] }) {
  const router = useRouter();
  const [pending, setPending] = useState(initial);
  const [handled, setHandled] = useState<{ invitation: Invitation; accepted: boolean }[]>([]);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState("");

  async function respond(invitation: Invitation, accepted: boolean) {
    setError("");
    setNotice("");
    setBusyId(invitation.id);
    try {
      await apiFetch(`/api/invitations/${invitation.id}/${accepted ? "accept" : "decline"}`, {
        method: "POST",
      });
      setPending((prev) => prev.filter((i) => i.id !== invitation.id));
      setHandled((prev) => [{ invitation, accepted }, ...prev]);
      setNotice(
        accepted
          ? `Invitation à « ${invitation.spaceName} » acceptée.`
          : `Invitation à « ${invitation.spaceName} » refusée.`,
      );
      router.refresh();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusyId("");
    }
  }

  return (
    <div className="grid gap-6">
      <div aria-live="polite">
        {notice && <SavedNote>{notice}</SavedNote>}
        {error && <ErrorNote>{error}</ErrorNote>}
      </div>

      {pending.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-line-strong bg-surface px-6 py-10 text-center">
          <h2 className="text-lg font-bold">Aucune invitation en attente</h2>
          <p className="mt-1 text-ink-2">
            Quand quelqu’un vous invitera dans un espace, l’invitation s’affichera ici.
          </p>
        </div>
      ) : (
        <ul className="grid list-none gap-3 p-0">
          {pending.map((invitation) => (
            <li key={invitation.id}>
              <Card className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <p className="font-bold">{invitation.spaceName}</p>
                  <p className="mt-1 text-sm text-ink-2">
                    Invitation de {invitation.invitedByName} · {formatDate(invitation.createdAt)}
                  </p>
                  <p className="mt-0.5 text-sm text-ink-2">
                    Envoyée à {invitation.email} (rôle contributeur)
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={busyId === invitation.id}
                    onClick={() => respond(invitation, true)}
                    className={btnPrimary}
                  >
                    <Icon name="check" className="size-5" />
                    Accepter
                  </button>
                  <button
                    type="button"
                    disabled={busyId === invitation.id}
                    onClick={() => respond(invitation, false)}
                    className={btnGhost}
                  >
                    Refuser
                  </button>
                </div>
              </Card>
            </li>
          ))}
        </ul>
      )}

      {handled.length > 0 && (
        <section aria-label="Invitations traitées">
          <h2 className="mb-3 text-base font-bold">Invitations traitées</h2>
          <ul className="grid list-none gap-2 p-0">
            {handled.map(({ invitation, accepted }) => (
              <li
                key={invitation.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line bg-surface px-4 py-3"
              >
                <div>
                  <p className="font-semibold">{invitation.spaceName}</p>
                  <p className="text-sm text-ink-2">Invitation de {invitation.invitedByName}</p>
                </div>
                <Chip tone={accepted ? "green" : "neutral"} icon={accepted ? "check" : undefined}>
                  {accepted ? "Acceptée" : "Refusée"}
                </Chip>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

/* ---------- P1 : Profil ---------- */

export function ProfileForm({
  initial,
}: {
  initial: { name: string; email: string; language: "fr" | "en"; outputMode: OutputMode };
}) {
  const router = useRouter();
  const [name, setName] = useState(initial.name);
  const [language, setLanguage] = useState(initial.language);
  const [outputMode, setOutputMode] = useState(initial.outputMode);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");
  const [pending, setPending] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (name.trim().length < 2) {
      setError("Indiquez votre nom.");
      setSaved(false);
      return;
    }
    setError("");
    setFormError("");
    setPending(true);
    try {
      await apiFetch("/api/me", {
        method: "PATCH",
        body: { name: name.trim(), language, defaultOutputMode: outputMode },
      });
      setSaved(true);
      router.refresh();
    } catch (err) {
      setFormError(errorMessage(err));
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-5" noValidate>
      {formError && <ErrorNote>{formError}</ErrorNote>}
      <div>
        <label htmlFor="profile-name" className="mb-1 block text-sm font-semibold text-ink">
          Nom
        </label>
        <input
          id="profile-name"
          type="text"
          autoComplete="name"
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            setSaved(false);
          }}
          className="min-h-12 w-full rounded-xl border border-line-strong bg-surface px-3 py-2"
        />
        {error && (
          <p role="alert" className="mt-1.5 text-sm font-semibold text-red">
            {error}
          </p>
        )}
      </div>
      <div>
        <label htmlFor="profile-email" className="mb-1 block text-sm font-semibold text-ink">
          Email
        </label>
        <input
          id="profile-email"
          type="email"
          value={initial.email}
          readOnly
          aria-describedby="profile-email-hint"
          className="min-h-12 w-full rounded-xl border border-line bg-paper px-3 py-2 text-ink-2"
        />
        <p id="profile-email-hint" className="mt-1 text-sm text-ink-2">
          L’email de connexion ne se change pas ici.
        </p>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="profile-language" className="mb-1 block text-sm font-semibold text-ink">
            Langue de l’interface
          </label>
          <select
            id="profile-language"
            value={language}
            onChange={(e) => {
              setLanguage(e.target.value as "fr" | "en");
              setSaved(false);
            }}
            className="min-h-12 w-full rounded-xl border border-line-strong bg-surface px-3 py-2"
          >
            <option value="fr">Français</option>
            <option value="en">English</option>
          </select>
        </div>
        <div>
          <label htmlFor="profile-mode" className="mb-1 block text-sm font-semibold text-ink">
            Mode de sortie par défaut
          </label>
          <select
            id="profile-mode"
            value={outputMode}
            onChange={(e) => {
              setOutputMode(e.target.value as OutputMode);
              setSaved(false);
            }}
            className="min-h-12 w-full rounded-xl border border-line-strong bg-surface px-3 py-2"
          >
            <option value="table">Tableau (Excel / CSV)</option>
            <option value="pages">Pages libres (Word / PDF)</option>
          </select>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" disabled={pending} className={btnPrimary}>
          {pending ? "Enregistrement…" : "Enregistrer"}
        </button>
        {saved && <SavedNote>Profil enregistré.</SavedNote>}
      </div>
    </form>
  );
}

export function LogoutButton() {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function logout() {
    setPending(true);
    try {
      await apiFetch("/api/auth/logout", { method: "POST" });
    } catch {
      /* la session est peut-être déjà fermée : on redirige quand même */
    }
    router.push("/bienvenue");
    router.refresh();
  }

  return (
    <button type="button" onClick={logout} disabled={pending} className={`${btnGhost} ${btnSmall}`}>
      <Icon name="logout" className="size-4" />
      {pending ? "Déconnexion…" : "Se déconnecter"}
    </button>
  );
}

/* ---------- P3 : Suppression du compte ---------- */

export function DeleteAccountForm({ email }: { email: string }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const descId = useId();
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");
  const [deleted, setDeleted] = useState(false);
  const [pending, setPending] = useState(false);

  if (deleted) {
    return (
      <Card className="text-center">
        <span className="mx-auto mb-3 inline-flex size-12 items-center justify-center rounded-full bg-green-soft text-green-hover">
          <Icon name="check" className="size-6" />
        </span>
        <h2 className="text-lg font-bold">Compte supprimé</h2>
        <p className="mx-auto mt-1 max-w-md text-ink-2">
          Votre compte et toutes les données associées ont été effacés.
        </p>
        <div className="mt-5">
          <Link href="/bienvenue" className={btnGhost}>
            Retour à l’accueil
          </Link>
        </div>
      </Card>
    );
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (confirm.trim().toLowerCase() !== email.toLowerCase()) {
      setError("Entrez l’adresse email de votre compte pour confirmer.");
      return;
    }
    setError("");
    dialogRef.current?.showModal();
  }

  async function removeAccount() {
    setFormError("");
    setPending(true);
    try {
      await apiFetch("/api/me", { method: "DELETE", body: { confirm: email } });
      setDeleted(true);
    } catch (err) {
      setFormError(errorMessage(err));
    } finally {
      setPending(false);
    }
  }

  return (
    <>
      <form onSubmit={onSubmit} className="grid gap-4" noValidate>
        {formError && (
          <p role="alert" className="rounded-xl border border-red/40 bg-red-soft px-3.5 py-3 text-sm font-semibold text-red">
            {formError}
          </p>
        )}
        <div>
          <label htmlFor="delete-email" className="mb-1 block text-sm font-semibold text-ink">
            Confirmez avec votre email
          </label>
          <input
            id="delete-email"
            type="email"
            autoComplete="username"
            spellCheck={false}
            placeholder={email}
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            aria-describedby={error ? "delete-error" : undefined}
            className="min-h-12 w-full rounded-xl border border-line-strong bg-surface px-3 py-2 sm:max-w-sm"
          />
          {error && (
            <p id="delete-error" role="alert" className="mt-1.5 text-sm font-semibold text-red">
              {error}
            </p>
          )}
        </div>
        <div>
          <button type="submit" disabled={pending} className={btnDanger}>
            <Icon name="trash" className="size-5" />
            Supprimer définitivement mon compte
          </button>
        </div>
      </form>

      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        aria-describedby={descId}
        className="m-auto w-[min(92vw,26rem)] rounded-2xl border-0 bg-surface p-0 text-ink shadow-[0_24px_64px_rgba(27,36,48,.35)]"
      >
        <div className="px-5 py-4">
          <h2 id={titleId} className="mb-2 text-[1.1875rem] font-bold">
            Supprimer votre compte ?
          </h2>
          <p id={descId} className="mb-2 text-ink-2">
            Cette action est définitive : vos espaces, vos feuilles et les photos restantes seront
            supprimés. Vous serez retiré des espaces des autres.
          </p>
        </div>
        <div className="flex flex-wrap-reverse justify-end gap-2 px-5 pb-5">
          <button
            type="button"
            autoFocus
            onClick={() => dialogRef.current?.close()}
            className={`${btnGhost} min-h-12 flex-auto`}
          >
            Annuler
          </button>
          <button
            type="button"
            disabled={pending}
            onClick={() => {
              dialogRef.current?.close();
              removeAccount();
            }}
            className={`${btnDanger} min-h-12 flex-auto`}
          >
            {pending ? "Suppression…" : "Supprimer mon compte"}
          </button>
        </div>
      </dialog>
    </>
  );
}

export function QuotaBar({ used, limit }: { used: number; limit: number }) {
  const percent = Math.min(100, Math.round((used / Math.max(1, limit)) * 100));
  return (
    <div
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={limit}
      aria-valuenow={used}
      aria-label={`${used} feuilles utilisées sur ${limit}`}
      className="h-2.5 w-full overflow-hidden rounded-full bg-line"
    >
      <div className="h-full rounded-full bg-green" style={{ width: `${percent}%` }} />
    </div>
  );
}
