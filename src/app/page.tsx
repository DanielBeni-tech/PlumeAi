import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Icon, type IconName } from "@/components/icons";
import { btnGhost, btnPrimary } from "@/components/ui";

export const metadata: Metadata = {
  title: { absolute: "Plume AI — Vos feuilles, enfin en numérique" },
  description:
    "Photographiez ou importez une liste manuscrite ou imprimée. Plume AI la lit, vous corrigez les lignes douteuses, puis vous exportez en Excel, CSV, Word ou PDF.",
};

const navLinks = [
  { href: "#fonctionnement", label: "Comment ça marche" },
  { href: "#usages", label: "Usages" },
  { href: "#confidentialite", label: "Confidentialité" },
  { href: "#questions", label: "Questions" },
];

const steps: { icon: IconName; title: string; text: string }[] = [
  {
    icon: "camera",
    title: "Photographiez",
    text: "Prenez la feuille en photo ou importez une image : manuscrite, imprimée, scannée ou capture d’écran. Plume AI lit tout ce qu’elle peut discerner.",
  },
  {
    icon: "pencil",
    title: "Corrigez",
    text: "L’IA lit les noms dans l’ordre. Les lignes douteuses sont surlignées : corrigez-les d’un geste, la photo reste à côté.",
  },
  {
    icon: "download",
    title: "Exportez",
    text: "Validez : la photo est supprimée. Téléchargez en Excel, CSV, Word ou PDF, en un fichier ou un par feuille.",
  },
];

const features: { icon: IconName; title: string; text: string }[] = [
  {
    icon: "check",
    title: "Noms tels quels",
    text: "Accents, tirets, doubles consonnes : les noms camerounais sont conservés comme sur la feuille, sans reformatage.",
  },
  {
    icon: "users",
    title: "À plusieurs",
    text: "Invitez les membres de votre association par e-mail. Chacun ajoute ses feuilles, tout le monde peut exporter.",
  },
  {
    icon: "camera",
    title: "Pensé pour le téléphone",
    text: "Une main, une photo, une liste. Sur ordinateur, la même application passe en deux colonnes : photo à gauche, texte à droite.",
  },
  {
    icon: "download",
    title: "Des fichiers prêts à l’emploi",
    text: "Excel ou CSV pour les tableaux, Word ou PDF pour les pages libres. Un classeur pour tout l’espace, ou un fichier par feuille.",
  },
];

const faqs: { question: string; answer: string }[] = [
  {
    question: "Plume AI lit-elle aussi les feuilles imprimées et les écritures cursives ?",
    answer:
      "Oui. Plume AI lit les feuilles manuscrites (y compris cursives), imprimées, scannées ou copiées depuis un écran, même si la photo est un peu floue ou mal éclairée. Chaque ligne douteuse est signalée et vous gardez toujours la main avant de valider.",
  },
  {
    question: "Que devient la photo de ma feuille ?",
    answer:
      "Elle sert uniquement à la lecture. Dès que vous validez la feuille, la photo est supprimée automatiquement. Seul le texte corrigé reste dans votre espace, et vous pouvez supprimer une feuille, un espace ou votre compte à tout moment.",
  },
  {
    question: "Combien de feuilles puis-je traiter ?",
    answer:
      "Un quota de feuilles est offert chaque mois pour commencer, sans carte bancaire. Le compteur est visible dans votre profil. Si une feuille est illisible, elle ne consomme pas votre quota.",
  },
  {
    question: "Puis-je travailler avec mon équipe ?",
    answer:
      "Oui. Le propriétaire d’un espace invite des contributeurs par e-mail. Chaque membre ajoute ses propres feuilles, voit celles des autres et peut exporter ce qu’il veut.",
  },
];

const paperNames = [
  "NGUÉMÉ ANDRÉ",
  "MBARGA-ONANA PAUL",
  "FOTSO JEAN",
  "NANA CLAIRE",
  "ESSOMBA MARIE",
  "TABE MARTHE",
];

const cardRows = [
  { n: 1, name: "NGUÉMÉ ANDRÉ", doubt: false },
  { n: 2, name: "MBARGA-ONANA PAUL", doubt: true },
  { n: 3, name: "FOTSO JEAN", doubt: false },
  { n: 4, name: "NANA CLAIRE", doubt: false },
  { n: 5, name: "ESSOMBA MARIE", doubt: false },
];

const sectionLabel = "text-sm font-semibold uppercase tracking-[0.12em] text-green-hover";
const sectionTitle = "mt-2 font-display text-3xl leading-tight tracking-tight sm:text-4xl";

export default function LandingPage() {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-30 border-b border-line bg-paper/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-[max(1rem,env(safe-area-inset-left))]">
          <Link href="/" aria-label="Plume AI — Accueil" className="inline-flex min-h-12 shrink-0 items-center">
            <Image
              src="/brand/plume-logo-horizontal.svg"
              alt="Plume AI"
              width={150}
              height={42}
              unoptimized
              priority
              className="h-9 w-auto sm:h-10"
            />
          </Link>
          <nav aria-label="Navigation du site" className="hidden items-center gap-1 lg:flex">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="inline-flex min-h-12 items-center rounded-full px-3 text-[0.9375rem] font-semibold text-ink-2 no-underline transition-colors hover:bg-surface hover:text-ink"
              >
                {link.label}
              </a>
            ))}
          </nav>
          <div className="flex items-center gap-0.5 sm:gap-2">
            <Link
              href="/connexion"
              className="inline-flex min-h-12 items-center rounded-full px-2.5 text-[0.9375rem] font-semibold text-ink-2 no-underline transition-colors hover:text-ink sm:px-3"
            >
              Se connecter
            </Link>
            <Link href="/inscription" className={`${btnPrimary} min-h-11 px-4 text-[0.9375rem]`}>
              Essayer
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero */}
        <section className="mx-auto grid max-w-6xl items-center gap-12 px-[max(1rem,env(safe-area-inset-left))] py-12 md:py-20 lg:grid-cols-[1.05fr_1fr] lg:gap-10">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1.5 text-sm font-semibold text-ink-2">
              <span aria-hidden="true" className="size-2 rounded-full bg-green" />
              Le papier, pas la machine
            </p>
            <h1 className="mt-5 font-display text-[2.5rem] leading-[1.06] tracking-tight sm:text-5xl lg:text-[3.6rem]">
              Vos feuilles,{" "}
              <span className="box-decoration-clone bg-[linear-gradient(to_top,var(--green-soft)_36%,transparent_36%)] px-1">
                enfin en numérique
              </span>
              .
            </h1>
            <p className="mt-5 max-w-xl text-lg text-ink-2">
              Photographiez ou importez une liste de présents ou un tableau, manuscrit ou imprimé. Plume AI le lit,
              vous corrigez les quelques lignes douteuses, puis vous exportez en Excel, CSV, Word ou
              PDF. Sans tout ressaisir.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link href="/inscription" className={btnPrimary}>
                Essayer gratuitement
              </Link>
              <Link href="/accueil" className={btnGhost}>
                Voir la démonstration
                <Icon name="chevronRight" className="size-4" />
              </Link>
            </div>
            <ul className="mt-7 flex flex-wrap gap-x-5 gap-y-2 text-sm font-semibold text-ink-2">
              <li className="flex items-center gap-1.5">
                <Icon name="check" className="size-4 text-green-hover" />
                Lecture en moins de 30 secondes
              </li>
              <li className="flex items-center gap-1.5">
                <Icon name="lock" className="size-4 text-green-hover" />
                Photos supprimées après validation
              </li>
              <li className="flex items-center gap-1.5">
                <Icon name="check" className="size-4 text-green-hover" />
                Noms et accents conservés
              </li>
            </ul>
          </div>

          <div
            role="img"
            aria-label="Aperçu : une feuille photographiée, et la liste corrigée dans Plume AI avec une ligne à vérifier."
            className="relative mx-auto w-full max-w-[30rem]"
          >
            <div aria-hidden="true" className="relative flow-root pb-4">
              <div className="landing-paper absolute top-0 left-0 w-[54%] -rotate-3">
                <p className="text-center text-[0.72rem] font-bold underline decoration-1 underline-offset-2">
                  LISTE DE PRÉSENCE
                </p>
                <p className="mt-0.5 mb-2 text-center text-[0.56rem]">
                  Réunion de quartier — 12 janvier
                </p>
                <ol className="pr-1 pl-3 text-[0.56rem] sm:text-[0.62rem]">
                  {paperNames.map((name) => (
                    <li key={name} className="whitespace-nowrap">
                      {name}
                    </li>
                  ))}
                </ol>
              </div>

              <div className="relative mt-32 ml-auto w-[78%] rounded-2xl border border-line bg-surface shadow-card">
                <div className="flex items-start justify-between gap-2 border-b border-line px-4 pt-3.5 pb-3">
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-ink-2">
                      Réunion de quartier
                    </p>
                    <p className="mt-0.5 text-sm font-bold">Liste des présents</p>
                  </div>
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-amber-soft px-2 py-1 text-xs font-semibold text-amber-ink">
                    <Icon name="alert" className="size-3.5" />À corriger
                  </span>
                </div>
                <ul className="space-y-0.5 px-2 py-2.5">
                  {cardRows.map((row) => (
                    <li
                      key={row.n}
                      className={`flex items-center gap-2 rounded-lg px-2 py-1.5 text-[0.8125rem] ${
                        row.doubt ? "bg-amber-soft" : ""
                      }`}
                    >
                      <span className="w-4 shrink-0 text-right text-[0.6875rem] font-semibold text-ink-2">
                        {row.n}
                      </span>
                      <span className="min-w-0 flex-1 truncate font-semibold">{row.name}</span>
                      {row.doubt ? (
                        <span className="inline-flex shrink-0 items-center gap-1 text-[0.6875rem] font-semibold text-amber-ink">
                          <Icon name="alert" className="size-3.5" />À vérifier
                        </span>
                      ) : (
                        <Icon name="check" className="size-4 shrink-0 text-green-hover" />
                      )}
                    </li>
                  ))}
                </ul>
                <div className="flex items-center justify-between gap-2 border-t border-line px-4 py-3">
                  <span className="text-xs font-semibold text-amber-ink">
                    1 ligne à vérifier sur 8
                  </span>
                  <span className="inline-flex min-h-9 items-center rounded-full bg-green px-3.5 text-[0.8125rem] font-semibold text-white">
                    Valider
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Trois étapes */}
        <section id="fonctionnement" className="scroll-mt-20 border-t border-line bg-surface">
          <div className="mx-auto max-w-6xl px-[max(1rem,env(safe-area-inset-left))] py-14 md:py-20">
            <p className={sectionLabel}>Comment ça marche</p>
            <h2 className={`${sectionTitle} max-w-2xl`}>Trois gestes, et la liste est prête.</h2>
            <ol className="mt-9 grid gap-5 md:grid-cols-3 md:gap-6">
              {steps.map((step, index) => (
                <li
                  key={step.title}
                  className="rounded-2xl border border-line bg-paper p-6"
                >
                  <div className="flex items-center justify-between">
                    <span className="inline-flex size-11 items-center justify-center rounded-full bg-green-soft text-green-hover">
                      <Icon name={step.icon} className="size-5" />
                    </span>
                    <span className="font-display text-2xl text-line-strong" aria-hidden="true">
                      0{index + 1}
                    </span>
                  </div>
                  <h3 className="mt-4 text-lg font-bold">{step.title}</h3>
                  <p className="mt-1.5 text-ink-2">{step.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Usages */}
        <section id="usages" className="scroll-mt-20 border-t border-line">
          <div className="mx-auto max-w-6xl px-[max(1rem,env(safe-area-inset-left))] py-14 md:py-20">
            <p className={sectionLabel}>Pour qui</p>
            <h2 className={`${sectionTitle} max-w-2xl`}>
              Pensé pour les listes du terrain.
            </h2>
            <p className="mt-3 max-w-2xl text-lg text-ink-2">
              Réunions de quartier, églises, associations, écoles, clubs, petites entreprises : dès
              qu’une feuille circule et qu’il faut un fichier propre à la fin.
            </p>
            <div className="mt-9 grid gap-x-8 gap-y-6 sm:grid-cols-2">
              {features.map((feature) => (
                <div key={feature.title} className="flex gap-4 border-t border-line pt-5">
                  <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-surface text-green-hover ring-1 ring-line">
                    <Icon name={feature.icon} className="size-5" />
                  </span>
                  <div>
                    <h3 className="text-lg font-bold">{feature.title}</h3>
                    <p className="mt-1 text-ink-2">{feature.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Confidentialité */}
        <section id="confidentialite" className="scroll-mt-20 px-[max(1rem,env(safe-area-inset-left))] pb-4">
          <div className="mx-auto max-w-6xl rounded-3xl bg-ink px-6 py-12 text-paper sm:px-10 md:py-16">
            <div className="grid gap-8 md:grid-cols-[1.1fr_1fr] md:items-center md:gap-12">
              <div>
                <p className="text-sm font-semibold tracking-[0.12em] text-[#9BD9BE] uppercase">
                  Confidentialité
                </p>
                <h2 className="mt-2 font-display text-3xl leading-tight tracking-tight sm:text-4xl">
                  La photo s’en va. La liste reste.
                </h2>
                <p className="mt-4 max-w-xl text-paper/85">
                  Dès que vous validez une feuille, la photo est supprimée automatiquement. Vos
                  listes restent dans votre espace, et vous pouvez effacer une feuille, un espace ou
                  votre compte à tout moment.
                </p>
              </div>
              <ul className="grid gap-3">
                {[
                  "Photo supprimée dès la validation",
                  "Aucune réutilisation pour entraîner une IA",
                  "Accès limité aux membres de votre espace",
                  "Quota non décompté si la lecture échoue",
                ].map((item) => (
                  <li
                    key={item}
                    className="flex items-center gap-3 rounded-xl bg-paper/10 px-4 py-3 font-semibold"
                  >
                    <Icon name="lock" className="size-5 shrink-0 text-[#9BD9BE]" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* Questions */}
        <section id="questions" className="scroll-mt-20">
          <div className="mx-auto max-w-3xl px-[max(1rem,env(safe-area-inset-left))] py-14 md:py-20">
            <p className={sectionLabel}>Questions fréquentes</p>
            <h2 className={sectionTitle}>Ce qu’il faut savoir avant d’essayer.</h2>
            <div className="mt-7 divide-y divide-line border-y border-line">
              {faqs.map((faq) => (
                <details key={faq.question} className="group">
                  <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-4 text-lg font-bold [&::-webkit-details-marker]:hidden">
                    {faq.question}
                    <Icon
                      name="plus"
                      className="size-5 shrink-0 text-green-hover transition-transform group-open:rotate-45"
                    />
                  </summary>
                  <p className="pb-5 text-ink-2">{faq.answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* Dernier appel */}
        <section className="px-[max(1rem,env(safe-area-inset-left))] pb-16 md:pb-20">
          <div className="mx-auto max-w-6xl rounded-3xl bg-green-soft px-6 py-12 text-center sm:px-10 md:py-16">
            <h2 className="font-display text-3xl leading-tight tracking-tight sm:text-4xl">
              Une photo suffit pour commencer.
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-lg text-ink-2">
              Créez votre premier espace, ajoutez une feuille, et regardez la liste se remplir toute
              seule.
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Link href="/inscription" className={btnPrimary}>
                Créer mon compte
              </Link>
              <Link href="/accueil" className={btnGhost}>
                Voir la démonstration
                <Icon name="chevronRight" className="size-4" />
              </Link>
            </div>
            <p className="mt-4 text-sm font-semibold text-ink-2">
              Gratuit pour commencer · Quota de feuilles offert chaque mois
            </p>
          </div>
        </section>
      </main>

      <footer className="border-t border-line">
        <div className="mx-auto max-w-6xl px-[max(1rem,env(safe-area-inset-left))] pt-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <Link href="/" aria-label="Plume AI — Accueil" className="inline-flex min-h-12 items-center">
              <Image
                src="/brand/plume-logo-horizontal.svg"
                alt="Plume AI"
                width={136}
                height={38}
                unoptimized
                loading="lazy"
                className="h-8 w-auto"
              />
            </Link>
            <nav aria-label="Liens de pied de page" className="flex flex-wrap items-center gap-1">
              {[
                { href: "/connexion", label: "Se connecter" },
                { href: "/inscription", label: "Créer un compte" },
                { href: "/accueil", label: "Démonstration" },
              ].map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="inline-flex min-h-12 items-center rounded-full px-3 text-[0.9375rem] font-semibold text-ink-2 no-underline transition-colors hover:bg-surface hover:text-ink"
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          </div>
          <p
            aria-hidden="true"
            className="pointer-events-none mt-2 text-center font-display text-[clamp(5.5rem,23vw,16rem)] leading-[1.05] font-bold tracking-tight text-ink/10 select-none"
          >
            plume
          </p>
          <p className="border-t border-line py-5 text-center text-sm text-ink-2">
            © 2026 Plume AI · Le papier, pas la machine.
          </p>
        </div>
      </footer>
    </div>
  );
}
