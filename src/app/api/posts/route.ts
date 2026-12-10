import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { isAdminRequest } from "@/lib/auth";
import { query } from "@/lib/db";
import type { Post } from "@/lib/types";

export async function GET() {
  const rows = await query<Post>(
    `SELECT * FROM posts ORDER BY created_at DESC`,
  ).catch(() => [] as Post[]);
  return NextResponse.json(rows);
}

export async function POST(req: NextRequest) {
  if (!isAdminRequest(req)) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }
  const { title, content, category } = await req.json();
  if (typeof title !== "string" || !title.trim()) {
    return NextResponse.json({ error: "Título obrigatório." }, { status: 400 });
  }
  const rows = await query<Post>(
    `INSERT INTO posts (title, content, category)
     VALUES ($1, $2, $3) RETURNING *`,
    [title.trim(), content ?? "", category ?? "Diário"],
  );
  return NextResponse.json(rows[0], { status: 201 });
}

export async function PUT(req: NextRequest) {
  if (!isAdminRequest(req)) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }
  const { id, title, content, category } = await req.json();
  if (!id || typeof title !== "string" || !title.trim()) {
    return NextResponse.json({ error: "Dados inválidos." }, { status: 400 });
  }
  const rows = await query<Post>(
    `UPDATE posts SET title = $2, content = $3, category = $4
     WHERE id = $1 RETURNING *`,
    [id, title.trim(), content ?? "", category ?? "Diário"],
  );
  if (!rows[0]) {
    return NextResponse.json({ error: "Post não encontrado." }, { status: 404 });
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
  await query(`DELETE FROM posts WHERE id = $1`, [id]);
  return NextResponse.json({ ok: true });
}
