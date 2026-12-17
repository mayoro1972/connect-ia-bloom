import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { CalendarCheck, CheckCircle2, ShieldCheck, ShieldHalf } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PageHeader from "@/components/PageHeader";
import PageTransition from "@/components/PageTransition";
import AnimatedLogoWatermarks from "@/components/AnimatedLogoWatermarks";
import { useLanguage } from "@/i18n/LanguageContext";
import { resolveActiveLanguage } from "@/i18n/resolveLanguage";
import { useToast } from "@/hooks/use-toast";
import { isSupabaseConfigured, supabase, supabaseUnavailableMessage } from "@/integrations/supabase/client";
import { sendProspectEmailNotifications } from "@/lib/prospect-emails";
import { trackAnalyticsEvent } from "@/lib/analytics";
import { countryFromParam, localizeDeep } from "@/data/diagnosticGuinee";

/**
 * Formulaire dédié du Bouclier Cyber IA :
 *  - /diagnostic-cyber-gratuit                 → demande de diagnostic cyber gratuit
 *  - /diagnostic-cyber-gratuit?type=formation  → inscription à la mini-formation « Cyber & IA » 2027
 * Les demandes passent par le même circuit que le formulaire de contact
 * (RPC submit_contact_request + e-mails de notification), avec un domaine dédié.
 */

type Mode = "diagnostic" | "formation";
const SOURCE_PAGE = "/diagnostic-cyber-gratuit";

const copy = {
  fr: {
    titles: { diagnostic: "Diagnostic cyber gratuit", formation: "Mini-formation gratuite « Cyber & IA »" },
    subtitles: {
      diagnostic:
        "Un entretien d'une heure avec la direction, puis les trois protections à mettre en place en priorité. Sans engagement.",
      formation:
        "Six sessions de 90 minutes, de janvier à juin 2027, en ligne, et un atelier en présentiel à Abidjan en mars. Attestation dès 4 sessions suivies.",
    },
    tabs: { diagnostic: "Diagnostic cyber gratuit", formation: "Mini-formation 2027" },
    badge: "Bouclier Cyber IA · TransferAI × Nettelecom",
    identity: "Vos coordonnées",
    name: "Nom et prénom",
    email: "E-mail professionnel",
    phone: "Téléphone / WhatsApp",
    company: "Entreprise ou organisation",
    role: "Fonction",
    city: "Ville",
    sector: "Secteur",
    sectors: ["Banque, microfinance, assurance", "Santé (clinique, laboratoire, pharmacie)", "Commerce, distribution", "Industrie, énergie, BTP", "Éducation, formation", "Administration, institution", "Services, conseil, ONG", "Autre"],
    choose: "Choisir…",
    org: "Votre organisation",
    seats: "Nombre de postes informatiques",
    seatsOptions: ["1 à 10", "11 à 50", "51 à 200", "Plus de 200", "Je ne sais pas"],
    protections: "Protections déjà en place",
    protectionsOptions: ["Antivirus sur les postes", "Pare-feu", "Sauvegardes régulières", "Double authentification", "Messagerie Microsoft 365 ou Google", "Je ne sais pas"],
    incident: "Incident de sécurité ces 12 derniers mois ?",
    incidentOptions: ["Oui", "Non", "Je ne sais pas"],
    concern: "Votre principale préoccupation",
    concernOptions: ["Rançongiciel (fichiers bloqués)", "Faux courriels, fraude au virement", "Fuite de données clients", "Conformité (ANSSI, ARTCI, ISO 27001)", "Usage de l'IA par les équipes", "Autre"],
    slot: "Créneau préféré pour l'entretien",
    slotOptions: ["Matin (9 h-12 h)", "Après-midi (14 h-17 h)", "Indifférent"],
    sessions: "Sessions qui vous intéressent",
    sessionsOptions: [
      "Janvier : les escrocs utilisent l'IA",
      "Février : le « zéro confiance » sans jargon",
      "Mars (présentiel, Abidjan) : antivirus, EDR, XDR, SOC",
      "Avril : rançongiciel, le plan d'une page",
      "Mai : utiliser l'IA sans fuite de données",
      "Juin : conformité ivoirienne et feuille de route",
    ],
    participants: "Nombre de participants de votre organisation",
    message: "Message (facultatif)",
    consent: "J'accepte que TransferAI Africa et Nettelecom utilisent ces informations pour me recontacter au sujet de cette demande.",
    submit: { diagnostic: "Demander mon diagnostic gratuit", formation: "M'inscrire à la mini-formation" },
    sending: "Envoi…",
    required: "Merci de remplir les champs obligatoires et d'accepter l'utilisation de vos données.",
    errorTitle: "Envoi impossible",
    errorDesc: "Votre demande n'a pas pu être envoyée. Réessayez, ou écrivez-nous sur WhatsApp au +225 07 16 57 39 90.",
    doneTitle: { diagnostic: "Demande reçue", formation: "Inscription reçue" },
    doneDesc: {
      diagnostic: "Merci. Notre équipe vous recontacte sous 48 heures ouvrées pour fixer l'entretien.",
      formation: "Merci. Vous recevrez le lien de chaque session par e-mail avant le début de la formation.",
    },
    back: "Retour au Bouclier Cyber IA",
    reassurance: [
      "Gratuit et sans engagement",
      "Vos réponses restent confidentielles",
      "Un interlocuteur à Abidjan",
    ],
  },
  en: {
    titles: { diagnostic: "Free cyber diagnosis", formation: "Free “Cyber & AI” mini-course" },
    subtitles: {
      diagnostic: "A one-hour interview with management, then the three protections to put in place first. No commitment.",
      formation: "Six 90-minute sessions from January to June 2027, online, plus an in-person workshop in Abidjan in March. Certificate after 4 sessions.",
    },
    tabs: { diagnostic: "Free cyber diagnosis", formation: "2027 mini-course" },
    badge: "AI Cyber Shield · TransferAI × Nettelecom",
    identity: "Your details",
    name: "Full name",
    email: "Business e-mail",
    phone: "Phone / WhatsApp",
    company: "Company or organisation",
    role: "Job title",
    city: "City",
    sector: "Sector",
    sectors: ["Banking, microfinance, insurance", "Healthcare", "Retail, distribution", "Industry, energy, construction", "Education, training", "Public sector", "Services, consulting, NGO", "Other"],
    choose: "Choose…",
    org: "Your organisation",
    seats: "Number of computers",
    seatsOptions: ["1 to 10", "11 to 50", "51 to 200", "More than 200", "I don't know"],
    protections: "Protections already in place",
    protectionsOptions: ["Antivirus on computers", "Firewall", "Regular backups", "Two-factor authentication", "Microsoft 365 or Google mail", "I don't know"],
    incident: "Security incident in the last 12 months?",
    incidentOptions: ["Yes", "No", "I don't know"],
    concern: "Your main concern",
    concernOptions: ["Ransomware", "Fake e-mails, payment fraud", "Customer data leak", "Compliance (ANSSI, ARTCI, ISO 27001)", "Staff use of AI", "Other"],
    slot: "Preferred time for the interview",
    slotOptions: ["Morning (9am-12pm)", "Afternoon (2pm-5pm)", "No preference"],
    sessions: "Sessions you are interested in",
    sessionsOptions: [
      "January: scammers use AI",
      "February: zero trust without jargon",
      "March (in person, Abidjan): antivirus, EDR, XDR, SOC",
      "April: ransomware, the one-page plan",
      "May: using AI without leaking data",
      "June: Ivorian compliance and roadmap",
    ],
    participants: "Number of participants from your organisation",
    message: "Message (optional)",
    consent: "I agree that TransferAI Africa and Nettelecom may use this information to contact me about this request.",
    submit: { diagnostic: "Request my free diagnosis", formation: "Register for the mini-course" },
    sending: "Sending…",
    required: "Please fill in the required fields and accept the use of your data.",
    errorTitle: "Could not send",
    errorDesc: "Your request could not be sent. Please try again, or message us on WhatsApp at +225 07 16 57 39 90.",
    doneTitle: { diagnostic: "Request received", formation: "Registration received" },
    doneDesc: {
      diagnostic: "Thank you. Our team will contact you within 2 working days to schedule the interview.",
      formation: "Thank you. You will receive the link to each session by e-mail before the course starts.",
    },
    back: "Back to AI Cyber Shield",
    reassurance: ["Free, no commitment", "Your answers stay confidential", "A contact in Abidjan"],
  },
} as const;

const emptyForm = {
  name: "", email: "", phone: "", company: "", role: "", city: "Abidjan", sector: "",
  seats: "", protections: [] as string[], incident: "", concern: "", slot: "",
  sessions: [] as string[], participants: "", message: "", consent: false, botField: "",
};

const inputCls =
  "w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40";

const DiagnosticCyberGratuitPage = () => {
  const { language } = useLanguage();
  const lang = resolveActiveLanguage(language) === "en" ? "en" : "fr";
  const { toast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  // Version pays (?pays=gn) : mêmes champs, avec la ville, les secteurs et le cadre légal guinéens.
  const country = countryFromParam(searchParams.get("pays"));
  const c = localizeDeep(copy[lang], country);
  const mode: Mode = searchParams.get("type") === "formation" ? "formation" : "diagnostic";
  const [form, setForm] = useState({ ...emptyForm, city: country === "gn" ? "Conakry" : emptyForm.city });
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    trackAnalyticsEvent("diagnostic_cyber_form_view", { mode });
    setDone(false);
  }, [mode]);

  const set = (key: keyof typeof emptyForm, value: unknown) => setForm((f) => ({ ...f, [key]: value }));
  const toggle = (key: "protections" | "sessions", value: string) =>
    setForm((f) => ({ ...f, [key]: f[key].includes(value) ? f[key].filter((v) => v !== value) : [...f[key], value] }));

  const domain = useMemo(
    () => (mode === "formation" ? "Mini-formation Cyber & IA 2027" : "Bouclier Cyber IA — diagnostic cyber gratuit"),
    [mode],
  );

  const buildMessage = () => {
    const lines: string[] = [];
    if (form.message.trim()) lines.push(form.message.trim(), "");
    if (mode === "diagnostic") {
      lines.push("--- Diagnostic cyber gratuit (Bouclier Cyber IA) ---");
      if (form.role) lines.push(`Fonction : ${form.role}`);
      if (form.seats) lines.push(`Nombre de postes : ${form.seats}`);
      lines.push(`Protections en place : ${form.protections.length ? form.protections.join(", ") : "non précisé"}`);
      if (form.incident) lines.push(`Incident ces 12 derniers mois : ${form.incident}`);
      if (form.concern) lines.push(`Préoccupation principale : ${form.concern}`);
      if (form.slot) lines.push(`Créneau préféré : ${form.slot}`);
    } else {
      lines.push("--- Inscription mini-formation « Cyber & IA » 2027 ---");
      if (form.role) lines.push(`Fonction : ${form.role}`);
      lines.push(`Sessions : ${form.sessions.length ? form.sessions.join(" ; ") : "toutes"}`);
      if (form.participants) lines.push(`Participants : ${form.participants}`);
    }
    return lines.join("\n");
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.phone.trim() || !form.company.trim() || !form.consent) {
      toast({ title: c.errorTitle, description: c.required, variant: "destructive" });
      return;
    }
    if (!isSupabaseConfigured) {
      toast({ title: c.errorTitle, description: supabaseUnavailableMessage, variant: "destructive" });
      return;
    }
    setSubmitting(true);
    const message = buildMessage();
    const participants = Number.parseInt(form.participants, 10);
    const { data: requestId, error } = await supabase.rpc("submit_contact_request", {
      full_name_input: form.name.trim(),
      email_input: form.email.trim(),
      phone_input: form.phone.trim(),
      company_input: form.company.trim(),
      sector_input: form.sector || null,
      city_input: form.city.trim() || null,
      participants_input: Number.isFinite(participants) && participants > 0 ? String(participants) : null,
      requested_formations_input: domain,
      message_input: message,
      source_page_input: SOURCE_PAGE,
      language_input: lang,
      request_intent_input: "demande-renseignement",
      requested_domain_input: domain,
      privacy_consent_input: form.consent,
      honeypot_input: form.botField.trim() || null,
      ai_maturity_input: null,
      use_cases_input: null,
      scoping_horizon_input: null,
      engagement_format_input: null,
      budget_range_input: null,
    });
    if (error) {
      setSubmitting(false);
      toast({ title: c.errorTitle, description: c.errorDesc, variant: "destructive" });
      return;
    }
    await sendProspectEmailNotifications({
      requestId: (requestId as string | null) ?? null,
      intent: "demande-renseignement",
      fullName: form.name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      company: form.company.trim(),
      role: form.role.trim() || null,
      city: form.city.trim() || null,
      domain,
      participants: Number.isFinite(participants) && participants > 0 ? participants : null,
      message,
      sourcePage: SOURCE_PAGE,
      language: lang,
    });
    setSubmitting(false);
    setDone(true);
    trackAnalyticsEvent("diagnostic_cyber_form_submit", { mode, sector: form.sector });
    setForm({ ...emptyForm });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const field = (label: string, required: boolean, children: React.ReactNode) => (
    <div className="block text-sm">
      <span className="mb-1 block font-medium text-foreground">{label}{required && <span className="text-orange-500"> *</span>}</span>
      {children}
    </div>
  );

  const selectEl = (k: "sector" | "seats" | "incident" | "concern" | "slot", options: readonly string[]) => (
    <select className={inputCls} value={form[k]} onChange={(e) => set(k, e.target.value)}>
      <option value="">{c.choose}</option>
      {options.map((o) => <option key={o} value={o}>{o}</option>)}
    </select>
  );

  const checks = (k: "protections" | "sessions", options: readonly string[]) => (
    <div className="grid gap-2 sm:grid-cols-2">
      {options.map((o) => (
        <label key={o} className="flex items-start gap-2 text-sm">
          <input type="checkbox" className="mt-1" checked={form[k].includes(o)} onChange={() => toggle(k, o)} />
          <span>{o}</span>
        </label>
      ))}
    </div>
  );

  return (
    <PageTransition>
      <div className="min-h-screen bg-background relative overflow-hidden">
        <AnimatedLogoWatermarks />
        <Navbar />
        <PageHeader title={c.titles[mode]} subtitle={c.subtitles[mode]} />

        <section className="py-12">
          <div className="container mx-auto px-4 lg:px-8 max-w-3xl">
            <div className="flex flex-wrap justify-center gap-3 mb-8">
              <span className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-1.5 text-xs font-semibold text-primary"><ShieldHalf size={14} /> {c.badge}</span>
            </div>

            <div className="mb-8 grid grid-cols-2 gap-2 rounded-xl border border-border bg-card p-1">
              {(["diagnostic", "formation"] as Mode[]).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setSearchParams(m === "formation" ? { type: "formation" } : {}, { replace: true })}
                  className={`rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${mode === m ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-primary/5"}`}
                >
                  {m === "diagnostic" ? <ShieldCheck size={14} className="inline mr-1" /> : <CalendarCheck size={14} className="inline mr-1" />}
                  {c.tabs[m]}
                </button>
              ))}
            </div>

            {done ? (
              <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/5 p-8 text-center">
                <CheckCircle2 className="mx-auto mb-3 text-emerald-500" size={40} />
                <h2 className="text-xl font-bold mb-2">{c.doneTitle[mode]}</h2>
                <p className="text-muted-foreground mb-6">{c.doneDesc[mode]}</p>
                <Link to="/bouclier-cyber-ia" className="text-primary font-semibold hover:underline">{c.back}</Link>
              </div>
            ) : (
              <form onSubmit={onSubmit} className="space-y-8 rounded-2xl border border-border bg-card p-6 md:p-8">
                <div className="space-y-4">
                  <h2 className="text-lg font-bold">{c.identity}</h2>
                  <div className="grid gap-4 sm:grid-cols-2">
                    {field(c.name, true, <input className={inputCls} value={form.name} onChange={(e) => set("name", e.target.value)} autoComplete="name" />)}
                    {field(c.email, true, <input type="email" className={inputCls} value={form.email} onChange={(e) => set("email", e.target.value)} autoComplete="email" />)}
                    {field(c.phone, true, <input className={inputCls} value={form.phone} onChange={(e) => set("phone", e.target.value)} autoComplete="tel" placeholder={country === "gn" ? "+224" : "+225"} />)}
                    {field(c.company, true, <input className={inputCls} value={form.company} onChange={(e) => set("company", e.target.value)} autoComplete="organization" />)}
                    {field(c.role, false, <input className={inputCls} value={form.role} onChange={(e) => set("role", e.target.value)} />)}
                    {field(c.city, false, <input className={inputCls} value={form.city} onChange={(e) => set("city", e.target.value)} />)}
                    {field(c.sector, false, selectEl("sector", c.sectors))}
                  </div>
                </div>

                {mode === "diagnostic" ? (
                  <div className="space-y-4">
                    <h2 className="text-lg font-bold">{c.org}</h2>
                    <div className="grid gap-4 sm:grid-cols-2">
                      {field(c.seats, false, selectEl("seats", c.seatsOptions))}
                      {field(c.incident, false, selectEl("incident", c.incidentOptions))}
                      {field(c.concern, false, selectEl("concern", c.concernOptions))}
                      {field(c.slot, false, selectEl("slot", c.slotOptions))}
                    </div>
                    {field(c.protections, false, checks("protections", c.protectionsOptions))}
                  </div>
                ) : (
                  <div className="space-y-4">
                    {field(c.sessions, false, checks("sessions", c.sessionsOptions))}
                    {field(c.participants, false, <input type="number" min={1} className={inputCls} value={form.participants} onChange={(e) => set("participants", e.target.value)} />)}
                  </div>
                )}

                {field(c.message, false, <textarea rows={3} className={inputCls} value={form.message} onChange={(e) => set("message", e.target.value)} />)}

                <input type="text" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" value={form.botField} onChange={(e) => set("botField", e.target.value)} />

                <label className="flex items-start gap-2 text-sm">
                  <input type="checkbox" className="mt-1" checked={form.consent} onChange={(e) => set("consent", e.target.checked)} />
                  <span>{c.consent} <span className="text-orange-500">*</span></span>
                </label>

                <button type="submit" disabled={submitting} className="w-full inline-flex justify-center items-center gap-2 bg-orange-gradient font-semibold text-sm px-6 py-3 rounded-lg hover:opacity-90 disabled:opacity-60" style={{ color: "hsl(0 0% 100%)" }}>
                  {submitting ? c.sending : c.submit[mode]}
                </button>

                <ul className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-xs text-muted-foreground">
                  {c.reassurance.map((r) => <li key={r} className="flex items-center gap-1"><CheckCircle2 size={12} className="text-emerald-500" /> {r}</li>)}
                </ul>
              </form>
            )}
          </div>
        </section>
        <Footer />
      </div>
    </PageTransition>
  );
};

export default DiagnosticCyberGratuitPage;
