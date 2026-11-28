import { Mail, MessageCircle } from "lucide-react";
import { auditContacts } from "@/lib/site-links";
import { trackAnalyticsEvent } from "@/lib/analytics";

type Props = {
  isFr?: boolean;
  className?: string;
  /** "light" sur fond clair, "dark" sur le bandeau bleu nuit. */
  tone?: "light" | "dark";
};

const AuditContactBlock = ({ isFr = true, className = "", tone = "light" }: Props) => {
  const dark = tone === "dark";
  const label = dark ? "text-white/60" : "text-muted-foreground";
  const value = dark ? "text-white hover:text-orange-200" : "text-card-foreground hover:text-primary";
  const icon = dark ? "text-orange-300" : "text-primary";

  return (
    <div className={className}>
      <p className={`text-xs font-semibold uppercase tracking-[0.18em] ${dark ? "text-orange-300" : "text-primary"}`}>
        {isFr ? "Contacts audit" : "Audit contacts"}
      </p>
      <div className="mt-3 grid gap-3 sm:grid-cols-3">
        <a
          href={auditContacts.whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => trackAnalyticsEvent("audit_contact_whatsapp")}
          className={`flex items-start gap-2.5 text-sm transition-colors ${value}`}
        >
          <MessageCircle size={16} className={`mt-0.5 shrink-0 ${icon}`} />
          <span className="flex flex-col">
            <span className={`text-xs font-semibold uppercase tracking-wide ${label}`}>WhatsApp</span>
            <span className="font-semibold">{auditContacts.whatsappDisplay}</span>
          </span>
        </a>
        {auditContacts.emails.map((e) => (
          <a
            key={e.address}
            href={e.href}
            onClick={() => trackAnalyticsEvent("audit_contact_email", { address: e.address })}
            className={`flex items-start gap-2.5 text-sm transition-colors ${value}`}
          >
            <Mail size={16} className={`mt-0.5 shrink-0 ${icon}`} />
            <span className="flex flex-col">
              <span className={`text-xs font-semibold uppercase tracking-wide ${label}`}>{e.label}</span>
              <span className="font-semibold">{e.address}</span>
            </span>
          </a>
        ))}
      </div>
    </div>
  );
};

export default AuditContactBlock;
