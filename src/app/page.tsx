import Link from "next/link";
import { connection } from "next/server";
import Hero from "@/components/Hero";

// Página 100% dinâmica (contadores reais + dados do banco a cada visita)
export const instant = false;
import ContactForm from "@/components/ContactForm";
import { SOCIALS, SocialIcon } from "@/components/SocialIcons";
import { query } from "@/lib/db";
import type { Post, Project } from "@/lib/types";

const FORMACAO = [
  "Economia",
  "Ciências Contábeis",
  "Direito",
  "Sistemas de Informação",
];

const STACK_DEV = ["Python", "JavaScript", "TypeScript", "React", "Next.js", "Node.js", "PostgreSQL", "Git"];
const STACK_FIN = ["FP&A", "Controladoria", "Orçamento", "DRE", "Power BI", "Excel Avançado", "Modelagem Financeira"];

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("pt-BR", {
    timeZone: "America/Sao_Paulo",
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function SectionTitle({ k, title, accent }: { k: string; title: string; accent: "dev" | "fin" }) {
  const color = accent === "dev" ? "text-[#4ade80]" : "text-[#fbbf24]";
  return (
    <h2 className="text-2xl font-bold text-white sm:text-3xl">
      <span className={`${color} mr-2`}>{k}</span> {title}
    </h2>
  );
}

export default async function Home() {
  // Renderiza a cada requisição (contadores reais + data atual no rodapé)
  await connection();

  // Contador real de visitas (incrementa a cada carregamento da página)
  let views = 0;
  try {
    const rows = await query<{ views: string }>(
      `UPDATE counters SET views = views + 1 WHERE id = 1 RETURNING views`,
    );
    views = rows[0] ? Number(rows[0].views) : 0;
  } catch {
    views = 0;
  }

  const projects = await query<Project>(
    `SELECT * FROM projects ORDER BY created_at DESC`,
  ).catch(() => [] as Project[]);
  const posts = await query<Post>(
    `SELECT * FROM posts ORDER BY created_at DESC`,
  ).catch(() => [] as Post[]);

  return (
    <div className="min-h-screen">
      {/* Barra de navegação */}
      <nav className="sticky top-0 z-50 border-b border-[#1d2b1d] bg-[#070b07]/90 backdrop-blur">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3 text-sm sm:px-6">
          <a href="#" className="font-bold text-[#4ade80]">
            ~/diogo-martins
          </a>
          <a href="#sobre" className="text-gray-400 hover:text-white">Sobre</a>
          <a href="#stack" className="text-gray-400 hover:text-white">Stack</a>
          <a href="#projetos" className="text-gray-400 hover:text-white">Projetos</a>
          <a href="#diario" className="text-gray-400 hover:text-white">Diário</a>
          <a href="#contato" className="text-gray-400 hover:text-white">Contato</a>
          <Link href="/admin" className="ml-auto text-[#fbbf24] hover:text-white">
            Gerenciar página
          </Link>
        </div>
      </nav>

      <Hero views={views} projects={projects.length} posts={posts.length} />

      <main className="mx-auto max-w-5xl px-4 sm:px-6">
        {/* Sobre */}
        <section id="sobre" className="scroll-mt-20 py-14">
          <SectionTitle k="$" title="Sobre" accent="dev" />
          <div className="mt-6 grid gap-6 md:grid-cols-2">
            <div className="rounded border border-[#1d2b1d] bg-[#0c120c] p-6">
              <h3 className="font-bold text-[#4ade80]">{"<dev />"}</h3>
              <p className="mt-3 text-sm leading-relaxed text-gray-400">
                Desenvolvedor de sistemas com foco em resolver problemas
                reais com código: automação, sistemas web e ferramentas
                que organizam o trabalho — do back-end ao front-end.
              </p>
            </div>
            <div className="rounded border border-[#1d2b1d] bg-[#0c120c] p-6">
              <h3 className="font-bold text-[#fbbf24]">{"{ finanças }"}</h3>
              <p className="mt-3 text-sm leading-relaxed text-gray-400">
                Profissional de finanças com experiência como Gerente
                Financeiro, em FP&amp;A e controladoria: orçamento,
                planejamento, DRE, indicadores e decisões baseadas em
                números.
              </p>
            </div>
          </div>

          <div className="mt-6 rounded border border-[#1d2b1d] bg-[#0c120c] p-6">
            <p className="text-sm text-gray-400">
              <span className="font-bold text-white">Formação:</span>
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {FORMACAO.map((f) => (
                <span
                  key={f}
                  className="rounded-full border border-[#1d2b1d] bg-[#070b07] px-3 py-1 text-xs text-gray-300"
                >
                  {f}
                </span>
              ))}
            </div>
            <p className="mt-4 text-xs text-gray-500">
              ▸ Formação multidisciplinar — Sistemas de Informação
              concluído em 04/12/2026.
            </p>
          </div>
        </section>

        {/* Stack */}
        <section id="stack" className="scroll-mt-20 border-t border-[#1d2b1d] py-14">
          <SectionTitle k=">" title="Stack" accent="dev" />
          <div className="mt-6">
            <p className="text-sm font-bold text-[#4ade80]">Desenvolvimento</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {STACK_DEV.map((s) => (
                <span key={s} className="rounded border border-[#22c55e]/40 bg-[#22c55e]/5 px-3 py-1 text-xs text-[#4ade80]">{s}</span>
              ))}
            </div>
          </div>
          <div className="mt-6">
            <p className="text-sm font-bold text-[#fbbf24]">Finanças</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {STACK_FIN.map((s) => (
                <span key={s} className="rounded border border-[#d97706]/40 bg-[#d97706]/5 px-3 py-1 text-xs text-[#fbbf24]">{s}</span>
              ))}
            </div>
          </div>
        </section>

        {/* Projetos */}
        <section id="projetos" className="scroll-mt-20 border-t border-[#1d2b1d] py-14">
          <SectionTitle k="$" title="Projetos" accent="dev" />
          {projects.length === 0 ? (
            <p className="mt-6 rounded border border-dashed border-[#1d2b1d] bg-[#0c120c] p-6 text-sm text-gray-500">
              Nenhum projeto publicado ainda. Novos projetos aparecem aqui
              assim que forem publicados em{" "}
              <Link href="/admin" className="text-[#4ade80] underline">Gerenciar página</Link>.
            </p>
          ) : (
            <div className="mt-6 grid gap-4 md:grid-cols-2">
              {projects.map((p) => (
                <article key={p.id} className="rounded border border-[#1d2b1d] bg-[#0c120c] p-6">
                  <h3 className="font-bold text-white">{p.title}</h3>
                  <p className="mt-2 break-words text-sm leading-relaxed text-gray-400">{p.description}</p>
                  {p.stack && (
                    <p className="mt-3 text-xs text-[#4ade80]">{p.stack}</p>
                  )}
                  {p.url && (
                    <a href={p.url} target="_blank" rel="noopener noreferrer" className="mt-3 inline-block text-sm text-[#fbbf24] underline">
                      Ver projeto →
                    </a>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Diário de bordo */}
        <section id="diario" className="scroll-mt-20 border-t border-[#1d2b1d] py-14">
          <SectionTitle k="#" title="Diário de bordo" accent="fin" />
          {posts.length === 0 ? (
            <p className="mt-6 rounded border border-dashed border-[#1d2b1d] bg-[#0c120c] p-6 text-sm text-gray-500">
              Nenhuma publicação ainda. Matérias técnicas, política e as
              notícias importantes do dia serão publicadas aqui.
            </p>
          ) : (
            <div className="mt-6 flex flex-col gap-4">
              {posts.map((post) => (
                <article key={post.id} className="rounded border border-[#1d2b1d] bg-[#0c120c] p-6">
                  <div className="flex flex-wrap items-center gap-3 text-xs text-gray-500">
                    <span className="rounded bg-[#d97706]/10 px-2 py-0.5 font-bold text-[#fbbf24]">{post.category}</span>
                    <span>{formatDate(post.created_at)}</span>
                  </div>
                  <h3 className="mt-3 text-lg font-bold text-white">
                    <Link href={`/diario/${post.id}`} className="hover:text-[#4ade80]">
                      {post.title}
                    </Link>
                  </h3>
                  <p className="mt-2 line-clamp-3 break-words text-sm leading-relaxed text-gray-400">
                    {post.content}
                  </p>
                  <Link href={`/diario/${post.id}`} className="mt-3 inline-block text-sm text-[#4ade80] underline">
                    Ler mais →
                  </Link>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Contato */}
        <section id="contato" className="scroll-mt-20 border-t border-[#1d2b1d] py-14">
          <SectionTitle k="@" title="Contato" accent="fin" />
          <div className="mt-6 grid gap-8 md:grid-cols-2">
            <div>
              <p className="text-sm leading-relaxed text-gray-400">
                Quer falar sobre um projeto, uma vaga ou uma ideia? Mande
                uma mensagem pelo formulário — ela cai direto na minha
                caixa de entrada.
              </p>
              <div className="mt-6 flex flex-col gap-3">
                {SOCIALS.map((s) => (
                  <a
                    key={s.name}
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-3 text-sm text-gray-300 transition hover:text-[#4ade80]"
                  >
                    <SocialIcon name={s.name} className="h-5 w-5" />
                    {s.label}
                  </a>
                ))}
              </div>
            </div>
            <ContactForm />
          </div>
        </section>
      </main>

      <footer className="border-t border-[#1d2b1d] py-6 text-center text-xs text-gray-600">
        © {new Date().getFullYear()} Diogo da Silva Martins — diogosmartins.dev.br
      </footer>
    </div>
  );
}
