const PROJECT_ID = import.meta.env.VITE_SUPABASE_PROJECT_ID;
const PUBLISHABLE_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
const FN_BASE = `https://${PROJECT_ID}.supabase.co/functions/v1`;

// Appel de la fonction live-formats-admin, protégée par la clé admin du back-office.
export const callLiveFormatsAdmin = async (adminToken: string, action: string, body?: unknown, method: string = "POST") => {
  const url = new URL(`${FN_BASE}/live-formats-admin`);
  url.searchParams.set("action", action);
  const res = await fetch(url, {
    method,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${PUBLISHABLE_KEY}`,
      "x-admin-token": adminToken,
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json();
  if (!res.ok || !data.success) throw new Error(data.error || "Erreur back-office");
  return data;
};

