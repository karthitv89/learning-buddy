// Study Buddy: short-lived download links for ONE question-bank upload, for the owner's daily job.
// Auth: a single-use token (>=32 chars, expires) that the job inserts into public.lb_job_tokens via the
// database owner role. Anonymous / signed-in app users cannot read or write that table (RLS, no policies).
// Deployed as `lb-files` with verify_jwt = false (it does its own auth with the token).
import { createClient } from "npm:@supabase/supabase-js@2";

Deno.serve(async (req: Request) => {
  if (req.method !== "POST") return new Response("method not allowed", { status: 405 });
  let body: { token?: string; upload?: number } = {};
  try { body = await req.json(); } catch { return new Response("bad request", { status: 400 }); }
  const token = String(body.token || "");
  const upload = Number(body.upload);
  if (token.length < 32 || !Number.isInteger(upload) || upload <= 0) return new Response("bad request", { status: 400 });

  const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
  // consume the token (single use, must not be expired)
  const { data: used, error: e1 } = await sb.from("lb_job_tokens").delete().eq("token", token).gt("expires_at", new Date().toISOString()).select("token");
  if (e1 || !used || used.length !== 1) return new Response("forbidden", { status: 403 });

  const { data: up, error: e2 } = await sb.from("lb_uploads").select("id, files").eq("id", upload).single();
  if (e2 || !up) return new Response("not found", { status: 404 });
  const files: string[] = Array.isArray(up.files) ? up.files.filter((f: unknown) => typeof f === "string") : [];
  const out = [];
  for (const path of files.slice(0, 10)) {
    const { data } = await sb.storage.from("lb-uploads").createSignedUrl(path, 600);
    out.push({ path, url: data?.signedUrl ?? null });
  }
  return new Response(JSON.stringify({ upload: up.id, files: out }), { headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });
});
