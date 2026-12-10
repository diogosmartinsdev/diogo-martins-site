"use client";

import { useEffect, useState } from "react";
import { SOCIALS, SocialIcon } from "./SocialIcons";

const ROLES = [
  "Desenvolvedor de Sistemas",
  "Profissional de Finanças",
  "FP&A & Controladoria",
  "Gerente Financeiro",
];

export default function Hero({
  views,
  projects,
  posts,
}: {
  views: number;
  projects: number;
  posts: number;
}) {
  const [roleIndex, setRoleIndex] = useState(0);
  const [typed, setTyped] = useState("");
  const [clock, setClock] = useState("--:--:--");

  // Digitação animada dos papéis
  useEffect(() => {
    const full = ROLES[roleIndex];
    let i = 0;
    let timer: ReturnType<typeof setTimeout>;
    const erase = () => {
      i -= 1;
      setTyped(full.slice(0, Math.max(i, 0)));
      if (i > 0) {
        timer = setTimeout(erase, 30);
      } else {
        setRoleIndex((r) => (r + 1) % ROLES.length);
      }
    };
    const step = () => {
      i += 1;
      setTyped(full.slice(0, i));
      if (i < full.length) {
        timer = setTimeout(step, 70);
      } else {
        // Pausa com o texto completo antes de apagar
        timer = setTimeout(erase, 1800);
      }
    };
    timer = setTimeout(step, 70);
    return () => clearTimeout(timer);
  }, [roleIndex]);

  // Relógio ao vivo (horário de Brasília)
  useEffect(() => {
    const update = () =>
      setClock(
        new Date().toLocaleTimeString("pt-BR", {
          timeZone: "America/Sao_Paulo",
          hour12: false,
        }),
      );
    update();
    const timer = setInterval(update, 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <header className="terminal-grid border-b border-[#1d2b1d]">
      <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 sm:py-20">
        <p className="text-sm text-[#4ade80]">
          <span className="text-[#fbbf24]">diogo@martins</span>
          <span className="text-gray-500">:~$</span> quem-sou-eu
        </p>

        <h1 className="mt-4 text-4xl font-bold leading-tight text-white sm:text-6xl">
          Diogo da Silva Martins
        </h1>

        <p className="mt-4 min-h-[2rem] text-xl text-[#4ade80] sm:text-2xl">
          <span className="caret">{typed}</span>
        </p>

        <p className="mt-4 max-w-2xl text-base leading-relaxed text-gray-400">
          Formação em Economia, Ciências Contábeis, Direito e Sistemas de
          Informação. Desenvolvedor de sistemas e profissional de finanças —
          FP&amp;A e controladoria — unindo tecnologia e gestão para resolver
          problemas reais de negócio.
        </p>

        <div className="mt-8 flex flex-wrap items-center gap-3">
          <a
            href="#projetos"
            className="rounded border border-[#22c55e] bg-[#22c55e]/10 px-5 py-2.5 text-sm font-bold text-[#4ade80] transition hover:bg-[#22c55e]/20"
          >
            Ver projetos
          </a>
          <a
            href="#contato"
            className="rounded border border-[#d97706] bg-[#d97706]/10 px-5 py-2.5 text-sm font-bold text-[#fbbf24] transition hover:bg-[#d97706]/20"
          >
            Entrar em contato
          </a>
          {SOCIALS.map((s) => (
            <a
              key={s.name}
              href={s.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={s.label}
              title={s.label}
              className="flex items-center gap-2 rounded border border-[#1d2b1d] bg-[#0c120c] px-4 py-2.5 text-sm text-gray-300 transition hover:border-[#4ade80] hover:text-[#4ade80]"
            >
              <SocialIcon name={s.name} className="h-4 w-4" />
              {s.name}
            </a>
          ))}
        </div>

        <div className="mt-10 flex flex-wrap gap-x-8 gap-y-3 border-t border-[#1d2b1d] pt-6 text-sm">
          <span className="text-gray-400">
            🕐 Brasília:{" "}
            <span className="font-bold text-white tabular-nums">{clock}</span>
          </span>
          <span className="text-gray-400">
            👁️ Visitas:{" "}
            <span className="font-bold text-[#4ade80] tabular-nums">
              {views.toLocaleString("pt-BR")}
            </span>
          </span>
          <span className="text-gray-400">
            💻 Projetos:{" "}
            <span className="font-bold text-[#4ade80] tabular-nums">
              {projects}
            </span>
          </span>
          <span className="text-gray-400">
            📝 Posts:{" "}
            <span className="font-bold text-[#fbbf24] tabular-nums">
              {posts}
            </span>
          </span>
        </div>
      </div>
    </header>
  );
}
