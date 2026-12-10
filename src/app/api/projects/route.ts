import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { isAdminRequest } from "@/lib/auth";
import { query } from "@/lib/db";
import type { Project } from "@/lib/types";

export async function GET() {
  const rows = await query<Project>(
    `SELECT * FROM projects ORDER BY created_at DESC`,
  ).catch(() => [] as Project[]);
  return NextResponse.json(rows);
}

export async function POST(req: NextRequest) {
  if (!isAdminRequest(req)) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }
  const { title, description, stack, url } = await req.json();
  if (typeof title !== "string" || !title.trim()) {
    return NextResponse.json({ error: "Título obrigatório." }, { status: 400 });
  }
  const rows = await query<Project>(
    `INSERT INTO projects (title, description, stack, url)
     VALUES ($1, $2, $3, $4) RETURNING *`,
    [title.trim(), description ?? "", stack ?? "", url ?? ""],
  );
  return NextResponse.json(rows[0], { status: 201 });
}

export async function PUT(req: NextRequest) {
  if (!isAdminRequest(req)) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }
  const { id, title, description, stack, url } = await req.json();
  if (!id || typeof title !== "string" || !title.trim()) {
    return NextResponse.json({ error: "Dados inválidos." }, { status: 400 });
  }
  const rows = await query<Project>(
    `UPDATE projects SET title = $2, description = $3, stack = $4, url = $5
     WHERE id = $1 RETURNING *`,
    [id, title.trim(), description ?? "", stack ?? "", url ?? ""],
  );
  if (!rows[0]) {
    return NextResponse.json({ error: "Projeto não encontrado." }, { status: 404 });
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
  await query(`DELETE FROM projects WHERE id = $1`, [id]);
  return NextResponse.json({ ok: true });
}
