import { createHmac, timingSafeEqual } from "crypto";
import type { NextRequest } from "next/server";

export const ADMIN_COOKIE = "diogo-admin";

/**
 * Autenticação simples, sem estado: o cookie é um HMAC da senha
 * (ADMIN_PASSWORD). Funciona em qualquer instância serverless,
 * sem precisar de sessão em memória ou tabela no banco.
 */
function expectedToken(): string | null {
  const password = process.env.ADMIN_PASSWORD;
  if (!password) return null;
  return createHmac("sha256", password).update("diogo-admin").digest("hex");
}

export function makeAdminToken(): string | null {
  return expectedToken();
}

export function checkPassword(input: string): boolean {
  const password = process.env.ADMIN_PASSWORD;
  if (!password || !input) return false;
  const a = Buffer.from(input);
  const b = Buffer.from(password);
  if (a.length !== b.length) return false;
  try {
    return timingSafeEqual(a, b);
  } catch {
    return false;
  }
}

export function isAdminRequest(req: NextRequest): boolean {
  const expected = expectedToken();
  if (!expected) return false;
  const token = req.cookies.get(ADMIN_COOKIE)?.value;
  if (!token) return false;
  const a = Buffer.from(token);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  try {
    return timingSafeEqual(a, b);
  } catch {
    return false;
  }
}
