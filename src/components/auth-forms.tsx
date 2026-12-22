"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent, type ReactNode } from "react";
import { Icon } from "@/components/icons";
import { btnGhost, btnPrimary, btnQuiet } from "@/components/ui";
import { apiFetch, errorMessage } from "@/lib/api";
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

function FormError({ children }: { children: ReactNode }) {
  return (
    <p role="alert" className="rounded-xl border border-red/40 bg-red-soft px-3.5 py-3 text-sm font-semibold text-red">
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

/* ---------- A2 : Inscription ---------- */

export function SignUpForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<{ name?: string; email?: string; password?: string }>({});
  const [formError, setFormError] = useState("");
  const [pending, setPending] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const next: { name?: string; email?: string; password?: string } = {};
    if (name.trim().length < 2) next.name = "Indiquez votre nom (2 caractères minimum).";
    const cleanEmail = email.trim().toLowerCase();
    if (!emailLooksValid(cleanEmail)) next.email = "Entrez une adresse email valide.";
    if (password.length < 8) next.password = "Le mot de passe doit contenir au moins 8 caractères.";
    else if (!/[A-Za-zÀ-ÿ]/.test(password) || !/[0-9]/.test(password)) {
      next.password = "Le mot de passe doit contenir au moins une lettre et un chiffre.";
    }
    setErrors(next);
    setFormError("");
    if (Object.keys(next).length > 0) return;
    setPending(true);
    try {
      await apiFetch("/api/auth/signup", {
        method: "POST",
        body: { name: name.trim(), email: cleanEmail, password },
      });
      router.push("/accueil");
      router.refresh();
    } catch (error) {
      setFormError(errorMessage(error));
      setPending(false);
    }
  }

  return (
    <div className="grid gap-4">
      <form onSubmit={onSubmit} className="grid gap-4" noValidate>
        {formError && <FormError>{formError}</FormError>}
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
          hint="8 caractères minimum, avec au moins une lettre et un chiffre."
          error={errors.password}
          enterKeyHint="done"
        />
        <button type="submit" disabled={pending} className={`${btnPrimary} w-full`}>
          {pending ? "Création…" : "Créer mon compte"}
        </button>
      </form>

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
  const [formError, setFormError] = useState("");
  const [pending, setPending] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const next: { email?: string; password?: string } = {};
    if (!emailLooksValid(email.trim())) next.email = "Entrez une adresse email valide.";
    if (password.length < 1) next.password = "Entrez votre mot de passe.";
    setErrors(next);
    setFormError("");
    if (Object.keys(next).length > 0) return;
    setPending(true);
    try {
      await apiFetch("/api/auth/login", {
        method: "POST",
        body: { email: email.trim().toLowerCase(), password },
      });
      router.push("/accueil");
      router.refresh();
    } catch (error) {
      setFormError(errorMessage(error));
      setPending(false);
    }
  }

  return (
    <div className="grid gap-4">
      <form onSubmit={onSubmit} className="grid gap-4" noValidate>
        {formError && <FormError>{formError}</FormError>}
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

export function ForgotPasswordForm({ initialToken = "" }: { initialToken?: string }) {
  const [step, setStep] = useState<"email" | "sent" | "reset" | "done">(initialToken ? "reset" : "email");
  const [email, setEmail] = useState("");
  const [token, setToken] = useState(initialToken);
  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");
  const [info, setInfo] = useState("");
  const [password, setPassword] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [pending, setPending] = useState(false);

  async function submitEmail(e: FormEvent) {
    e.preventDefault();
    const clean = email.trim().toLowerCase();
    if (!emailLooksValid(clean)) {
      setError("Entrez une adresse email valide.");
      return;
    }
    setError("");
    setFormError("");
    setPending(true);
    try {
      const res = await apiFetch<{ message: string; resetToken?: string }>("/api/auth/forgot-password", {
        method: "POST",
        body: { email: clean },
      });
      setEmail(clean);
      setInfo(res.message);
      if (res.resetToken) setToken(res.resetToken);
      else setToken("");
      setStep("sent");
    } catch (err) {
      setFormError(errorMessage(err));
    } finally {
      setPending(false);
    }
  }

  async function submitPassword(e: FormEvent) {
    e.preventDefault();
    if (password.length < 8) {
      setPasswordError("Le mot de passe doit contenir au moins 8 caractères.");
      return;
    }
    if (!/[A-Za-zÀ-ÿ]/.test(password) || !/[0-9]/.test(password)) {
      setPasswordError("Le mot de passe doit contenir au moins une lettre et un chiffre.");
      return;
    }
    setPasswordError("");
    setFormError("");
    setPending(true);
    try {
      await apiFetch("/api/auth/reset-password", { method: "POST", body: { token, password } });
      setStep("done");
    } catch (err) {
      setFormError(errorMessage(err));
    } finally {
      setPending(false);
    }
  }

  if (step === "sent") {
    return (
      <div className="text-center">
        <span className="mx-auto mb-3 inline-flex size-12 items-center justify-center rounded-full bg-green-soft text-green-hover">
          <Icon name="mail" className="size-6" />
        </span>
        <h2 className="text-lg font-bold">Vérifiez votre email</h2>
        <p className="mt-1 text-ink-2">
          {info || "Si un compte existe pour cet email, un lien de réinitialisation a été envoyé."} Le
          lien expire dans 1 heure.
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          {token && (
            <button type="button" onClick={() => setStep("reset")} className={btnPrimary}>
              Choisir un nouveau mot de passe
            </button>
          )}
          <button type="button" onClick={() => setStep("email")} className={btnGhost}>
            Utiliser une autre adresse
          </button>
        </div>
        {!token && (
          <p className="mt-4 text-sm text-ink-2">
            L’envoi d’emails n’est pas encore activé. Contactez l’administrateur si vous ne recevez
            rien.
          </p>
        )}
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
        {email && (
          <p className="text-ink-2">
            Choisissez un nouveau mot de passe pour{" "}
            <span className="font-semibold break-all text-ink">{email}</span>.
          </p>
        )}
        <form onSubmit={submitPassword} className="grid gap-4" noValidate>
          {formError && <FormError>{formError}</FormError>}
          <PasswordField
            id="reset-password"
            label="Nouveau mot de passe"
            value={password}
            onChange={setPassword}
            autoComplete="new-password"
            hint="8 caractères minimum, avec au moins une lettre et un chiffre."
            error={passwordError}
            enterKeyHint="done"
          />
          <button type="submit" disabled={pending} className={`${btnPrimary} w-full`}>
            {pending ? "Enregistrement…" : "Changer le mot de passe"}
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
        <h2 className="text-lg font-bold">Mot de passe mis à jour</h2>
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
        {formError && <FormError>{formError}</FormError>}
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
        <button type="submit" disabled={pending} className={`${btnPrimary} w-full`}>
          {pending ? "Envoi…" : "Envoyer le lien"}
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
