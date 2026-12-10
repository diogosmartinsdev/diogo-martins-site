import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { isAdminRequest } from "@/lib/auth";
import { queryOne } from "@/lib/db";
import type { Stats } from "@/lib/types";

export async function GET(req: NextRequest) {
  if (!isAdminRequest(req)) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }
  const views = await queryOne<{ views: string }>(
    `SELECT views FROM counters WHERE id = 1`,
  ).catch(() => null);
  const projects = await queryOne<{ n: string }>(
    `SELECT COUNT(*)::text AS n FROM projects`,
  ).catch(() => null);
  const posts = await queryOne<{ n: string }>(
    `SELECT COUNT(*)::text AS n FROM posts`,
  ).catch(() => null);
  const messages = await queryOne<{ n: string }>(
    `SELECT COUNT(*)::text AS n FROM messages`,
  ).catch(() => null);

  const stats: Stats = {
    views: views ? Number(views.views) : 0,
    projects: projects ? Number(projects.n) : 0,
    posts: posts ? Number(posts.n) : 0,
    messages: messages ? Number(messages.n) : 0,
  };
  return NextResponse.json(stats);
}
