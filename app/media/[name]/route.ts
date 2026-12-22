import { imageName } from "../../../lib/model";
import { media, publicSite } from "../../../lib/store";
export async function GET(
  _: Request,
  { params }: { params: Promise<{ name: string }> },
) {
  const { name } = await params;
  if (
    imageName.test(name) &&
    (await publicSite()).projects.some((p) => p.image === name)
  ) {
    try {
      return new Response(new Uint8Array(await media(name)), {
        headers: {
          "Content-Type": "image/webp",
          "Cache-Control": "no-store",
        },
      });
    } catch {}
  }
  return new Response(null, { status: 404 });
}
