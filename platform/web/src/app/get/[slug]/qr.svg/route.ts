import { qrFile } from "@/lib/download-page/qr-files";

export const dynamic = "force-dynamic";

/** 262 The download page's QR code as an SVG file to print (it opens `/get/<slug>/open`). */
export async function GET(request: Request, { params }: RouteContext<"/get/[slug]/qr.svg">): Promise<Response> {
  return qrFile((await params).slug, "svg", request.headers);
}
