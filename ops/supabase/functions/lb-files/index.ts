// Study Buddy: for the owner's nightly job, ONE question-bank upload at a time.
//   {token, upload}                 -> short-lived (10 min) download links for its files
//   {token, upload, action:"purge"} -> delete its files from storage (after processing) and set lb_uploads.purged_at
// Auth: a single-use token (>=32 chars, expires) that the job inserts into public.lb_job_tokens via the
// database owner role. Anonymous / signed-in app users cannot read or write that table (RLS, no policies).
// Deployed as `lb-files` with verify_jwt = false (it does its own auth with the token).
import { createClient } from "npm:@supabase/supabase-js@2";

const json = (o: unknown, status = 200) =>
  new Response(JSON.stringify(o), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });

Deno.serve(async (req: Request) => {
  if (req.method !== "POST") return new Response("method not allowed", { status: 405 });
  let body: { token?: string; upload?: number; action?: string } = {};
  try { body = await req.json(); } catch { return new Response("bad request", { status: 400 }); }
  const token = String(body.token || "");
  const upload = Number(body.upload);
  const action = body.action === "purge" ? "purge" : "links";
  if (token.length < 32 || !Number.isInteger(upload) || upload <= 0) return new Response("bad request", { status: 400 });

  const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
  // consume the token (single use, must not be expired)
  const { data: used, error: e1 } = await sb.from("lb_job_tokens").delete().eq("token", token).gt("expires_at", new Date().toISOString()).select("token");
  if (e1 || !used || used.length !== 1) return new Response("forbidden", { status: 403 });

  const { data: up, error: e2 } = await sb.from("lb_uploads").select("id, user_id, files, purged_at").eq("id", upload).single();
  if (e2 || !up) return new Response("not found", { status: 404 });
  // only paths inside the uploader's own folder, never anything else in the bucket
  const files: string[] = (Array.isArray(up.files) ? up.files : [])
    .filter((f: unknown) => typeof f === "string" && f.startsWith(up.user_id + "/") && !f.includes(".."))
    .slice(0, 10);

  if (action === "purge") {
    const { error: e3 } = files.length ? await sb.storage.from("lb-uploads").remove(files) : { error: null };
    if (e3) return json({ upload: up.id, purged: false, error: e3.message }, 500);
    await sb.from("lb_uploads").update({ purged_at: new Date().toISOString() }).eq("id", up.id);
    return json({ upload: up.id, purged: true, files: files.length });
  }

  if (up.purged_at) return json({ upload: up.id, purged: true, files: [] });
  const out = [];
  for (const path of files) {
    const { data } = await sb.storage.from("lb-uploads").createSignedUrl(path, 600);
    out.push({ path, url: data?.signedUrl ?? null });
  }
  return json({ upload: up.id, files: out });
});
