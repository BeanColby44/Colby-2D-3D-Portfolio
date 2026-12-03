import { pbkdf2, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { Redis } from "@upstash/redis";

const pbkdf2Async = promisify(pbkdf2);
const scryptAsync = promisify(scrypt);
const iterations = 310_000;
const defaults = {
  1: { algorithm: "pbkdf2", iterations, salt: "27b3fb41d49c8cc639e25b68481350fa", hash: "8e6eb356b5f07b6d87a3f9c8d22be2829cfacea77e8e5bd0eaacd6ac74df3255" },
  2: { algorithm: "pbkdf2", iterations, salt: "dc5fe58a7c008b53b78490e4a6c89a6d", hash: "52096910ec96eda92b31af670a538a73a3d9f70de33674ccbc827e46b1990281" },
};

function send(response, status, body) {
  response.statusCode = status;
  response.setHeader("Content-Type", "application/json; charset=utf-8");
  response.setHeader("Cache-Control", "no-store");
  response.end(JSON.stringify(body));
}

function safeEqualHex(left, right) {
  if (typeof left !== "string" || typeof right !== "string") return false;
  const leftBytes = Buffer.from(left, "hex");
  const rightBytes = Buffer.from(right, "hex");
  return leftBytes.length === rightBytes.length && leftBytes.length > 0 && timingSafeEqual(leftBytes, rightBytes);
}

async function verifyPassword(password, record) {
  if (!record || typeof record.salt !== "string" || typeof record.hash !== "string") return false;
  if (record.algorithm === "scrypt") {
    const actual = await scryptAsync(password, Buffer.from(record.salt, "hex"), 32);
    return safeEqualHex(actual.toString("hex"), record.hash);
  }
  if (record.algorithm === "pbkdf2" && Number.isInteger(record.iterations)) {
    const actual = await pbkdf2Async(password, Buffer.from(record.salt, "hex"), record.iterations, 32, "sha256");
    return safeEqualHex(actual.toString("hex"), record.hash);
  }
  return false;
}

function redisFromEnvironment() {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return null;
  return new Redis({ url, token });
}

export default async function handler(request, response) {
  if (request.method !== "POST") return send(response, 405, { error: "Method not allowed." });

  const body = request.body && typeof request.body === "object" ? request.body : {};
  const { action, page, password, newPassword } = body;
  if (![1, 2].includes(page) || typeof password !== "string" || password.length > 1024) {
    return send(response, 400, { error: "Invalid request." });
  }
  if (action !== "verify" && action !== "change") return send(response, 400, { error: "Invalid request." });
  if (action === "change" && (typeof newPassword !== "string" || newPassword.length < 8 || newPassword.length > 1024)) {
    return send(response, 400, { error: "Use a new password between 8 and 1024 characters." });
  }

  const redis = redisFromEnvironment();
  if (!redis) return send(response, 503, { error: "Password storage is not connected. Connect Upstash Redis to this Vercel project and redeploy." });

  try {
    const keys = [1, 2].map((number) => `portfolio:music-password:v2:page-${number}`);
    await Promise.all(keys.map((key, index) => redis.set(key, defaults[index + 1], { nx: true })));
    const key = keys[page - 1];
    const record = await redis.get(key);
    if (!(await verifyPassword(password, record))) return send(response, 200, { ok: false });
    if (action === "verify") return send(response, 200, { ok: true });

    const salt = randomBytes(16);
    const hash = await scryptAsync(newPassword, salt, 32);
    await redis.set(key, { algorithm: "scrypt", salt: salt.toString("hex"), hash: hash.toString("hex") });
    return send(response, 200, { ok: true });
  } catch (error) {
    console.error("Music password API failed:", error);
    return send(response, 503, { error: "Password service is unavailable. Try again." });
  }
}
