import { put, del } from "@vercel/blob";

export const dynamic = "force-dynamic";

/**
 * Diagnostic: verifies Blob uploads work using OIDC auth alone (no static
 * BLOB_READ_WRITE_TOKEN), so the long-lived token can be safely removed.
 * Protected by CRON_SECRET, same as the other diagnostics.
 */
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) {
    return new Response("Unauthorized", { status: 401 });
  }

  const hadStaticToken = !!process.env.BLOB_READ_WRITE_TOKEN;
  delete process.env.BLOB_READ_WRITE_TOKEN; // force the OIDC path
  try {
    const blob = await put("diagnostics/oidc-test.txt", "oidc auth works", {
      access: "public",
      addRandomSuffix: true,
    });
    await del(blob.url);
    return Response.json({ ok: true, auth: "oidc", hadStaticToken });
  } catch (err) {
    return Response.json({
      ok: false,
      hadStaticToken,
      error: err instanceof Error ? err.message : String(err),
    });
  }
}
