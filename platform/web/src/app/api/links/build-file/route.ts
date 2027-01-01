import { openRequestedFile } from "@/lib/builds/requested-file";
import { getStore } from "@/lib/data";
import { signingSecret } from "@/lib/env";
import { buildFileRedirect } from "@/lib/files";

const ENDED = "This link has ended. Open the file again from Yallapp Business.\n\nانتهى هذا الرابط. افتح الملف مرة أخرى من Yallapp Business.\n\nBu bağlantının süresi doldu. Dosyayı Yallapp Business'tan yeniden açın.";

/** GET /api/links/build-file: an upload key or an iPhone file our team approved, from Yallapp Business (lib/builds/requested-file.ts). */
export async function GET(request: Request): Promise<Response> {
  const found = await openRequestedFile(await getStore(), new URL(request.url), signingSecret(), new Date());
  if (found) return buildFileRedirect(found.build, found.kind, "/dashboard/builds");
  return new Response(ENDED, { status: 410, headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store", "x-robots-tag": "noindex" } });
}
