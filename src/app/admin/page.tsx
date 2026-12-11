"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import type { Message, Post, Project, Stats } from "@/lib/types";

type Tab = "projects" | "posts" | "messages";

const inputCls =
  "w-full rounded border border-[#1d2b1d] bg-[#070b07] px-3 py-2.5 text-sm text-gray-200 placeholder:text-gray-600 outline-none focus:border-[#4ade80]";
const btnGreen =
  "rounded border border-[#22c55e] bg-[#22c55e]/10 px-4 py-2 text-sm font-bold text-[#4ade80] transition hover:bg-[#22c55e]/20 disabled:opacity-50";
const btnAmber =
  "rounded border border-[#d97706] bg-[#d97706]/10 px-3 py-1.5 text-xs font-bold text-[#fbbf24] transition hover:bg-[#d97706]/20";
const btnRed =
  "rounded border border-red-900 bg-red-900/10 px-3 py-1.5 text-xs font-bold text-red-400 transition hover:bg-red-900/20";
const btnGhost =
  "rounded border border-[#1d2b1d] bg-[#0c120c] px-3 py-1.5 text-xs text-gray-300 transition hover:border-[#4ade80] hover:text-[#4ade80]";

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("pt-BR", {
    timeZone: "America/Sao_Paulo",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function AdminPage() {
  const [authed, setAuthed] = useState<boolean | null>(null);
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [tab, setTab] = useState<Tab>("projects");
  const [projects, setProjects] = useState<Project[]>([]);
  const [posts, setPosts] = useState<Post[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState("");

  // Formulários
  const [pForm, setPForm] = useState({ id: 0, title: "", description: "", stack: "", url: "" });
  const [postForm, setPostForm] = useState({ id: 0, title: "", content: "", category: "Diário" });

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [pr, po, me, st] = await Promise.all([
        fetch("/api/projects").then((r) => (r.ok ? r.json() : [])),
        fetch("/api/posts").then((r) => (r.ok ? r.json() : [])),
        fetch("/api/messages").then((r) => (r.ok ? r.json() : [])),
        fetch("/api/stats").then((r) => (r.ok ? r.json() : null)),
      ]);
      setProjects(pr);
      setPosts(po);
      setMessages(me);
      setStats(st);
    } catch {
      // mantém os dados atuais em caso de falha de rede
    } finally {
      setLoading(false);
    }
  }, []);

  // Checa a sessão: se o cookie de admin existir, /api/stats responde OK
  const checkAuth = useCallback(async () => {
    try {
      const res = await fetch("/api/stats");
      if (!res.ok) {
        setAuthed(false);
        return;
      }
      setAuthed(true);
      await loadAll();
    } catch {
      setAuthed(false);
    }
  }, [loadAll]);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoginError("");
    const res = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    if (!res.ok) {
      setLoginError("Senha incorreta.");
      return;
    }
    setPassword("");
    setAuthed(true);
    await loadAll();
  }

  async function handleLogout() {
    await fetch("/api/admin/logout", { method: "POST" });
    setAuthed(false);
    setProjects([]);
    setPosts([]);
    setMessages([]);
    setStats(null);
  }

  async function saveProject(e: React.FormEvent) {
    e.preventDefault();
    const method = pForm.id ? "PUT" : "POST";
    const res = await fetch("/api/projects", {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(pForm),
    });
    if (!res.ok) return setNotice("Erro ao salvar o projeto.");
    setNotice(pForm.id ? "Projeto atualizado." : "Projeto publicado.");
    setPForm({ id: 0, title: "", description: "", stack: "", url: "" });
    await loadAll();
  }

  async function deleteProject(id: number) {
    if (!confirm("Excluir este projeto?")) return;
    await fetch("/api/projects", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    await loadAll();
  }

  async function savePost(e: React.FormEvent) {
    e.preventDefault();
    const method = postForm.id ? "PUT" : "POST";
    const res = await fetch("/api/posts", {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(postForm),
    });
    if (!res.ok) return setNotice("Erro ao salvar o post.");
    setNotice(postForm.id ? "Post atualizado." : "Post publicado.");
    setPostForm({ id: 0, title: "", content: "", category: "Diário" });
    await loadAll();
  }

  async function deletePost(id: number) {
    if (!confirm("Excluir este post?")) return;
    await fetch("/api/posts", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    await loadAll();
  }

  async function toggleRead(m: Message) {
    await fetch("/api/messages", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: m.id, read: !m.read }),
    });
    await loadAll();
  }

  async function deleteMessage(id: number) {
    if (!confirm("Excluir esta mensagem?")) return;
    await fetch("/api/messages", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    await loadAll();
  }

  if (authed === null) {
    return (
      <div className="flex min-h-screen items-center justify-center px-4">
        <p className="text-sm text-gray-500">Carregando...</p>
      </div>
    );
  }

  if (!authed) {
    return (
      <div className="flex min-h-screen items-center justify-center px-4">
        <div className="w-full max-w-sm rounded border border-[#1d2b1d] bg-[#0c120c] p-8">
          <h1 className="text-lg font-bold text-white">Gerenciar página</h1>
          <p className="mt-1 text-sm text-gray-500">Área restrita — digite a senha de administrador.</p>
          <form onSubmit={handleLogin} className="mt-6 flex flex-col gap-4">
            <input
              className={inputCls}
              type="password"
              placeholder="Senha"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoFocus
            />
            <button type="submit" className={btnGreen}>Entrar</button>
            {loginError && <p className="text-sm text-red-400">{loginError}</p>}
          </form>
          <Link href="/" className="mt-6 block text-center text-sm text-gray-500 underline">
            ← Voltar ao site
          </Link>
        </div>
      </div>
    );
  }

  const unread = messages.filter((m) => !m.read).length;

  return (
    <div className="min-h-screen">
      <nav className="sticky top-0 z-50 border-b border-[#1d2b1d] bg-[#070b07]/90 backdrop-blur">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-4 px-4 py-3 text-sm sm:px-6">
          <Link href="/" className="font-bold text-[#4ade80]">← diogo-martins</Link>
          <span className="text-white font-bold">Gerenciar página</span>
          <button onClick={handleLogout} className={`${btnGhost} ml-auto`}>Sair</button>
        </div>
      </nav>

      <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
        {stats && (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { label: "Visitas", value: stats.views },
              { label: "Projetos", value: stats.projects },
              { label: "Posts", value: stats.posts },
              { label: "Mensagens", value: stats.messages },
            ].map((s) => (
              <div key={s.label} className="rounded border border-[#1d2b1d] bg-[#0c120c] p-4 text-center">
                <p className="text-2xl font-bold text-white tabular-nums">{s.value.toLocaleString("pt-BR")}</p>
                <p className="mt-1 text-xs text-gray-500">{s.label}</p>
              </div>
            ))}
          </div>
        )}

        {notice && (
          <p className="mt-6 rounded border border-[#22c55e]/40 bg-[#22c55e]/5 px-4 py-2 text-sm text-[#4ade80]">
            {notice}
          </p>
        )}

        <div className="mt-8 flex flex-wrap gap-2">
          {(
            [
              ["projects", `Projetos (${projects.length})`],
              ["posts", `Diário de bordo (${posts.length})`],
              ["messages", `Mensagens (${messages.length}${unread ? ` · ${unread} não lida${unread > 1 ? "s" : ""}` : ""})`],
            ] as [Tab, string][]
          ).map(([t, label]) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`rounded px-4 py-2 text-sm font-bold transition ${
                tab === t
                  ? "border border-[#22c55e] bg-[#22c55e]/10 text-[#4ade80]"
                  : "border border-[#1d2b1d] bg-[#0c120c] text-gray-400 hover:text-white"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {loading && <p className="mt-6 text-sm text-gray-500">Carregando...</p>}

        {tab === "projects" && (
          <section className="mt-6">
            <form onSubmit={saveProject} className="rounded border border-[#1d2b1d] bg-[#0c120c] p-6">
              <h2 className="font-bold text-white">{pForm.id ? "Editar projeto" : "Novo projeto"}</h2>
              <div className="mt-4 flex flex-col gap-3">
                <input className={inputCls} placeholder="Título" value={pForm.title} onChange={(e) => setPForm({ ...pForm, title: e.target.value })} required maxLength={160} />
                <textarea className={`${inputCls} min-h-[90px] resize-y`} placeholder="Descrição" value={pForm.description} onChange={(e) => setPForm({ ...pForm, description: e.target.value })} maxLength={2000} />
                <input className={inputCls} placeholder="Stack (ex.: Python, React, PostgreSQL)" value={pForm.stack} onChange={(e) => setPForm({ ...pForm, stack: e.target.value })} maxLength={300} />
                <input className={inputCls} placeholder="Link do projeto (opcional)" value={pForm.url} onChange={(e) => setPForm({ ...pForm, url: e.target.value })} maxLength={300} />
                <div className="flex gap-2">
                  <button type="submit" className={btnGreen}>{pForm.id ? "Salvar alterações" : "Publicar projeto"}</button>
                  {pForm.id !== 0 && (
                    <button type="button" className={btnGhost} onClick={() => setPForm({ id: 0, title: "", description: "", stack: "", url: "" })}>
                      Cancelar edição
                    </button>
                  )}
                </div>
              </div>
            </form>
            <div className="mt-6 flex flex-col gap-3">
              {projects.length === 0 && <p className="text-sm text-gray-500">Nenhum projeto publicado ainda.</p>}
              {projects.map((p) => (
                <div key={p.id} className="flex flex-wrap items-start justify-between gap-3 rounded border border-[#1d2b1d] bg-[#0c120c] p-4">
                  <div>
                    <p className="font-bold text-white">{p.title}</p>
                    <p className="mt-1 text-sm text-gray-400">{p.description}</p>
                    {p.stack && <p className="mt-1 text-xs text-[#4ade80]">{p.stack}</p>}
                  </div>
                  <div className="flex gap-2">
                    <button className={btnAmber} onClick={() => setPForm({ id: p.id, title: p.title, description: p.description, stack: p.stack, url: p.url })}>Editar</button>
                    <button className={btnRed} onClick={() => deleteProject(p.id)}>Excluir</button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {tab === "posts" && (
          <section className="mt-6">
            <form onSubmit={savePost} className="rounded border border-[#1d2b1d] bg-[#0c120c] p-6">
              <h2 className="font-bold text-white">{postForm.id ? "Editar post" : "Novo post"}</h2>
              <div className="mt-4 flex flex-col gap-3">
                <input className={inputCls} placeholder="Título" value={postForm.title} onChange={(e) => setPostForm({ ...postForm, title: e.target.value })} required maxLength={200} />
                <input className={inputCls} placeholder="Categoria (ex.: Técnica, Política, Tecnologia, Notícia do dia)" value={postForm.category} onChange={(e) => setPostForm({ ...postForm, category: e.target.value })} maxLength={80} />
                <textarea className={`${inputCls} min-h-[220px] resize-y`} placeholder="Texto do post" value={postForm.content} onChange={(e) => setPostForm({ ...postForm, content: e.target.value })} required maxLength={20000} />
                <div className="flex gap-2">
                  <button type="submit" className={btnGreen}>{postForm.id ? "Salvar alterações" : "Publicar post"}</button>
                  {postForm.id !== 0 && (
                    <button type="button" className={btnGhost} onClick={() => setPostForm({ id: 0, title: "", content: "", category: "Diário" })}>
                      Cancelar edição
                    </button>
                  )}
                </div>
              </div>
            </form>
            <div className="mt-6 flex flex-col gap-3">
              {posts.length === 0 && <p className="text-sm text-gray-500">Nenhum post publicado ainda.</p>}
              {posts.map((p) => (
                <div key={p.id} className="flex flex-wrap items-start justify-between gap-3 rounded border border-[#1d2b1d] bg-[#0c120c] p-4">
                  <div>
                    <p className="font-bold text-white">{p.title}</p>
                    <p className="mt-1 text-xs text-gray-500">{p.category} · {formatDate(p.created_at)}</p>
                    <p className="mt-1 line-clamp-2 text-sm text-gray-400">{p.content}</p>
                  </div>
                  <div className="flex gap-2">
                    <button className={btnAmber} onClick={() => setPostForm({ id: p.id, title: p.title, content: p.content, category: p.category })}>Editar</button>
                    <button className={btnRed} onClick={() => deletePost(p.id)}>Excluir</button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {tab === "messages" && (
          <section className="mt-6 flex flex-col gap-3">
            {messages.length === 0 && <p className="text-sm text-gray-500">Nenhuma mensagem recebida ainda.</p>}
            {messages.map((m) => (
              <div key={m.id} className={`rounded border p-4 ${m.read ? "border-[#1d2b1d] bg-[#0c120c]" : "border-[#fbbf24]/50 bg-[#fbbf24]/5"}`}>
                <div className="flex flex-wrap items-center gap-3">
                  <p className="font-bold text-white">{m.name}</p>
                  <a href={`mailto:${m.email}`} className="break-all text-sm text-[#4ade80] underline">{m.email}</a>
                  <span className="ml-auto text-xs text-gray-500">{formatDate(m.created_at)}</span>
                  {!m.read && <span className="rounded bg-[#fbbf24] px-2 py-0.5 text-xs font-bold text-black">Não lida</span>}
                </div>
                <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-relaxed text-gray-300">{m.message}</p>
                <div className="mt-3 flex gap-2">
                  <button className={btnGhost} onClick={() => toggleRead(m)}>
                    {m.read ? "Marcar como não lida" : "Marcar como lida"}
                  </button>
                  <button className={btnRed} onClick={() => deleteMessage(m.id)}>Excluir</button>
                </div>
              </div>
            ))}
          </section>
        )}
      </main>
    </div>
  );
}
