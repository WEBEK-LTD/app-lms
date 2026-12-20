import { qrFile } from "@/lib/download-page/qr-files";

export const dynamic = "force-dynamic";

/** 262 The download page's QR code as a PNG file to print (it opens `/get/<slug>/open`). */
export async function GET(request: Request, { params }: RouteContext<"/get/[slug]/qr.png">): Promise<Response> {
  return qrFile((await params).slug, "png", request.headers);
}
