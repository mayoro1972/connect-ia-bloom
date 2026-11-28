import { useState } from "react";
import { CalendarPlus, ChevronDown, ChevronUp, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { callLiveFormatsAdmin } from "@/lib/live-formats-admin";

// Ajout manuel d'un événement au calendrier du site, sans toucher au code.
// L'événement s'affiche tant qu'il est à venir, puis 30 jours dans « Événements passés », puis disparaît.

const EMPTY = {
  format_type: "webinar",
  title_fr: "",
  title_en: "",
  subtitle_fr: "",
  target_audience_fr: "",
  scheduled_date: "",
  end_date: "",
  start_time: "",
  duration_minutes: "60",
  is_online: true,
  location_fr: "",
  registration_url: "",
  publish: true,
};

const AddCalendarEventForm = ({ adminToken, onCreated }: { adminToken: string; onCreated: (published: boolean) => void }) => {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const set = (k: keyof typeof EMPTY, v: string | boolean) => setForm((f) => ({ ...f, [k]: v }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title_fr.trim() || !form.scheduled_date) {
      setError("Le titre et la date sont obligatoires.");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await callLiveFormatsAdmin(adminToken, "create", {
        ...form,
        duration_minutes: form.duration_minutes ? Number(form.duration_minutes) : null,
      });
      onCreated(form.publish);
      setForm(EMPTY);
      setOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur");
    } finally {
      setSaving(false);
    }
  };

  const label = "block text-xs font-semibold text-muted-foreground";

  return (
    <div className="rounded-2xl border border-primary/30 bg-primary/5 p-4">
      <button type="button" onClick={() => setOpen((o) => !o)} className="flex w-full items-center justify-between text-left">
        <span className="flex items-center gap-2 font-heading font-bold">
          <CalendarPlus className="size-4 text-primary" /> Ajouter un événement au calendrier du site
        </span>
        {open ? <ChevronUp className="size-4" /> : <ChevronDown className="size-4" />}
      </button>
      {open && (
        <form onSubmit={submit} className="mt-4 grid gap-3 md:grid-cols-2">
          <label className={label}>
            Type
            <select
              className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              value={form.format_type}
              onChange={(e) => set("format_type", e.target.value)}
            >
              <option value="webinar">Webinaire</option>
              <option value="seminar">Séminaire</option>
              <option value="training">Formation</option>
              <option value="conference">Conférence</option>
            </select>
          </label>
          <label className={label}>
            Titre (français) *
            <Input className="mt-1" value={form.title_fr} onChange={(e) => set("title_fr", e.target.value)} />
          </label>
          <label className={label}>
            Titre (anglais, facultatif)
            <Input className="mt-1" value={form.title_en} onChange={(e) => set("title_en", e.target.value)} />
          </label>
          <label className={label}>
            Public visé
            <Input className="mt-1" value={form.target_audience_fr} onChange={(e) => set("target_audience_fr", e.target.value)} />
          </label>
          <label className={`${label} md:col-span-2`}>
            Description courte
            <Textarea className="mt-1" rows={2} value={form.subtitle_fr} onChange={(e) => set("subtitle_fr", e.target.value)} />
          </label>
          <label className={label}>
            Date *
            <Input type="date" className="mt-1" value={form.scheduled_date} onChange={(e) => set("scheduled_date", e.target.value)} />
          </label>
          <label className={label}>
            Date de fin (si plusieurs jours)
            <Input type="date" className="mt-1" value={form.end_date} onChange={(e) => set("end_date", e.target.value)} />
          </label>
          <label className={label}>
            Heure de début
            <Input type="time" className="mt-1" value={form.start_time} onChange={(e) => set("start_time", e.target.value)} />
          </label>
          <label className={label}>
            Durée (minutes)
            <Input type="number" min={15} step={15} className="mt-1" value={form.duration_minutes} onChange={(e) => set("duration_minutes", e.target.value)} />
          </label>
          <label className={label}>
            Lieu (ou plateforme si en ligne)
            <Input className="mt-1" placeholder="Abidjan, Plateau — ou Zoom" value={form.location_fr} onChange={(e) => set("location_fr", e.target.value)} />
          </label>
          <label className={label}>
            Lien d'inscription (facultatif)
            <Input
              className="mt-1"
              placeholder="Vide = formulaire du site"
              value={form.registration_url}
              onChange={(e) => set("registration_url", e.target.value)}
            />
          </label>
          <div className="flex flex-wrap items-center gap-5 md:col-span-2">
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={form.is_online} onChange={(e) => set("is_online", e.target.checked)} /> En ligne
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={form.publish} onChange={(e) => set("publish", e.target.checked)} /> Publier tout de suite sur le site
            </label>
          </div>
          {error && <p className="text-sm text-destructive md:col-span-2">{error}</p>}
          <div className="md:col-span-2">
            <Button type="submit" disabled={saving} size="sm">
              {saving ? <Loader2 className="mr-2 size-4 animate-spin" /> : <CalendarPlus className="mr-2 size-4" />}
              Enregistrer l'événement
            </Button>
          </div>
        </form>
      )}
    </div>
  );
};

export default AddCalendarEventForm;
