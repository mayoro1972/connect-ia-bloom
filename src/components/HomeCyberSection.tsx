import { ArrowRight, BellRing, ShieldCheck } from "lucide-react";
import { Link } from "react-router-dom";
import ScrollReveal from "@/components/ScrollReveal";
import { useLanguage } from "@/i18n/LanguageContext";
import { resolveActiveLanguage } from "@/i18n/resolveLanguage";

const copy = {
  fr: {
    badge: "Nouveau · Cybersécurité augmentée par l'IA",
    title: "Bouclier Cyber IA, avec Nettelecom",
    desc: "Vos postes, serveurs et réseau protégés ; les alertes triées par l'IA et expliquées en français sur WhatsApp ou Telegram : ce qui se passe, si c'est grave, quoi faire. Un technicien valide chaque action.",
    points: ["Protection, détection et rapport mensuel", "Données sensibles masquées avant l'IA", "Mini-formation gratuite « Cyber & IA » de janvier à juin 2027"],
    cta: "Découvrir le service",
    cta2: "Mini-formation gratuite",
  },
  en: {
    badge: "New · AI-augmented cybersecurity",
    title: "AI Cyber Shield, with Nettelecom",
    desc: "Your devices, servers and network protected; alerts triaged by AI and explained in plain language on WhatsApp or Telegram: what is happening, how serious it is, what to do. A technician approves every action.",
    points: ["Protection, detection and monthly report", "Sensitive data masked before the AI", "Free “Cyber & AI” mini-course, January to June 2027"],
    cta: "Discover the service",
    cta2: "Free mini-course",
  },
} as const;

const HomeCyberSection = () => {
  const { language } = useLanguage();
  const c = copy[resolveActiveLanguage(language) === "en" ? "en" : "fr"];
  return (
    <section className="py-14">
      <div className="container mx-auto px-4 lg:px-8">
        <ScrollReveal>
          <div className="bg-indigo-gradient rounded-2xl p-8 md:p-10 grid lg:grid-cols-[1.4fr_0.6fr] gap-8 items-center">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold" style={{ color: "hsl(0 0% 100%)" }}><ShieldCheck size={14} /> {c.badge}</span>
              <h2 className="font-heading text-2xl md:text-3xl font-bold mt-4 mb-3" style={{ color: "hsl(0 0% 98%)" }}>{c.title}</h2>
              <p className="text-sm md:text-base mb-4" style={{ color: "hsl(210 20% 78%)" }}>{c.desc}</p>
              <ul className="space-y-1.5 text-sm" style={{ color: "hsl(210 20% 85%)" }}>
                {c.points.map((p, i) => (<li key={i} className="flex items-start gap-2"><BellRing size={14} className="mt-1 shrink-0 text-amber-400" /> {p}</li>))}
              </ul>
            </div>
            <div className="flex flex-col gap-3">
              <Link to="/bouclier-cyber-ia" className="inline-flex items-center justify-center gap-2 bg-orange-gradient font-semibold text-sm px-6 py-3 rounded-lg hover:opacity-90" style={{ color: "hsl(0 0% 100%)" }}>{c.cta} <ArrowRight size={16} /></Link>
              <Link to="/diagnostic-cyber-gratuit?type=formation" className="inline-flex items-center justify-center gap-2 border border-white/40 font-semibold text-sm px-6 py-3 rounded-lg hover:bg-white/10" style={{ color: "hsl(0 0% 100%)" }}>{c.cta2}</Link>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
};

export default HomeCyberSection;
