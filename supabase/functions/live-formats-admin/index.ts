// Back-office: list/update/approve/publish/archive live format proposals
// Auth: x-admin-token header (réutilise le pattern existant du back-office)
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-admin-token",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const SUPABASE_URL = Deno.env.get("SUPABASE_URL");
    const SERVICE_ROLE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    // Même clé admin que le reste du back-office (CONTENT_ADMIN_TOKEN). Avant le 28/11/2026,
    // BACKOFFICE_ADMIN_TOKEN n'était pas configuré et la fonction acceptait tout le monde.
    const ADMIN_TOKEN = Deno.env.get("BACKOFFICE_ADMIN_TOKEN") || Deno.env.get("CONTENT_ADMIN_TOKEN") || "";

    if (!SUPABASE_URL || !SERVICE_ROLE) throw new Error("Supabase env missing");

    const provided = req.headers.get("x-admin-token") ?? "";
    if (!ADMIN_TOKEN || provided !== ADMIN_TOKEN) {
      return new Response(JSON.stringify({ success: false, error: "unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabase = createClient(SUPABASE_URL, SERVICE_ROLE);
    const url = new URL(req.url);
    const action = url.searchParams.get("action") ?? "list";

    if (req.method === "GET" || action === "list") {
      const status = url.searchParams.get("status");
      let q = supabase
        .from("live_format_proposals")
        .select("*")
        .order("cycle_start_date", { ascending: false })
        .order("format_type")
        .order("rank")
        .limit(200);
      if (status) q = q.eq("status", status);
      const { data, error } = await q;
      if (error) throw error;
      return new Response(JSON.stringify({ success: true, items: data ?? [] }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const body = await req.json();

    // Ajout manuel d'un événement au calendrier du site (back-office).
    if (action === "create") {
      const s = (v: unknown, max = 500) => (typeof v === "string" ? v.trim().slice(0, max) : "");
      const isDate = (v: string) => /^\d{4}-\d{2}-\d{2}$/.test(v);
      const formatType = s(body.format_type, 20);
      const titleFr = s(body.title_fr, 200);
      const scheduled = s(body.scheduled_date, 10);
      if (!["webinar", "seminar", "training", "conference"].includes(formatType) || !titleFr || !isDate(scheduled)) {
        return new Response(JSON.stringify({ success: false, error: "format_type, title_fr et scheduled_date sont obligatoires" }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const endDate = s(body.end_date, 10);
      const d = new Date(`${scheduled}T12:00:00Z`);
      const quarterStart = `${d.getUTCFullYear()}-${String(Math.floor(d.getUTCMonth() / 3) * 3 + 1).padStart(2, "0")}-01`;
      const publish = body.publish !== false;
      const row = {
        format_type: formatType,
        cycle_start_date: quarterStart,
        rank: 99,
        title_fr: titleFr,
        title_en: s(body.title_en, 200) || titleFr,
        subtitle_fr: s(body.subtitle_fr, 400) || null,
        subtitle_en: s(body.subtitle_en, 400) || null,
        description_fr: s(body.description_fr, 2000) || null,
        description_en: s(body.description_en, 2000) || null,
        target_audience_fr: s(body.target_audience_fr, 300) || null,
        scheduled_date: scheduled,
        end_date: isDate(endDate) && endDate >= scheduled ? endDate : null,
        start_time: /^\d{2}:\d{2}$/.test(s(body.start_time, 5)) ? s(body.start_time, 5) : null,
        duration_minutes: Number.isFinite(Number(body.duration_minutes)) && Number(body.duration_minutes) > 0 ? Math.round(Number(body.duration_minutes)) : null,
        location_fr: s(body.location_fr, 200) || null,
        location_en: s(body.location_en, 200) || null,
        is_online: body.is_online === true,
        registration_url: /^(https?:\/\/|\/)/.test(s(body.registration_url, 500)) ? s(body.registration_url, 500) : null,
        status: publish ? "published" : "draft",
        published_at: publish ? new Date().toISOString() : null,
        ai_provider: "manuel",
      };
      const { data, error } = await supabase.from("live_format_proposals").insert(row).select().single();
      if (error) throw error;
      return new Response(JSON.stringify({ success: true, item: data }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Validation du programme trimestriel : publie tous les brouillons d'un trimestre.
    if (action === "publish-cycle") {
      const cycle = typeof body.cycle_start_date === "string" ? body.cycle_start_date : "";
      if (!/^\d{4}-\d{2}-\d{2}$/.test(cycle)) {
        return new Response(JSON.stringify({ success: false, error: "cycle_start_date requis" }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const { data, error } = await supabase
        .from("live_format_proposals")
        .update({ status: "published", published_at: new Date().toISOString() })
        .eq("cycle_start_date", cycle)
        .eq("status", "draft")
        .select("id");
      if (error) throw error;
      return new Response(JSON.stringify({ success: true, published: data?.length ?? 0 }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { id, ...patch } = body;
    if (!id) throw new Error("id required");

    if (action === "publish") {
      patch.status = "published";
      patch.published_at = new Date().toISOString();
    } else if (action === "approve") {
      patch.status = "approved";
      patch.approved_at = new Date().toISOString();
    } else if (action === "archive") {
      patch.status = "archived";
    } else if (action === "reject") {
      patch.status = "rejected";
    }

    const { data, error } = await supabase
      .from("live_format_proposals")
      .update(patch)
      .eq("id", id)
      .select()
      .single();
    if (error) throw error;

    return new Response(JSON.stringify({ success: true, item: data }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("live-formats-admin error:", e);
    return new Response(
      JSON.stringify({
        success: false,
        error: e instanceof Error ? e.message : "Unknown error",
      }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      },
    );
  }
});
