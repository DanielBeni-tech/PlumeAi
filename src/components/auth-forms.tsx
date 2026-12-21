"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent, type ReactNode } from "react";
import { Icon } from "@/components/icons";
import { btnGhost, btnPrimary, btnQuiet } from "@/components/ui";
import { emailLooksValid } from "@/lib/format";

const inputClass = "min-h-12 w-full rounded-xl border border-line-strong bg-surface px-3 py-2";
const labelClass = "mb-1 block text-sm font-semibold text-ink";
const linkClass = "font-semibold text-green-hover";

function FieldError({ id, children }: { id: string; children: ReactNode }) {
  return (
    <p id={id} role="alert" className="mt-1.5 text-sm font-semibold text-red">
      {children}
    </p>
  );
}

function PasswordField({
  id,
  label,
  value,
  onChange,
  autoComplete,
  hint,
  error,
  enterKeyHint,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  autoComplete: "new-password" | "current-password";
  hint?: string;
  error?: string;
  enterKeyHint?: "next" | "done";
}) {
  const [show, setShow] = useState(false);
  const describedBy = [error ? `${id}-error` : null, hint ? `${id}-hint` : null]
    .filter(Boolean)
    .join(" ");

  return (
    <div>
      <label htmlFor={id} className={labelClass}>
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          name={id}
          type={show ? "text" : "password"}
          autoComplete={autoComplete}
          required
          enterKeyHint={enterKeyHint}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy || undefined}
          className={`${inputClass} pr-24`}
        />
        <button
          type="button"
          onClick={() => setShow((v) => !v)}
          aria-pressed={show}
          aria-label={show ? "Masquer le mot de passe" : "Afficher le mot de passe"}
          className="absolute inset-y-1 right-1 inline-flex min-h-10 items-center rounded-lg px-3 text-sm font-semibold text-green-hover hover:bg-green-soft"
        >
          {show ? "Masquer" : "Afficher"}
        </button>
      </div>
      {error ? (
        <FieldError id={`${id}-error`}>{error}</FieldError>
      ) : hint ? (
        <p id={`${id}-hint`} className="mt-1 text-sm text-ink-2">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

function GoogleButton({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className={`${btnGhost} w-full`}>
      <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true">
        <path
          fill="#4285F4"
          d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.75h3.56c2.08-1.92 3.28-4.74 3.28-8.08Z"
        />
        <path
          fill="#34A853"
          d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.56-2.75c-.98.66-2.24 1.06-3.72 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23Z"
        />
        <path
          fill="#FBBC05"
          d="M5.84 14.12a6.6 6.6 0 0 1 0-4.24V7.04H2.18a11 11 0 0 0 0 9.92l3.66-2.84Z"
        />
        <path
          fill="#EA4335"
          d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15A10.5 10.5 0 0 0 12 1 11 11 0 0 0 2.18 7.04l3.66 2.84C6.71 7.31 9.14 5.38 12 5.38Z"
        />
      </svg>
      Continuer avec Google
    </button>
  );
}

function Divider() {
  return (
    <div className="flex items-center gap-3 text-sm text-ink-2">
      <span className="h-px flex-1 bg-line" aria-hidden="true" />
      ou
      <span className="h-px flex-1 bg-line" aria-hidden="true" />
    </div>
  );
}

/* ---------- A2 : Inscription ---------- */

export function SignUpForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<{ name?: string; email?: string; password?: string }>({});
  const [done, setDone] = useState<"email" | "google" | null>(null);

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    const next: { name?: string; email?: string; password?: string } = {};
    if (name.trim().length < 2) next.name = "Indiquez votre nom (2 caractères minimum).";
    const cleanEmail = email.trim().toLowerCase();
    if (!emailLooksValid(cleanEmail)) next.email = "Entrez une adresse email valide.";
    if (password.length < 8) next.password = "Le mot de passe doit contenir au moins 8 caractères.";
    setErrors(next);
    if (Object.keys(next).length === 0) setDone("email");
  }

  if (done) {
    return (
      <div className="text-center">
        <span className="mx-auto mb-3 inline-flex size-12 items-center justify-center rounded-full bg-green-soft text-green-hover">
          <Icon name="mail" className="size-6" />
        </span>
        <h2 className="text-lg font-bold">Vérifiez votre email</h2>
        <p className="mt-1 text-ink-2">
          {done === "email" ? (
            <>
              Nous avons envoyé un lien de confirmation à{" "}
              <span className="font-semibold break-all text-ink">{email.trim().toLowerCase()}</span>.
              Ouvrez ce lien pour activer votre compte (démonstration).
            </>
          ) : (
            <>
              La connexion avec Google est simulée dans cette démonstration. Vous pouvez ouvrir
              l’application.
            </>
          )}
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          <Link href="/accueil" className={btnPrimary}>
            Ouvrir l’application
          </Link>
          <button type="button" onClick={() => setDone(null)} className={btnGhost}>
            Revenir au formulaire
          </button>
        </div>
        <p className="mt-4 text-sm text-ink-2">
          Déjà confirmé ?{" "}
          <Link href="/connexion" className={linkClass}>
            Se connecter
          </Link>
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-4">
      <form onSubmit={onSubmit} className="grid gap-4" noValidate>
        <div>
          <label htmlFor="signup-name" className={labelClass}>
            Nom
          </label>
          <input
            id="signup-name"
            name="name"
            type="text"
            autoComplete="name"
            required
            enterKeyHint="next"
            value={name}
            onChange={(e) => setName(e.target.value)}
            aria-invalid={errors.name ? true : undefined}
            aria-describedby={errors.name ? "signup-name-error" : undefined}
            className={inputClass}
          />
          {errors.name && <FieldError id="signup-name-error">{errors.name}</FieldError>}
        </div>
        <div>
          <label htmlFor="signup-email" className={labelClass}>
            Email
          </label>
          <input
            id="signup-email"
            name="email"
            type="email"
            autoComplete="username"
            spellCheck={false}
            required
            enterKeyHint="next"
            placeholder="prenom.nom@exemple.cm"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            aria-invalid={errors.email ? true : undefined}
            aria-describedby={errors.email ? "signup-email-error" : undefined}
            className={inputClass}
          />
          {errors.email && <FieldError id="signup-email-error">{errors.email}</FieldError>}
        </div>
        <PasswordField
          id="signup-password"
          label="Mot de passe"
          value={password}
          onChange={setPassword}
          autoComplete="new-password"
          hint="8 caractères minimum."
          error={errors.password}
          enterKeyHint="done"
        />
        <button type="submit" className={`${btnPrimary} w-full`}>
          Créer mon compte
        </button>
      </form>

      <Divider />
      <GoogleButton onClick={() => setDone("google")} />

      <p className="text-center text-sm text-ink-2">
        Vous avez déjà un compte ?{" "}
        <Link href="/connexion" className={linkClass}>
          Se connecter
        </Link>
      </p>
    </div>
  );
}

/* ---------- A3 : Connexion ---------- */

export function SignInForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [pending, setPending] = useState(false);

  function go() {
    setPending(true);
    window.setTimeout(() => router.push("/accueil"), 500);
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    const next: { email?: string; password?: string } = {};
    if (!emailLooksValid(email.trim())) next.email = "Entrez une adresse email valide.";
    if (password.length < 1) next.password = "Entrez votre mot de passe.";
    setErrors(next);
    if (Object.keys(next).length === 0) go();
  }

  return (
    <div className="grid gap-4">
      <form onSubmit={onSubmit} className="grid gap-4" noValidate>
        <div>
          <label htmlFor="signin-email" className={labelClass}>
            Email
          </label>
          <input
            id="signin-email"
            name="email"
            type="email"
            autoComplete="username"
            spellCheck={false}
            required
            enterKeyHint="next"
            placeholder="prenom.nom@exemple.cm"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            aria-invalid={errors.email ? true : undefined}
            aria-describedby={errors.email ? "signin-email-error" : undefined}
            className={inputClass}
          />
          {errors.email && <FieldError id="signin-email-error">{errors.email}</FieldError>}
        </div>
        <div>
          <PasswordField
            id="signin-password"
            label="Mot de passe"
            value={password}
            onChange={setPassword}
            autoComplete="current-password"
            error={errors.password}
            enterKeyHint="done"
          />
          <p className="mt-2 text-right">
            <Link href="/mot-de-passe-oublie" className={`${linkClass} inline-flex min-h-11 items-center text-sm`}>
              Mot de passe oublié ?
            </Link>
          </p>
        </div>
        <button type="submit" disabled={pending} className={`${btnPrimary} w-full`}>
          {pending ? "Connexion…" : "Se connecter"}
        </button>
      </form>

      <Divider />
      <GoogleButton onClick={go} />

      <p className="rounded-xl border border-blue bg-blue-soft px-3.5 py-3 text-sm text-blue">
        Démonstration : un email valide et un mot de passe quelconque ouvrent l’application.
      </p>

      <p className="text-center text-sm text-ink-2">
        Pas encore de compte ?{" "}
        <Link href="/inscription" className={linkClass}>
          Créer un compte
        </Link>
      </p>
    </div>
  );
}

/* ---------- A4 : Mot de passe oublié ---------- */

export function ForgotPasswordForm() {
  const [step, setStep] = useState<"email" | "sent" | "reset" | "done">("email");
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [password, setPassword] = useState("");
  const [passwordError, setPasswordError] = useState("");

  function submitEmail(e: FormEvent) {
    e.preventDefault();
    const clean = email.trim().toLowerCase();
    if (!emailLooksValid(clean)) {
      setError("Entrez une adresse email valide.");
      return;
    }
    setError("");
    setEmail(clean);
    setStep("sent");
  }

  function submitPassword(e: FormEvent) {
    e.preventDefault();
    if (password.length < 8) {
      setPasswordError("Le mot de passe doit contenir au moins 8 caractères.");
      return;
    }
    setPasswordError("");
    setStep("done");
  }

  if (step === "sent") {
    return (
      <div className="text-center">
        <span className="mx-auto mb-3 inline-flex size-12 items-center justify-center rounded-full bg-green-soft text-green-hover">
          <Icon name="mail" className="size-6" />
        </span>
        <h2 className="text-lg font-bold">Vérifiez votre email</h2>
        <p className="mt-1 text-ink-2">
          Si un compte existe avec <span className="font-semibold break-all text-ink">{email}</span>,
          nous avons envoyé un lien pour choisir un nouveau mot de passe. Le lien expire dans 1
          heure.
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          <button type="button" onClick={() => setStep("reset")} className={btnPrimary}>
            Ouvrir le lien de réinitialisation (démonstration)
          </button>
          <button type="button" onClick={() => setStep("email")} className={btnGhost}>
            Utiliser une autre adresse
          </button>
        </div>
        <p className="mt-4 text-sm text-ink-2">
          <Link href="/connexion" className={linkClass}>
            Retour à la connexion
          </Link>
        </p>
      </div>
    );
  }

  if (step === "reset") {
    return (
      <div className="grid gap-4">
        <p className="text-ink-2">
          Choisissez un nouveau mot de passe pour <span className="font-semibold break-all text-ink">{email}</span>.
        </p>
        <form onSubmit={submitPassword} className="grid gap-4" noValidate>
          <PasswordField
            id="reset-password"
            label="Nouveau mot de passe"
            value={password}
            onChange={setPassword}
            autoComplete="new-password"
            hint="8 caractères minimum."
            error={passwordError}
            enterKeyHint="done"
          />
          <button type="submit" className={`${btnPrimary} w-full`}>
            Changer le mot de passe
          </button>
        </form>
        <p className="text-center text-sm text-ink-2">
          <Link href="/connexion" className={linkClass}>
            Retour à la connexion
          </Link>
        </p>
      </div>
    );
  }

  if (step === "done") {
    return (
      <div className="text-center">
        <span className="mx-auto mb-3 inline-flex size-12 items-center justify-center rounded-full bg-green-soft text-green-hover">
          <Icon name="check" className="size-6" />
        </span>
        <h2 className="text-lg font-bold">Mot de passe mis à jour (démonstration)</h2>
        <p className="mt-1 text-ink-2">
          Vous pouvez maintenant vous connecter avec votre nouveau mot de passe.
        </p>
        <div className="mt-5">
          <Link href="/connexion" className={btnPrimary}>
            Se connecter
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="grid gap-4">
      <p className="text-ink-2">
        Entrez l’email de votre compte. Nous vous enverrons un lien pour choisir un nouveau mot de
        passe.
      </p>
      <form onSubmit={submitEmail} className="grid gap-4" noValidate>
        <div>
          <label htmlFor="forgot-email" className={labelClass}>
            Email
          </label>
          <input
            id="forgot-email"
            name="email"
            type="email"
            autoComplete="username"
            spellCheck={false}
            required
            enterKeyHint="done"
            placeholder="prenom.nom@exemple.cm"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? "forgot-email-error" : undefined}
            className={inputClass}
          />
          {error && <FieldError id="forgot-email-error">{error}</FieldError>}
        </div>
        <button type="submit" className={`${btnPrimary} w-full`}>
          Envoyer le lien
        </button>
      </form>
      <p className="text-center text-sm text-ink-2">
        <Link href="/connexion" className={btnQuiet}>
          Retour à la connexion
        </Link>
      </p>
    </div>
  );
}
