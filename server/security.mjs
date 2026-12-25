// Senhas, tokens e limite de tentativas. Só usa o módulo crypto do próprio Node.

import { scrypt, randomBytes, timingSafeEqual, createHmac } from "node:crypto";
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { dirname } from "node:path";

const SCRYPT_KEY_LENGTH = 64;
const SCRYPT_OPTIONS = { N: 16384, r: 8, p: 1, maxmem: 64 * 1024 * 1024 };
const TOKEN_LIFETIME_SECONDS = 60 * 60 * 24 * 30; // 30 dias

function scryptAsync(password, salt) {
  return new Promise((resolve, reject) => {
    scrypt(password, salt, SCRYPT_KEY_LENGTH, SCRYPT_OPTIONS, (error, derivedKey) => (error ? reject(error) : resolve(derivedKey)));
  });
}

/** Gera "scrypt$sal$hash" para guardar. A senha em si nunca é guardada. */
export async function hashPassword(password) {
  const salt = randomBytes(16);
  const derivedKey = await scryptAsync(password, salt);
  return `scrypt$${salt.toString("base64")}$${derivedKey.toString("base64")}`;
}

export async function verifyPassword(password, storedHash) {
  const [algorithm, saltText, hashText] = String(storedHash).split("$");
  if (algorithm !== "scrypt" || !saltText || !hashText) return false;
  const expected = Buffer.from(hashText, "base64");
  const derivedKey = await scryptAsync(password, Buffer.from(saltText, "base64"));
  return expected.length === derivedKey.length && timingSafeEqual(expected, derivedKey);
}

/** Chave secreta dos tokens: variável PORTAL_SECRET ou um arquivo gerado na primeira vez. */
export async function loadTokenSecret(secretFilePath) {
  if (process.env.PORTAL_SECRET) return process.env.PORTAL_SECRET;
  try {
    return (await readFile(secretFilePath, "utf8")).trim();
  } catch {
    const secret = randomBytes(48).toString("base64url");
    await mkdir(dirname(secretFilePath), { recursive: true });
    await writeFile(secretFilePath, secret, { mode: 0o600 });
    return secret;
  }
}

const base64UrlJson = (value) => Buffer.from(JSON.stringify(value)).toString("base64url");

export function createTokenService(secret) {
  const sign = (payloadText) => createHmac("sha256", secret).update(payloadText).digest("base64url");
  return {
    issue(userId) {
      const payload = base64UrlJson({ userId, expiresAt: Math.floor(Date.now() / 1000) + TOKEN_LIFETIME_SECONDS });
      return `${payload}.${sign(payload)}`;
    },
    /** Retorna o userId se o token for válido e não estiver vencido; senão, null. */
    verify(token) {
      if (typeof token !== "string" || !token.includes(".")) return null;
      const [payload, signature] = token.split(".");
      const expected = sign(payload);
      if (!signature || signature.length !== expected.length || !timingSafeEqual(Buffer.from(signature), Buffer.from(expected))) return null;
      try {
        const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
        if (typeof data.userId !== "string" || data.expiresAt < Date.now() / 1000) return null;
        return data.userId;
      } catch {
        return null;
      }
    },
  };
}

/** Limite simples por chave (ex.: IP): no máximo "limit" falhas dentro da janela. */
export function createAttemptLimiter({ limit, windowSeconds }) {
  const failures = new Map();
  const recent = (key) => (failures.get(key) ?? []).filter((at) => Date.now() - at < windowSeconds * 1000);
  return {
    isBlocked: (key) => recent(key).length >= limit,
    recordFailure(key) {
      const list = recent(key);
      list.push(Date.now());
      failures.set(key, list);
    },
    reset: (key) => failures.delete(key),
  };
}
