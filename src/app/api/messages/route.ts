import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { isAdminRequest } from "@/lib/auth";
import { query } from "@/lib/db";
import type { Message } from "@/lib/types";

export async function GET(req: NextRequest) {
  if (!isAdminRequest(req)) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }
  const rows = await query<Message>(
    `SELECT * FROM messages ORDER BY created_at DESC`,
  ).catch(() => [] as Message[]);
  return NextResponse.json(rows);
}

export async function PATCH(req: NextRequest) {
  if (!isAdminRequest(req)) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }
  const { id, read } = await req.json();
  if (!id || typeof read !== "boolean") {
    return NextResponse.json({ error: "Dados inválidos." }, { status: 400 });
  }
  const rows = await query<Message>(
    `UPDATE messages SET read = $2 WHERE id = $1 RETURNING *`,
    [id, read],
  );
  if (!rows[0]) {
    return NextResponse.json({ error: "Mensagem não encontrada." }, { status: 404 });
  }
  return NextResponse.json(rows[0]);
}

export async function DELETE(req: NextRequest) {
  if (!isAdminRequest(req)) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }
  const { id } = await req.json();
  if (!id) {
    return NextResponse.json({ error: "ID obrigatório." }, { status: 400 });
  }
  await query(`DELETE FROM messages WHERE id = $1`, [id]);
  return NextResponse.json({ ok: true });
}
