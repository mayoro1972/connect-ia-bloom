import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PageHeader from "@/components/PageHeader";
import PageTransition from "@/components/PageTransition";
import AnimatedLogoWatermarks from "@/components/AnimatedLogoWatermarks";
import EventCalendarList from "@/components/events/EventCalendarList";
import { useLanguage } from "@/i18n/LanguageContext";
import { resolveActiveLanguage } from "@/i18n/resolveLanguage";

// Les événements viennent du calendrier unique (table live_format_proposals) :
// à venir, puis « passés » pendant 30 jours, puis retirés automatiquement.
const EvenementsPage = () => {
  const { t, language } = useLanguage();
  const lang = resolveActiveLanguage(language);

  return (
    <PageTransition>
      <div className="min-h-screen bg-background relative overflow-hidden">
        <AnimatedLogoWatermarks />
        <Navbar />
        <PageHeader title={t("events.title")} subtitle={t("events.subtitle")} />

        <section className="py-16">
          <div className="container mx-auto px-4 lg:px-8 max-w-4xl">
            <EventCalendarList lang={lang} showPast />
          </div>
        </section>
        <Footer />
      </div>
    </PageTransition>
  );
};

export default EvenementsPage;
