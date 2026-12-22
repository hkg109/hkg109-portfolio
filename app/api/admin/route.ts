import { NextRequest, NextResponse } from "next/server";
import { createHash, timingSafeEqual, randomBytes } from "node:crypto";
import sharp from "sharp";
import { load, upload, save } from "../../../lib/store";
import { schema } from "../../../lib/model";
import { issue, valid, lifetime } from "../../../lib/session";
import { enabled, history, snapshot, StorageError } from "../../../lib/github";
import deployed from "../../../content/portfolio.json";
const cookie = "ppf_session";

const digest = (s: string) => createHash("sha256").update(s).digest();
const error = (message: string, status = 400) =>
  NextResponse.json({ message }, { status });
let failures: number[] = [];
export async function POST(req: NextRequest) {
  try {
    return await handle(req);
  } catch (e) {
    return error(
      e instanceof StorageError
        ? e.message
        : "저장소 연결과 서버 환경 변수를 확인하세요.",
      503,
    );
  }
}
async function handle(req: NextRequest) {
  if (process.env.VERCEL && process.env.VERCEL_ENV !== "production")
    return error("프로덕션에서 로그인하세요.", 403);
  if (
    req.headers.get("x-portfolio") !== "editor" ||
    req.headers.get("sec-fetch-site") === "cross-site" ||
    !req.headers.get("origin") ||
    req.headers.get("origin") === "null" ||
    new URL(req.headers.get("origin")!).host !== req.headers.get("host")
  )
    return error("요청 출처를 확인하세요.", 403);
  const action = req.nextUrl.searchParams.get("action");
  const token = req.cookies.get(cookie)?.value || "";
  const now = Date.now();
  if (action === "logout") {
    const res = NextResponse.json({});
    res.cookies.delete(cookie);
    return res;
  }
  if (action === "login") {
    const pw = process.env.ADMIN_PASSWORD;
    if (!pw || pw.length < 16)
      return error("서버에 16자 이상의 관리자 비밀번호를 설정하세요.", 503);
    failures = failures.filter((t) => now - t < 60000);
    if (failures.length >= 8) return error("1분 후 다시 시도하세요.", 429);
    const input = await req.text();
    if (!timingSafeEqual(digest(input), digest(pw))) {
      failures.push(now);
      return error("비밀번호를 확인하세요.", 401);
    }
    const id = issue();
    const res = NextResponse.json(await load());
    res.cookies.set(cookie, id, {
      httpOnly: true,
      sameSite: "strict",
      secure:
        req.nextUrl.protocol === "https:" ||
        req.headers.get("x-forwarded-proto") === "https",
      maxAge: lifetime,
      path: "/",
    });
    return res;
  }
  if (!valid(token)) return error("관리자 로그인이 필요합니다.", 401);
  if (action === "read") return NextResponse.json(await load());

  if (enabled && action === "history")
    return NextResponse.json(await history());
  if (enabled && action === "restore") {
    const id = await req.text();
    if (!/^[0-9a-f]{40}$/.test(id)) return error("잘못된 커밋입니다.");
    return NextResponse.json((await snapshot(id)).site);
  }
  if (action === "status")
    return NextResponse.json({
      revision: process.env.VERCEL
        ? deployed.revision
        : (await load()).revision,
    });
  if (action === "upload") {
    const max = 4 * 1024 * 1024;
    if (Number(req.headers.get("content-length")) > max)
      return error("4MB 이하 이미지를 선택하세요.");
    const bytes = Buffer.from(await req.arrayBuffer());
    if (bytes.length > max) return error("파일이 너무 큽니다.");
    let output: Buffer;
    try {
      const input = sharp(bytes, { limitInputPixels: 40000000 });
      if (!["png", "jpeg", "webp"].includes((await input.metadata()).format))
        throw Error();
      output = await input
        .rotate()
        .resize({
          width: 2000,
          height: 2000,
          fit: "inside",
          withoutEnlargement: true,
        })
        .webp({ quality: 88 })
        .toBuffer();
    } catch {
      return error("PNG, JPG 또는 WebP 이미지를 확인하세요.");
    }
    return NextResponse.json({ image: await upload(output) });
  }
  if (action !== "save") return error("잘못된 요청입니다.");
  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success)
    return error(
      "제목, 분류, 이메일 및 링크 형식을 확인하세요. 링크는 https:// 또는 http://로 시작해야 합니다.",
    );
  const saved = await save(parsed.data, body.version);
  if (!saved)
    return error(
      "다른 창에서 변경되었습니다. 내용을 복사한 뒤 새로고침하세요.",
      409,
    );
  return NextResponse.json(saved);
}
