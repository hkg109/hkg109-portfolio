import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
export const lifetime = 8 * 3600;
function sign(body: string) {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) throw Error("Missing SESSION_SECRET");
  return createHmac("sha256", secret)
    .update(body + "|" + process.env.ADMIN_PASSWORD)
    .digest("hex");
}
export function issue() {
  const body =
    Date.now() + lifetime * 1000 + "." + randomBytes(16).toString("hex");
  return body + "." + sign(body);
}
export function valid(token: string) {
  const parts = token.split(".");
  if (
    parts.length !== 3 ||
    Number(parts[0]) <= Date.now() ||
    !/^\d+$/.test(parts[0]) ||
    !/^[a-f0-9]{64}$/.test(parts[2])
  )
    return false;
  return timingSafeEqual(
    Buffer.from(parts[2]),
    Buffer.from(sign(parts[0] + "." + parts[1])),
  );
}
