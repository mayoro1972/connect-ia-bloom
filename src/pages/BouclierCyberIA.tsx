import { motion } from "framer-motion";
import {
  ArrowRight, BellRing, CalendarCheck, CheckCircle2, Lock, Radar, ShieldCheck, ShieldHalf, Bot, UserCheck,
} from "lucide-react";
import { Link } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PageHeader from "@/components/PageHeader";
import PageTransition from "@/components/PageTransition";
import AnimatedLogoWatermarks from "@/components/AnimatedLogoWatermarks";
import { useLanguage } from "@/i18n/LanguageContext";
import { resolveActiveLanguage } from "@/i18n/resolveLanguage";

const copy = {
  fr: {
    title: "Bouclier Cyber IA",
    subtitle:
      "La cybersécurité augmentée par l'IA, avec Nettelecom : vos postes, serveurs et réseau sont protégés, les alertes sont triées par l'IA et vous sont expliquées en français sur WhatsApp ou Telegram. Un technicien valide chaque action.",
    badge: "Nouveau service · TransferAI × Nettelecom",
    whyTitle: "Pourquoi maintenant ?",
    whyDesc: "Les escrocs se servent déjà de l'IA. Les PME et leurs fournisseurs sont en première ligne.",
    stats: [
      { value: "55 %", label: "de la cybercriminalité signalée en Afrique fait intervenir l'IA", source: "INTERPOL, rapport Afrique 2026" },
      { value: "× 2,5", label: "les pertes déclarées entre 2024 et 2025, de 192 à 484 millions de dollars", source: "INTERPOL, rapport Afrique 2026" },
      { value: "1er", label: "type d'attaque : escroqueries par mobile money, réseaux sociaux et faux courriels", source: "INTERPOL 2025-2026" },
      { value: "RGSSI", label: "le référentiel national de sécurité des systèmes d'information se renforce", source: "ANSSI Côte d'Ivoire, 2026" },
    ],
    layersTitle: "Trois couches de protection",
    layers: [
      { title: "1. Protéger", desc: "Les protections de base, installées et maintenues par Nettelecom.", items: ["Double authentification pour tous", "Sauvegardes testées (règle 3-2-1)", "Protection des postes et serveurs (EDR)", "Réseau segmenté, Wi-Fi invités séparé"] },
      { title: "2. Détecter et expliquer", desc: "Les alertes sont analysées par l'IA de TransferAI, puis envoyées à la bonne personne.", items: ["Tri automatique : bruit, suspect, critique", "Message WhatsApp / Telegram en français simple", "Trois actions concrètes proposées", "Rapport mensuel pour la direction"] },
      { title: "3. Encadrer l'usage de l'IA", desc: "Vos équipes utilisent déjà des outils d'IA : vos données ne doivent pas partir avec.", items: ["Inventaire des outils IA utilisés", "Charte IA d'entreprise", "Masquage des données avant envoi à une IA", "Contrôle des agents IA déployés"] },
    ],
    demoBadge: "Exemple réel d'alerte (essai du pilote)",
    demoTitle: "Ce que reçoit le responsable, en quelques secondes",
    demoDesc:
      "Avant d'être analysée par l'IA, l'alerte est pseudonymisée : noms de postes, adresses et utilisateurs sont remplacés par des étiquettes. Le message vous arrive ensuite avec les vrais noms, et à vous seul.",
    guarantees: [
      "L'IA recommande, un humain décide : aucun poste n'est coupé automatiquement",
      "Données sensibles masquées avant tout passage par l'IA",
      "Hébergement possible dans vos locaux ou en Côte d'Ivoire",
    ],
    msg: {
      head: "⚠️ Bouclier Cyber IA — SUSPECT",
      title: "Tentatives répétées de connexion à distance sur le serveur de fichiers",
      what: "Ce qui se passe : une adresse extérieure a essayé 14 fois de se connecter avec un nom d'utilisateur qui n'existe pas. Toutes les tentatives ont échoué.",
      why: "Pourquoi c'est important : c'est une attaque « par force brute », un robot essaie des identifiants jusqu'à en trouver un qui marche.",
      todo: ["Vérifier que l'accès à distance n'est pas ouvert sur Internet.", "Contrôler qu'aucune connexion n'a réussi.", "Bloquer l'adresse au pare-feu (validation par un responsable)."],
      foot: "Confiance de l'IA : haute",
    },
    plansTitle: "Trois formules",
    plansDesc: "Un abonnement mensuel adapté à la taille et à la sensibilité de votre organisation.",
    plans: [
      { name: "Essentiel", tag: "PME", desc: "Pour les PME de 5 à 50 postes.", items: ["Double authentification, sauvegardes, mises à jour", "Protection des postes", "Alertes expliquées en heures ouvrées", "Rapport mensuel de 2 pages", "Charte IA et sensibilisation"] },
      { name: "Pro", tag: "Le plus complet", desc: "Pour les PME et ETI de 20 à 200 postes, et les sous-traitants de grands comptes.", items: ["Détection et réponse étendues (EDR/XDR)", "Tri par l'IA, validation par un technicien", "Tableau de bord et revue trimestrielle", "Masquage des données avant usage de l'IA", "Réseau organisé selon le principe « zéro confiance »"], featured: true },
      { name: "Souverain", tag: "Données sensibles", desc: "Pour banques, assurances, cliniques, administrations et entreprises stratégiques.", items: ["Journaux et IA hébergés chez vous", "Aucune donnée ne sort du pays", "Engagements de délai contractuels", "Préparation des audits (ANSSI, ARTCI, ISO 27001)", "Politique IA complète"] },
    ],
    methodTitle: "Notre méthode en 6 étapes",
    methodDesc: "Inspirée de la norme internationale ISO/IEC 27001 et du modèle « zéro confiance ».",
    steps: [
      { t: "Diagnostic", d: "Questionnaire en ligne et entretien d'une heure avec la direction." },
      { t: "Audit", d: "Recherche de failles, écart avec ISO 27001, inventaire des usages de l'IA." },
      { t: "Architecture", d: "Les bonnes protections pour chaque pilier : identités, postes, réseau, données." },
      { t: "Installation", d: "Mise en place par les techniciens Nettelecom, sauvegardes testées." },
      { t: "Surveillance IA", d: "Alertes triées et expliquées, tickets suivis, astreinte." },
      { t: "Amélioration continue", d: "Rapport mensuel, revue trimestrielle, sensibilisation des équipes." },
    ],
    trainingTitle: "Mini-formation gratuite « Cyber & IA : protéger son entreprise en 2027 »",
    trainingDesc:
      "Six sessions de 90 minutes, de janvier à juin 2027, en ligne, et un atelier en présentiel à Abidjan en mars. Pour dirigeants, DAF, responsables informatiques et assistantes de direction. Attestation dès 4 sessions suivies.",
    sessions: [
      { m: "Janvier", t: "Les escrocs utilisent l'IA : et vous ?", d: "Faux courriels, voix clonées, arnaques au mobile money : savoir les repérer." },
      { m: "Février", t: "Le « zéro confiance » sans jargon", d: "Atelier : activer la double authentification sur vos comptes." },
      { m: "Mars · présentiel", t: "Antivirus, EDR, XDR, SOC : que choisir ?", d: "Démonstration en direct d'une attaque et de son alerte expliquée." },
      { m: "Avril", t: "Rançongiciel : le plan d'une page", d: "Exercice : « lundi 8 h, plus rien ne marche »." },
      { m: "Mai", t: "Utiliser l'IA sans faire fuiter ses données", d: "Masquage des données et charte IA d'entreprise." },
      { m: "Juin", t: "Conformité ivoirienne et feuille de route", d: "Lois de 2013, ARTCI, ANSSI, préparer un audit." },
    ],
    trainingCta: "Je m'inscris à la mini-formation",
    ctaTitle: "Où en est la sécurité de votre organisation ?",
    ctaDesc: "Diagnostic cyber gratuit : un entretien d'une heure et les trois protections à mettre en place d'abord.",
    ctaPrimary: "Demander le diagnostic cyber gratuit",
    ctaSecondary: "Diagnostic IA en ligne",
  },
  en: {
    title: "AI Cyber Shield",
    subtitle:
      "AI-augmented cybersecurity with Nettelecom: your devices, servers and network are protected, alerts are triaged by AI and explained in plain French on WhatsApp or Telegram. A technician approves every action.",
    badge: "New service · TransferAI × Nettelecom",
    whyTitle: "Why now?",
    whyDesc: "Scammers already use AI. SMEs and their suppliers are on the front line.",
    stats: [
      { value: "55%", label: "of reported cybercrime in Africa involves AI", source: "INTERPOL, Africa report 2026" },
      { value: "× 2.5", label: "reported losses between 2024 and 2025, from 192 to 484 million dollars", source: "INTERPOL, Africa report 2026" },
      { value: "#1", label: "attack type: scams via mobile money, social media and fake emails", source: "INTERPOL 2025-2026" },
      { value: "RGSSI", label: "the national information-security framework is being strengthened", source: "ANSSI Côte d'Ivoire, 2026" },
    ],
    layersTitle: "Three layers of protection",
    layers: [
      { title: "1. Protect", desc: "Core protections, installed and maintained by Nettelecom.", items: ["Multi-factor authentication for everyone", "Tested backups (3-2-1 rule)", "Endpoint and server protection (EDR)", "Segmented network, separate guest Wi-Fi"] },
      { title: "2. Detect and explain", desc: "Alerts are analysed by TransferAI's AI, then sent to the right person.", items: ["Automatic triage: noise, suspicious, critical", "Plain-language WhatsApp / Telegram message", "Three concrete actions proposed", "Monthly report for management"] },
      { title: "3. Govern AI use", desc: "Your teams already use AI tools: your data must not leave with them.", items: ["Inventory of AI tools in use", "Company AI charter", "Data masking before any AI call", "Control of deployed AI agents"] },
    ],
    demoBadge: "Real alert example (pilot test)",
    demoTitle: "What the person in charge receives, within seconds",
    demoDesc:
      "Before the AI sees it, the alert is pseudonymised: device names, addresses and users are replaced by labels. The message then reaches you with the real names, and only you.",
    guarantees: [
      "AI recommends, a human decides: no device is cut off automatically",
      "Sensitive data masked before any AI processing",
      "Hosting possible on your premises or in Côte d'Ivoire",
    ],
    msg: {
      head: "⚠️ AI Cyber Shield — SUSPICIOUS",
      title: "Repeated remote login attempts on the file server",
      what: "What is happening: an outside address tried 14 times to log in with a user name that does not exist. All attempts failed.",
      why: "Why it matters: this is a brute-force attack, a robot trying credentials until one works.",
      todo: ["Check that remote access is not open to the Internet.", "Confirm that no login succeeded.", "Block the address at the firewall (approved by a manager)."],
      foot: "AI confidence: high",
    },
    plansTitle: "Three plans",
    plansDesc: "A monthly subscription matched to the size and sensitivity of your organisation.",
    plans: [
      { name: "Essential", tag: "SME", desc: "For SMEs with 5 to 50 devices.", items: ["MFA, backups, updates", "Endpoint protection", "Explained alerts during business hours", "2-page monthly report", "AI charter and awareness"] },
      { name: "Pro", tag: "Most complete", desc: "For SMEs and mid-size firms with 20 to 200 devices, and suppliers to large accounts.", items: ["Extended detection and response (EDR/XDR)", "AI triage, technician approval", "Dashboard and quarterly review", "Data masking before AI use", "Zero-trust network organisation"], featured: true },
      { name: "Sovereign", tag: "Sensitive data", desc: "For banks, insurers, clinics, public bodies and strategic companies.", items: ["Logs and AI hosted on your premises", "No data leaves the country", "Contractual response times", "Audit readiness (ANSSI, ARTCI, ISO 27001)", "Full AI policy"] },
    ],
    methodTitle: "Our 6-step method",
    methodDesc: "Based on the ISO/IEC 27001 international standard and the zero-trust model.",
    steps: [
      { t: "Diagnosis", d: "Online questionnaire and a one-hour interview with management." },
      { t: "Audit", d: "Vulnerability scan, ISO 27001 gap analysis, inventory of AI use." },
      { t: "Architecture", d: "The right protections for each pillar: identities, devices, network, data." },
      { t: "Installation", d: "Deployment by Nettelecom technicians, tested backups." },
      { t: "AI monitoring", d: "Triaged, explained alerts, tracked tickets, on-call." },
      { t: "Continuous improvement", d: "Monthly report, quarterly review, staff awareness." },
    ],
    trainingTitle: "Free mini-course “Cyber & AI: protecting your business in 2027”",
    trainingDesc:
      "Six 90-minute sessions from January to June 2027, online, plus one in-person workshop in Abidjan in March. For executives, CFOs, IT managers and executive assistants. Certificate after 4 sessions.",
    sessions: [
      { m: "January", t: "Scammers use AI: do you?", d: "Fake emails, cloned voices, mobile-money scams: how to spot them." },
      { m: "February", t: "Zero trust without jargon", d: "Workshop: turn on multi-factor authentication." },
      { m: "March · in person", t: "Antivirus, EDR, XDR, SOC: what to choose?", d: "Live demo of an attack and its explained alert." },
      { m: "April", t: "Ransomware: the one-page plan", d: "Exercise: “Monday 8 am, nothing works”." },
      { m: "May", t: "Using AI without leaking data", d: "Data masking and company AI charter." },
      { m: "June", t: "Ivorian compliance and roadmap", d: "2013 laws, ARTCI, ANSSI, preparing an audit." },
    ],
    trainingCta: "Register for the mini-course",
    ctaTitle: "How secure is your organisation?",
    ctaDesc: "Free cyber diagnosis: a one-hour interview and the three protections to put in place first.",
    ctaPrimary: "Request the free cyber diagnosis",
    ctaSecondary: "Online AI diagnosis",
  },
} as const;

const layerIcons = [ShieldCheck, Radar, Bot];

const BouclierCyberIA = () => {
  const { language } = useLanguage();
  const c = copy[resolveActiveLanguage(language) === "en" ? "en" : "fr"];
  const contactPath = "/diagnostic-cyber-gratuit";
  const trainingPath = "/diagnostic-cyber-gratuit?type=formation";

  return (
    <PageTransition>
      <div className="min-h-screen bg-background relative overflow-hidden">
        <AnimatedLogoWatermarks />
        <Navbar />
        <PageHeader title={c.title} subtitle={c.subtitle} />

        <section className="py-16">
          <div className="container mx-auto px-4 lg:px-8">
            <div className="flex flex-wrap justify-center gap-3 mb-14">
              <span className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-1.5 text-xs font-semibold text-primary"><ShieldHalf size={14} /> {c.badge}</span>
              <Link to={contactPath} className="inline-flex items-center gap-2 bg-orange-gradient font-semibold text-sm px-6 py-2.5 rounded-lg hover:opacity-90 transition-opacity" style={{ color: "hsl(0 0% 100%)" }}>{c.ctaPrimary} <ArrowRight size={16} /></Link>
              <a href="#formation" className="inline-flex items-center gap-2 border border-primary/30 text-primary font-semibold text-sm px-6 py-2.5 rounded-lg hover:bg-primary/5"><CalendarCheck size={16} /> {c.trainingCta}</a>
            </div>

            <div className="max-w-3xl mx-auto text-center mb-8">
              <h2 className="font-heading text-2xl font-bold text-foreground mb-3">{c.whyTitle}</h2>
              <p className="text-muted-foreground">{c.whyDesc}</p>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-16">
              {c.stats.map((s, i) => (
                <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }} className="bg-card border border-border rounded-xl p-6">
                  <div className="font-heading text-3xl font-bold text-orange-600 mb-2">{s.value}</div>
                  <p className="text-sm text-card-foreground mb-2">{s.label}</p>
                  <p className="text-xs text-muted-foreground">{s.source}</p>
                </motion.div>
              ))}
            </div>

            <h2 className="font-heading text-2xl font-bold text-foreground mb-8 text-center">{c.layersTitle}</h2>
            <div className="grid md:grid-cols-3 gap-6 mb-16">
              {c.layers.map((l, i) => {
                const Icon = layerIcons[i];
                return (
                  <div key={i} className="bg-card border border-border rounded-xl p-6 hover-lift">
                    <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4"><Icon size={22} className="text-primary" /></div>
                    <h3 className="font-heading font-bold text-lg text-card-foreground mb-2">{l.title}</h3>
                    <p className="text-sm text-muted-foreground mb-4">{l.desc}</p>
                    <ul className="space-y-2">
                      {l.items.map((f, j) => (<li key={j} className="flex items-start gap-2 text-sm text-muted-foreground"><CheckCircle2 size={14} className="text-primary mt-0.5 shrink-0" /> {f}</li>))}
                    </ul>
                  </div>
                );
              })}
            </div>

            <div className="grid lg:grid-cols-2 gap-10 items-center mb-16">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-orange-600">{c.demoBadge}</span>
                <h2 className="font-heading text-2xl font-bold text-foreground mt-2 mb-4">{c.demoTitle}</h2>
                <p className="text-muted-foreground mb-5">{c.demoDesc}</p>
                <ul className="space-y-3">
                  {c.guarantees.map((g, i) => {
                    const Icon = [UserCheck, Lock, ShieldCheck][i];
                    return (<li key={i} className="flex items-start gap-3 text-sm text-foreground"><Icon size={18} className="text-emerald-600 mt-0.5 shrink-0" /> {g}</li>);
                  })}
                </ul>
              </div>
              <div className="mx-auto w-full max-w-md rounded-[28px] bg-[#0e1621] p-5 shadow-2xl">
                <div className="rounded-2xl bg-[#182533] p-5 text-sm leading-relaxed text-slate-100">
                  <div className="mb-2 flex items-center gap-2 font-bold text-amber-400"><BellRing size={16} /> {c.msg.head}</div>
                  <p className="mb-3 font-semibold">{c.msg.title}</p>
                  <p className="mb-3">{c.msg.what}</p>
                  <p className="mb-3">{c.msg.why}</p>
                  <ol className="mb-3 list-decimal pl-5 space-y-1">{c.msg.todo.map((t, i) => <li key={i}>{t}</li>)}</ol>
                  <p className="text-xs text-slate-400">{c.msg.foot}</p>
                </div>
              </div>
            </div>

            <div className="text-center mb-8">
              <h2 className="font-heading text-2xl font-bold text-foreground mb-3">{c.plansTitle}</h2>
              <p className="text-muted-foreground">{c.plansDesc}</p>
            </div>
            <div className="grid md:grid-cols-3 gap-6 mb-16">
              {c.plans.map((p, i) => (
                <div key={i} className={`bg-card rounded-xl p-6 ${"featured" in p && p.featured ? "border-2 border-orange-500 shadow-lg" : "border border-border"}`}>
                  <span className="inline-block rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 mb-3">{p.tag}</span>
                  <h3 className="font-heading font-bold text-xl text-card-foreground mb-1">{p.name}</h3>
                  <p className="text-sm text-muted-foreground mb-4">{p.desc}</p>
                  <ul className="space-y-2">{p.items.map((f, j) => (<li key={j} className="flex items-start gap-2 text-sm text-muted-foreground"><CheckCircle2 size={14} className="text-primary mt-0.5 shrink-0" /> {f}</li>))}</ul>
                </div>
              ))}
            </div>

            <div className="text-center mb-8">
              <h2 className="font-heading text-2xl font-bold text-foreground mb-3">{c.methodTitle}</h2>
              <p className="text-muted-foreground">{c.methodDesc}</p>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-16">
              {c.steps.map((s, i) => (
                <div key={i} className="bg-card border border-border rounded-xl p-5 flex gap-4">
                  <div className="w-9 h-9 shrink-0 rounded-full bg-indigo-gradient flex items-center justify-center text-sm font-bold" style={{ color: "hsl(0 0% 100%)" }}>{i + 1}</div>
                  <div><h4 className="font-heading font-semibold text-card-foreground">{s.t}</h4><p className="text-sm text-muted-foreground">{s.d}</p></div>
                </div>
              ))}
            </div>

            <div id="formation" className="bg-card border border-border rounded-2xl p-8 mb-16 scroll-mt-28">
              <h2 className="font-heading text-2xl font-bold text-card-foreground mb-3">{c.trainingTitle}</h2>
              <p className="text-muted-foreground mb-6">{c.trainingDesc}</p>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
                {c.sessions.map((s, i) => (
                  <div key={i} className="rounded-xl border-l-4 border-orange-500 bg-background p-4">
                    <span className="text-xs font-bold uppercase tracking-wider text-orange-600">{s.m}</span>
                    <h4 className="font-heading font-semibold text-foreground mt-1">{s.t}</h4>
                    <p className="text-sm text-muted-foreground">{s.d}</p>
                  </div>
                ))}
              </div>
              <div className="text-center">
                <Link to={trainingPath} className="inline-flex items-center gap-2 bg-orange-gradient font-semibold text-sm px-8 py-3 rounded-lg hover:opacity-90 transition-opacity" style={{ color: "hsl(0 0% 100%)" }}><CalendarCheck size={16} /> {c.trainingCta}</Link>
              </div>
            </div>

            <div className="bg-indigo-gradient rounded-2xl p-8 md:p-12 text-center">
              <h3 className="font-heading text-2xl font-bold mb-4" style={{ color: "hsl(0 0% 96%)" }}>{c.ctaTitle}</h3>
              <p className="text-sm mb-6" style={{ color: "hsl(210 20% 70%)" }}>{c.ctaDesc}</p>
              <div className="flex flex-wrap justify-center gap-3">
                <Link to={contactPath} className="inline-flex items-center gap-2 bg-orange-gradient font-semibold text-sm px-8 py-3 rounded-lg hover:opacity-90" style={{ color: "hsl(0 0% 100%)" }}>{c.ctaPrimary} <ArrowRight size={16} /></Link>
                <Link to="/diagnostic-ia-flash" className="inline-flex items-center gap-2 border border-white/40 font-semibold text-sm px-8 py-3 rounded-lg hover:bg-white/10" style={{ color: "hsl(0 0% 100%)" }}>{c.ctaSecondary}</Link>
              </div>
            </div>
          </div>
        </section>
        <Footer />
      </div>
    </PageTransition>
  );
};

export default BouclierCyberIA;
