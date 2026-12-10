import { NextResponse } from "next/server";
import { query } from "@/lib/db";

export async function POST(req: Request) {
  try {
    const { name, email, message } = await req.json();
    if (
      typeof name !== "string" ||
      typeof email !== "string" ||
      typeof message !== "string" ||
      !name.trim() ||
      !email.trim() ||
      !message.trim()
    ) {
      return NextResponse.json({ error: "Campos inválidos." }, { status: 400 });
    }
    if (name.length > 120 || email.length > 160 || message.length > 5000) {
      return NextResponse.json({ error: "Texto muito longo." }, { status: 400 });
    }
    await query(
      `INSERT INTO messages (name, email, message) VALUES ($1, $2, $3)`,
      [name.trim(), email.trim(), message.trim()],
    );
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Banco de dados indisponível no momento." },
      { status: 503 },
    );
  }
}
