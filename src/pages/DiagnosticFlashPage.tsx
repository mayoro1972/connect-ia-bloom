import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, CheckCircle2, Download, Lock, MessageCircle, RotateCcw, Sparkles, Timer } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PageTransition from "@/components/PageTransition";
import { trackAnalyticsEvent } from "@/lib/analytics";
import { auditContacts } from "@/lib/site-links";
import AuditContactBlock from "@/components/audit/AuditContactBlock";
import {
  computeFlashResult,
  computeRhResult,
  computeSocleResult,
  flashSocleQuestions,
  flashUseCaseStatusLabel,
  flashChallenges,
  flashDimensionLabels,
  flashQuestions,
  flashRhQuestions,
  flashSectors,
  flashSizes,
  type FlashChallenge,
  type FlashProfile,
} from "@/data/diagnosticFlash";
import { SUPABASE_PUBLISHABLE_KEY } from "@/integrations/supabase/client";
import { getFlashPartner } from "@/data/flashPartners";
import { countryFromParam, flashCountryName, localizeDeep, localizeFlashQuestions, type FlashCountry } from "@/data/diagnosticGuinee";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim() || "https://wlhznciwuofueffyoflo.supabase.co";
const supabaseKey =
  SUPABASE_PUBLISHABLE_KEY;

const MAX_CHALLENGES = 3;
// Parcours unique : les questions de maturité, puis les volets RH et socle technique (hors score).
const buildAllQuestions = (country: FlashCountry) => [
  ...localizeFlashQuestions(flashQuestions, country).map((q) => ({ id: q.id, text: q.text, options: q.options, section: flashDimensionLabels[q.dimension] })),
  ...localizeDeep(flashRhQuestions, country).map((q) => ({ id: q.id, text: q.text, options: q.options, section: "Volet RH — effectifs et recrutement" })),
  ...localizeDeep(flashSocleQuestions, country).map((q) => ({ id: q.id, text: q.text, options: q.options, section: "Socle technique — serveurs, caméras, téléphonie" })),
];
const RH_PARTNER_NAME = "EUGEKA Formations & Conseils";
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type Stage = "profile" | "questions" | "contact" | "result";
type Contact = {
  full_name: string;
  email: string;
  organization: string;
  job_title: string;
  phone: string;
  country: string;
  consent_contact: boolean;
};

const inputClass =
  "w-full rounded-xl border border-border bg-white px-4 py-3 text-sm text-card-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20";

const DiagnosticFlashPage = () => {
  // Lien partenaire (?partenaire=sati) : le partenaire diffuse, reçoit les résultats et assure la suite.
  const [searchParams] = useSearchParams();
  const partner = getFlashPartner(searchParams.get("partenaire"));
  // Version pays (?pays=gn) : mêmes questions et même calcul, avec le cadre légal et les villes du pays.
  const country = countryFromParam(searchParams.get("pays"));
  const allQuestions = useMemo(() => buildAllQuestions(country), [country]);
  const [stage, setStage] = useState<Stage>("profile");
  const [profile, setProfile] = useState<FlashProfile>({ sector: "", size: "", challenges: [] });
  const [active, setActive] = useState(0);
  const [selected, setSelected] = useState<Record<string, number>>({}); // id de question -> index d'option
  const [contact, setContact] = useState<Contact>({
    full_name: "",
    email: "",
    organization: "",
    job_title: "",
    phone: "",
    country: flashCountryName[country],
    consent_contact: true,
  });
  const [sending, setSending] = useState(false);
  const [emailStatus, setEmailStatus] = useState<"idle" | "sent" | "failed">("idle");
  const [contactError, setContactError] = useState("");
  // Accord explicite (case décochée par défaut) pour être présenté au partenaire RH si un besoin RH ressort.
  const [rhIntro, setRhIntro] = useState(false);

  useEffect(() => {
    trackAnalyticsEvent("diagnostic_flash_view");
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [stage]);

  const points = useMemo(() => {
    const out: Record<string, number> = {};
    for (const q of allQuestions) {
      const idx = selected[q.id];
      if (idx !== undefined) out[q.id] = q.options[idx].points;
    }
    return out;
  }, [selected]);

  const result = useMemo(() => localizeDeep(computeFlashResult(points, profile), country), [points, profile, country]);
  const rhResult = useMemo(() => localizeDeep(computeRhResult(points), country), [points, country]);
  const socleResult = useMemo(() => localizeDeep(computeSocleResult(points), country), [points, country]);
  // La mise en relation RH n'est proposée que sur le lien TransferAI et sur le lien EUGEKA, jamais sur celui d'un autre partenaire.
  const rhIntroOffered = rhResult.hasNeed && (!partner || partner.code === "eugeka");
  const isEugeka = partner?.code === "eugeka";

  const question = allQuestions[active];
  const progress = Math.round((Object.keys(selected).length / allQuestions.length) * 100);

  const toggleChallenge = (id: FlashChallenge) => {
    setProfile((p) => {
      if (p.challenges.includes(id)) return { ...p, challenges: p.challenges.filter((c) => c !== id) };
      if (p.challenges.length >= MAX_CHALLENGES) return p;
      return { ...p, challenges: [...p.challenges, id] };
    });
  };

  const profileReady = profile.sector && profile.size && profile.challenges.length > 0;

  const submitContact = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!contact.full_name.trim() || !contact.organization.trim() || !EMAIL_RE.test(contact.email.trim())) {
      setContactError("Merci d'indiquer votre nom, votre organisation et une adresse e-mail valide.");
      return;
    }
    setContactError("");
    setSending(true);
    trackAnalyticsEvent("diagnostic_flash_complete", { level: result.level, sector: profile.sector, partner: partner?.code ?? "" });

    try {
      const controller = new AbortController();
      const timer = window.setTimeout(() => controller.abort(), 12000);
      const res = await fetch(`${supabaseUrl}/functions/v1/diagnostic-flash`, {
        method: "POST",
        signal: controller.signal,
        headers: {
          "Content-Type": "application/json",
          ...(supabaseKey ? { apikey: supabaseKey, Authorization: `Bearer ${supabaseKey}` } : {}),
        },
        body: JSON.stringify({
          ...contact,
          partner: partner?.code ?? null,
          sector: profile.sector,
          company_size: profile.size,
          challenges: profile.challenges,
          answers: points,
          result: {
            percent: result.percent,
            level: result.level,
            levelLabel: result.levelLabel,
            weakest: result.weakest,
            weakestLabel: flashDimensionLabels[result.weakest],
            firstStep: result.firstStep,
            useCases: result.useCases.map((u) => ({ id: u.id, title: u.title, gain: u.gain, status: u.status ?? "production" })),
            dimensions: result.dimensions.map((d) => ({ label: d.label, percent: d.percent })),
          },
          socle: {
            needLabel: socleResult.needLabel,
            hasNeed: socleResult.hasNeed,
            answers: localizeDeep(flashSocleQuestions, country).map((q) => ({
              question: q.text,
              answer: selected[q.id] !== undefined ? q.options[selected[q.id]].label : "",
            })),
            recommendations: socleResult.recommendations,
          },
          rh: {
            needLabel: rhResult.needLabel,
            hasNeed: rhResult.hasNeed,
            answers: localizeDeep(flashRhQuestions, country).map((q) => ({
              question: q.text,
              answer: selected[q.id] !== undefined ? q.options[selected[q.id]].label : "",
            })),
            recommendations: rhResult.recommendations,
            // Sur le lien EUGEKA, le prospect s'adresse déjà à EUGEKA : l'accord de recontact vaut mise en relation.
            introConsent: rhIntroOffered && (isEugeka ? contact.consent_contact : rhIntro),
          },
        }),
      });
      window.clearTimeout(timer);
      const body = await res.json().catch(() => ({}));
      setEmailStatus(res.ok && body?.prospect_email === "sent" ? "sent" : "failed");
    } catch {
      setEmailStatus("failed");
    } finally {
      // Le résultat s'affiche quoi qu'il arrive : un incident d'envoi ne doit pas priver le prospect de son diagnostic.
      setSending(false);
      setStage("result");
    }
  };

  const restart = () => {
    setStage("profile");
    setActive(0);
    setSelected({});
    setRhIntro(false);
    setEmailStatus("idle");
  };

  const today = new Date().toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });

  return (
    <PageTransition>
      <div className="relative min-h-screen bg-background print:bg-white">
        <div className="print:hidden">
          <Navbar />
        </div>

        <main className="relative z-10">
          {stage !== "result" && (
            <section className="border-b border-border/50 bg-[linear-gradient(180deg,rgba(16,33,61,0.98),rgba(16,33,61,0.92))] px-4 pb-14 pt-28 text-white lg:px-8 md:pt-32">
              <div className="container mx-auto max-w-4xl">
                <p className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-orange-300">
                  <Sparkles size={14} /> Diagnostic IA Flash — gratuit
                </p>
                {partner && (
                  <p className="mt-4 text-sm font-semibold text-white/90">
                    Proposé par {partner.name}, en partenariat avec TransferAI Africa
                  </p>
                )}
                <h1 className="mt-5 font-heading text-3xl font-bold leading-tight md:text-5xl">
                  Où en est votre organisation avec l'intelligence artificielle ?
                </h1>
                <p className="mt-4 max-w-3xl text-base leading-7 text-white/80">
                  {allQuestions.length} questions, 7 minutes. Vous obtenez tout de suite votre niveau de maturité IA sur 5, trois cas
                  d'usage adaptés à votre secteur, la première étape à engager, et un repère sur vos besoins RH et sur votre socle technique.
                </p>
                <div className="mt-6 flex flex-wrap gap-4 text-sm text-white/75">
                  <span className="inline-flex items-center gap-2"><Timer size={16} className="text-orange-300" /> Résultat immédiat</span>
                  <span className="inline-flex items-center gap-2"><CheckCircle2 size={16} className="text-orange-300" /> Cas d'usage démontrables en direct</span>
                  <span className="inline-flex items-center gap-2"><Lock size={16} className="text-orange-300" /> Aucune donnée transmise à un outil d'IA</span>
                </div>
              </div>
            </section>
          )}

          <section className={`px-4 lg:px-8 ${stage === "result" ? "pb-12 pt-28 md:pt-32 print:pt-0" : "py-12"}`}>
            <div className="container mx-auto max-w-4xl">
              {stage === "profile" && (
                <div className="rounded-[26px] border border-border bg-card p-6 shadow-[0_24px_60px_-48px_rgba(16,33,61,0.28)] md:p-8">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">Étape 1 sur 3 — Votre organisation</p>
                  <div className="mt-6 grid gap-5 md:grid-cols-2">
                    <label className="block text-sm font-semibold text-card-foreground">
                      Secteur d'activité
                      <select
                        className={`${inputClass} mt-2`}
                        value={profile.sector}
                        onChange={(e) => setProfile((p) => ({ ...p, sector: e.target.value as FlashProfile["sector"] }))}
                      >
                        <option value="">Choisir…</option>
                        {flashSectors.map((s) => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </label>
                    <label className="block text-sm font-semibold text-card-foreground">
                      Taille de l'organisation
                      <select
                        className={`${inputClass} mt-2`}
                        value={profile.size}
                        onChange={(e) => setProfile((p) => ({ ...p, size: e.target.value as FlashProfile["size"] }))}
                      >
                        <option value="">Choisir…</option>
                        {flashSizes.map((s) => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </label>
                  </div>

                  <p className="mt-8 text-sm font-semibold text-card-foreground">
                    Vos principales difficultés <span className="font-normal text-muted-foreground">(jusqu'à {MAX_CHALLENGES})</span>
                  </p>
                  <div className="mt-3 grid gap-2 md:grid-cols-2">
                    {flashChallenges.map((c) => {
                      const on = profile.challenges.includes(c.id);
                      const disabled = !on && profile.challenges.length >= MAX_CHALLENGES;
                      return (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => toggleChallenge(c.id)}
                          disabled={disabled}
                          className={`flex items-center justify-between rounded-xl border px-4 py-3 text-left text-sm transition ${
                            on ? "border-primary bg-primary/10 font-semibold text-primary" : "border-border text-card-foreground hover:border-primary/40"
                          } disabled:cursor-not-allowed disabled:opacity-40`}
                        >
                          {c.label}
                          {on && <CheckCircle2 size={16} />}
                        </button>
                      );
                    })}
                  </div>

                  <div className="mt-8 flex justify-end">
                    <button
                      type="button"
                      disabled={!profileReady}
                      onClick={() => setStage("questions")}
                      className="inline-flex items-center gap-2 rounded-full bg-orange-gradient px-6 py-3 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      Commencer le diagnostic <ArrowRight size={16} />
                    </button>
                  </div>
                </div>
              )}

              {stage === "questions" && (
                <div className="rounded-[26px] border border-border bg-card p-6 shadow-[0_24px_60px_-48px_rgba(16,33,61,0.28)] md:p-8">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-semibold uppercase tracking-[0.18em] text-primary">
                      Étape 2 sur 3 — {question.section}
                    </span>
                    <span className="text-muted-foreground">Question {active + 1} / {allQuestions.length}</span>
                  </div>
                  <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-muted">
                    <div className="h-full rounded-full bg-orange-gradient transition-all" style={{ width: `${progress}%` }} />
                  </div>

                  <h2 className="mt-7 font-heading text-xl font-bold leading-snug text-card-foreground md:text-2xl">{question.text}</h2>
                  <div className="mt-5 flex flex-col gap-2">
                    {question.options.map((o, idx) => {
                      const on = selected[question.id] === idx;
                      return (
                        <button
                          key={o.label}
                          type="button"
                          onClick={() => {
                            setSelected((s) => ({ ...s, [question.id]: idx }));
                            window.setTimeout(() => {
                              if (active < allQuestions.length - 1) setActive((a) => a + 1);
                            }, 220);
                          }}
                          className={`flex items-center justify-between rounded-xl border px-4 py-3 text-left text-sm transition ${
                            on ? "border-primary bg-primary/10 font-semibold text-primary" : "border-border text-card-foreground hover:border-primary/40"
                          }`}
                        >
                          {o.label}
                          {on && <CheckCircle2 size={16} />}
                        </button>
                      );
                    })}
                  </div>

                  <div className="mt-7 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => (active === 0 ? setStage("profile") : setActive((a) => a - 1))}
                      className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition hover:text-card-foreground"
                    >
                      <ArrowLeft size={16} /> Précédent
                    </button>
                    {active === allQuestions.length - 1 ? (
                      <button
                        type="button"
                        disabled={Object.keys(selected).length < allQuestions.length}
                        onClick={() => setStage("contact")}
                        className="inline-flex items-center gap-2 rounded-full bg-orange-gradient px-6 py-3 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        Continuer <ArrowRight size={16} />
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={selected[question.id] === undefined}
                        onClick={() => setActive((a) => a + 1)}
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary transition disabled:cursor-not-allowed disabled:opacity-30"
                      >
                        Suivant <ArrowRight size={16} />
                      </button>
                    )}
                  </div>
                </div>
              )}

              {stage === "contact" && (
                <form
                  onSubmit={submitContact}
                  className="rounded-[26px] border border-border bg-card p-6 shadow-[0_24px_60px_-48px_rgba(16,33,61,0.28)] md:p-8"
                >
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">Étape 3 sur 3 — Recevoir votre résultat</p>
                  <h2 className="mt-3 font-heading text-2xl font-bold text-card-foreground">Votre diagnostic est prêt.</h2>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">
                    Il s'affiche dès la validation. Nous vous en envoyons aussi une copie par e-mail.
                  </p>
                  <div className="mt-6 grid gap-4 md:grid-cols-2">
                    {([
                      ["full_name", "Nom et prénom *", "text", "name"],
                      ["email", "E-mail professionnel *", "email", "email"],
                      ["organization", "Organisation *", "text", "organization"],
                      ["job_title", "Fonction", "text", "organization-title"],
                      ["phone", "Téléphone / WhatsApp", "tel", "tel"],
                      ["country", "Pays", "text", "country-name"],
                    ] as const).map(([key, label, type, autoComplete]) => (
                      <label key={key} className="block text-sm font-semibold text-card-foreground">
                        {label}
                        <input
                          type={type}
                          autoComplete={autoComplete}
                          className={`${inputClass} mt-2`}
                          value={contact[key]}
                          onChange={(e) => setContact((c) => ({ ...c, [key]: e.target.value }))}
                        />
                      </label>
                    ))}
                  </div>
                  <label className="mt-5 flex items-start gap-3 text-sm text-muted-foreground">
                    <input
                      type="checkbox"
                      className="mt-1"
                      checked={contact.consent_contact}
                      onChange={(e) => setContact((c) => ({ ...c, consent_contact: e.target.checked }))}
                    />
                    {/* Texte regroupé dans un seul élément : sans lui, le lien devenait une colonne flex à part. */}
                    <span>
                      J'accepte d'être recontacté par {partner ? `${partner.name}, avec l'appui de TransferAI Africa,` : "TransferAI"} au sujet de ce diagnostic. Mes données ne sont ni revendues
                      ni transmises à un tiers (<Link to="/confidentialite" className="underline">politique de confidentialité</Link>).
                    </span>
                  </label>
                  {rhIntroOffered && !isEugeka && (
                    <label className="mt-3 flex items-start gap-3 text-sm text-muted-foreground">
                      <input type="checkbox" className="mt-1" checked={rhIntro} onChange={(e) => setRhIntro(e.target.checked)} />
                      <span>
                        Vos réponses font ressortir un besoin RH. J'accepte que TransferAI me présente, lors de la restitution, à son
                        partenaire RH {RH_PARTNER_NAME} (recrutement, formation). Rien ne lui est transmis sans cet accord.
                      </span>
                    </label>
                  )}
                  {contactError && <p className="mt-4 text-sm font-semibold text-rose-600">{contactError}</p>}
                  <div className="mt-7 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => setStage("questions")}
                      className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition hover:text-card-foreground"
                    >
                      <ArrowLeft size={16} /> Revoir mes réponses
                    </button>
                    <button
                      type="submit"
                      disabled={sending}
                      className="inline-flex items-center gap-2 rounded-full bg-orange-gradient px-6 py-3 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-50"
                    >
                      {sending ? "Calcul en cours…" : "Voir mon diagnostic"} <ArrowRight size={16} />
                    </button>
                  </div>
                </form>
              )}

              {stage === "result" && (
                <article className="rounded-[26px] border border-border bg-card p-6 shadow-[0_24px_60px_-48px_rgba(16,33,61,0.28)] md:p-10 print:border-0 print:p-0 print:shadow-none">
                  <header className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-6">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">Diagnostic IA Flash — TransferAI Africa</p>
                      <h1 className="mt-2 font-heading text-2xl font-bold text-card-foreground md:text-3xl">{contact.organization}</h1>
                      <p className="mt-1 text-sm text-muted-foreground">
                        {[profile.sector, profile.size, contact.country].filter(Boolean).join(" · ")} — {today}
                      </p>
                    </div>
                    <div className="flex gap-2 print:hidden">
                      <button
                        type="button"
                        onClick={() => {
                          trackAnalyticsEvent("diagnostic_flash_pdf");
                          window.print();
                        }}
                        className="inline-flex items-center gap-2 rounded-full border border-border px-4 py-2 text-sm font-semibold text-card-foreground transition hover:border-primary/50"
                      >
                        <Download size={16} /> Télécharger en PDF
                      </button>
                    </div>
                  </header>

                  {emailStatus !== "idle" && (
                    <p className={`mt-5 rounded-xl px-4 py-3 text-sm print:hidden ${emailStatus === "sent" ? "bg-emerald-50 text-emerald-800" : "bg-amber-50 text-amber-800"}`}>
                      {emailStatus === "sent"
                        ? `Une copie vient d'être envoyée à ${contact.email}.`
                        : "Votre résultat est ci-dessous, mais la copie par e-mail n'a pas pu partir. Utilisez « Télécharger en PDF » pour le conserver."}
                    </p>
                  )}

                  <section className="mt-8 grid gap-8 md:grid-cols-[220px_1fr] md:items-center">
                    <div className="rounded-2xl bg-[rgba(16,33,61,0.96)] p-6 text-center text-white print:border print:border-slate-300 print:bg-white print:text-slate-900">
                      <p className="text-xs uppercase tracking-[0.18em] text-orange-300 print:text-slate-500">Maturité IA</p>
                      <p className="mt-2 font-heading text-6xl font-bold">{result.level}<span className="text-2xl text-white/60 print:text-slate-400">/5</span></p>
                      <p className="mt-1 text-lg font-semibold">{result.levelLabel}</p>
                      <p className="mt-1 text-xs text-white/60 print:text-slate-500">{result.percent} % du maximum</p>
                    </div>
                    <div>
                      <p className="text-base leading-7 text-card-foreground">{result.levelDescription}</p>
                      <div className="mt-5 space-y-3">
                        {result.dimensions.map((d) => (
                          <div key={d.id}>
                            <div className="flex justify-between text-xs text-muted-foreground">
                              <span className={d.id === result.weakest ? "font-semibold text-rose-600" : ""}>
                                {d.label}{d.id === result.weakest ? " — point prioritaire" : ""}
                              </span>
                              <span>{d.percent} %</span>
                            </div>
                            <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-muted print:border print:border-slate-300">
                              <div
                                className={`h-full rounded-full ${d.id === result.weakest ? "bg-rose-500" : "bg-primary"}`}
                                style={{ width: `${Math.max(d.percent, 3)}%`, printColorAdjust: "exact", WebkitPrintColorAdjust: "exact" }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </section>

                  <section className="mt-10 break-inside-avoid">
                    <h2 className="font-heading text-xl font-bold text-card-foreground">Vos 3 cas d'usage prioritaires</h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                      Choisis selon votre secteur et vos difficultés, parmi des solutions TransferAI déjà en production ou démontrables en direct.
                    </p>
                    <div className="mt-5 grid gap-4 md:grid-cols-3">
                      {result.useCases.map((u, i) => (
                        <div key={u.id} className="break-inside-avoid rounded-2xl border border-border p-5">
                          <div className="flex items-center justify-between gap-2">
                            <p className="font-heading text-sm font-bold text-primary">{i + 1}</p>
                            <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${u.status === "demonstrateur" ? "bg-sky-50 text-sky-700" : "bg-emerald-50 text-emerald-700"}`}>
                              {flashUseCaseStatusLabel(u)}
                            </span>
                          </div>
                          <h3 className="mt-1 font-heading text-base font-bold text-card-foreground">{u.title}</h3>
                          <p className="mt-2 text-sm leading-6 text-muted-foreground">{u.description}</p>
                          <p className="mt-3 text-sm font-semibold leading-6 text-card-foreground">{u.gain}</p>
                        </div>
                      ))}
                    </div>
                  </section>

                  <section className="mt-10 break-inside-avoid rounded-2xl border border-orange-200 bg-orange-50/60 p-6 print:bg-white">
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-orange-700">Première étape recommandée</p>
                    <h2 className="mt-2 font-heading text-xl font-bold text-card-foreground">{result.firstStep.title}</h2>
                    <p className="mt-2 text-sm leading-7 text-card-foreground/80">{result.firstStep.detail}</p>
                  </section>

                  <section className="mt-10 break-inside-avoid rounded-2xl border border-border p-6">
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">Volet RH — effectifs et recrutement</p>
                    <h2 className="mt-2 font-heading text-xl font-bold text-card-foreground">{rhResult.needLabel}</h2>
                    <ul className="mt-3 space-y-2 text-sm leading-6 text-card-foreground/80">
                      {rhResult.recommendations.map((r) => (
                        <li key={r} className="flex gap-2"><CheckCircle2 size={16} className="mt-1 shrink-0 text-primary" /> {r}</li>
                      ))}
                    </ul>
                    {rhIntroOffered && (isEugeka ? contact.consent_contact : rhIntro) && (
                      <p className="mt-4 rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-800 print:bg-white">
                        {isEugeka
                          ? `${RH_PARTNER_NAME} étudiera ce volet avec vous lors de l'entretien-conseil.`
                          : `Lors de la restitution, nous vous présenterons ${RH_PARTNER_NAME}, notre partenaire RH, comme vous l'avez accepté.`}
                      </p>
                    )}
                  </section>

                  <section className="mt-10 break-inside-avoid rounded-2xl border border-border p-6">
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">Socle technique — serveurs, caméras, téléphonie</p>
                    <h2 className="mt-2 font-heading text-xl font-bold text-card-foreground">{socleResult.needLabel}</h2>
                    <ul className="mt-3 space-y-2 text-sm leading-6 text-card-foreground/80">
                      {socleResult.recommendations.map((r) => (
                        <li key={r} className="flex gap-2"><CheckCircle2 size={16} className="mt-1 shrink-0 text-primary" /> {r}</li>
                      ))}
                    </ul>
                  </section>

                  {partner ? (
                  <section className="mt-10 break-inside-avoid rounded-2xl border border-border p-6">
                    <h2 className="font-heading text-xl font-bold text-card-foreground">La suite, avec {partner.shortName}</h2>
                    <p className="mt-2 text-sm leading-7 text-card-foreground/80">
                      Vous venez de réaliser l'étape 1 de votre audit IA gratuit.{" "}
                      {partner.followup ??
                        `${partner.name} reçoit votre diagnostic et vous recontacte pour les deux étapes suivantes : le questionnaire de préparation, puis un entretien-conseil de 30 minutes.`}
                    </p>
                    <div className="mt-6 flex flex-wrap gap-3 print:hidden">
                      <button
                        type="button"
                        onClick={restart}
                        className="inline-flex items-center gap-2 px-2 py-3 text-sm text-muted-foreground transition hover:text-card-foreground"
                      >
                        <RotateCcw size={14} /> Refaire le diagnostic
                      </button>
                    </div>
                  </section>
                  ) : (
                  <section className="mt-10 break-inside-avoid">
                    <h2 className="font-heading text-xl font-bold text-card-foreground">Aller plus loin</h2>
                    <div className="mt-4 grid gap-4 md:grid-cols-2">
                      <div className="rounded-2xl border border-border p-5">
                        <h3 className="font-heading font-bold text-card-foreground">Diagnostic Express</h3>
                        <p className="mt-2 text-sm leading-6 text-muted-foreground">
                          L'analyse d'une direction de votre organisation : 5 cas d'usage classés, actions rapides et plan sur 90 jours.
                        </p>
                      </div>
                      <div className="rounded-2xl border border-border p-5">
                        <h3 className="font-heading font-bold text-card-foreground">Diagnostic Pro</h3>
                        <p className="mt-2 text-sm leading-6 text-muted-foreground">
                          L'analyse complète, la feuille de route sur 12 mois, le chiffrage des solutions et une restitution avec un expert TransferAI.
                        </p>
                      </div>
                    </div>
                    <div className="mt-6 flex flex-wrap gap-3 print:hidden">
                      <a
                        href={auditContacts.whatsappHref}
                        target="_blank"
                        rel="noreferrer"
                        onClick={() => trackAnalyticsEvent("diagnostic_flash_whatsapp")}
                        className="inline-flex items-center gap-2 rounded-full bg-orange-gradient px-6 py-3 text-sm font-semibold text-white transition-opacity hover:opacity-90"
                      >
                        <MessageCircle size={16} /> En parler sur WhatsApp
                      </a>
                      <Link
                        to="/demande-audit-gratuit"
                        className="inline-flex items-center gap-2 rounded-full border border-border px-6 py-3 text-sm font-semibold text-card-foreground transition hover:border-primary/50"
                      >
                        Demander l'audit approfondi <ArrowRight size={16} />
                      </Link>
                      <button
                        type="button"
                        onClick={restart}
                        className="inline-flex items-center gap-2 px-2 py-3 text-sm text-muted-foreground transition hover:text-card-foreground"
                      >
                        <RotateCcw size={14} /> Refaire le diagnostic
                      </button>
                    </div>
                    <AuditContactBlock className="mt-8 border-t border-border pt-6" />
                    <p className="mt-4 hidden text-sm text-card-foreground print:block">www.transferai.ci</p>
                  </section>
                  )}

                  <p className="mt-10 border-t border-border pt-5 text-xs leading-5 text-muted-foreground">
                    Repère indicatif fondé sur vos réponses déclaratives, calculé par des règles fixes : aucune réponse n'est
                    transmise à un outil d'IA. Ce diagnostic ne remplace pas un audit.
                  </p>
                </article>
              )}
            </div>
          </section>
        </main>

        <div className="print:hidden">
          <Footer />
        </div>
      </div>
    </PageTransition>
  );
};

export default DiagnosticFlashPage;
