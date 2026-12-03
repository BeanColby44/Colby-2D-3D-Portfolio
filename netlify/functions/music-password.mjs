import { pbkdf2, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { getStore } from "@netlify/blobs";

const pbkdf2Async = promisify(pbkdf2);
const scryptAsync = promisify(scrypt);
const store = getStore("portfolio-music-passwords");
const iterations = 310_000;
const pageDefaults = {
  1: { salt: "30cc7e6518e667b64feb7c3d48090e0a", hash: "22cbf07423002f7e09c6c391897c28e6f71131a1968f1f045c818433c572df63" },
  2: { salt: "00e06af37e96e31eb6ded5664b6d9c89", hash: "bb336efd6ad4234b80e80993977887a0ef02fcb17d4eaf6d19eb0f3b66204956" },
};

function json(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" },
  });
}

function safeEqualHex(left, right) {
  const leftBytes = Buffer.from(left, "hex");
  const rightBytes = Buffer.from(right, "hex");
  return leftBytes.length === rightBytes.length && timingSafeEqual(leftBytes, rightBytes);
}

async function verifyPassword(password, record, page) {
  if (record?.algorithm === "scrypt" && typeof record.salt === "string" && typeof record.hash === "string") {
    const actual = await scryptAsync(password, Buffer.from(record.salt, "hex"), 32);
    return safeEqualHex(actual.toString("hex"), record.hash);
  }

  const legacy = pageDefaults[page];
  const actual = await pbkdf2Async(password, Buffer.from(legacy.salt, "hex"), iterations, 32, "sha256");
  return safeEqualHex(actual.toString("hex"), legacy.hash);
}

export default async (request) => {
  if (request.method !== "POST") return json({ error: "Method not allowed." }, 405);

  let body;
  try {
    body = await request.json();
  } catch {
    return json({ error: "Invalid request." }, 400);
  }

  const { action, page, password, newPassword } = body ?? {};
  if (![1, 2].includes(page) || typeof password !== "string" || password.length > 1024) {
    return json({ error: "Invalid request." }, 400);
  }
  if (action !== "verify" && action !== "change") return json({ error: "Invalid request." }, 400);
  if (action === "change" && (typeof newPassword !== "string" || newPassword.length < 8 || newPassword.length > 1024)) {
    return json({ error: "Use a new password between 8 and 1024 characters." }, 400);
  }

  try {
    const key = `page-${page}`;
    const record = await store.get(key, { type: "json" });
    if (!(await verifyPassword(password, record, page))) return json({ ok: false });
    if (action === "verify") return json({ ok: true });

    const salt = randomBytes(16);
    const hash = await scryptAsync(newPassword, salt, 32);
    await store.set(key, JSON.stringify({ algorithm: "scrypt", salt: salt.toString("hex"), hash: hash.toString("hex") }));
    return json({ ok: true });
  } catch {
    return json({ error: "Password service is unavailable. Try again." }, 503);
  }
};
