import Link from "next/link";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { queryOne } from "@/lib/db";
import type { Post } from "@/lib/types";

// Post carregado do banco a cada visita
export const instant = false;

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("pt-BR", {
    timeZone: "America/Sao_Paulo",
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

export default async function PostPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  // Renderiza a cada requisição para o 404 ter o status correto
  await connection();
  const post = await queryOne<Post>(`SELECT * FROM posts WHERE id = $1`, [
    Number(id),
  ]).catch(() => null);

  if (!post) notFound();

  return (
    <div className="min-h-screen">
      <nav className="sticky top-0 z-50 border-b border-[#1d2b1d] bg-[#070b07]/90 backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-center gap-6 px-4 py-3 text-sm sm:px-6">
          <Link href="/" className="font-bold text-[#4ade80]">
            ← diogo-martins
          </Link>
          <Link href="/#diario" className="text-gray-400 hover:text-white">
            Diário de bordo
          </Link>
        </div>
      </nav>

      <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <div className="flex flex-wrap items-center gap-3 text-xs text-gray-500">
          <span className="rounded bg-[#d97706]/10 px-2 py-0.5 font-bold text-[#fbbf24]">
            {post.category}
          </span>
          <span>{formatDate(post.created_at)}</span>
        </div>
        <h1 className="mt-4 text-3xl font-bold leading-tight text-white sm:text-4xl">
          {post.title}
        </h1>
        <article className="mt-8 whitespace-pre-wrap break-words text-base leading-relaxed text-gray-300">
          {post.content}
        </article>
        <div className="mt-12 border-t border-[#1d2b1d] pt-6">
          <Link href="/#diario" className="text-sm text-[#4ade80] underline">
            ← Voltar ao Diário de bordo
          </Link>
        </div>
      </main>
    </div>
  );
}
