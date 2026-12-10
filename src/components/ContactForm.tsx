"use client";

import { useState } from "react";

export default function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "ok" | "error">("idle");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("sending");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, message }),
      });
      if (!res.ok) throw new Error("Falha ao enviar");
      setStatus("ok");
      setName("");
      setEmail("");
      setMessage("");
    } catch {
      setStatus("error");
    }
  }

  const inputCls =
    "w-full rounded border border-[#1d2b1d] bg-[#070b07] px-3 py-2.5 text-sm text-gray-200 placeholder:text-gray-600 outline-none focus:border-[#4ade80]";

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <input
        className={inputCls}
        type="text"
        placeholder="Seu nome"
        value={name}
        onChange={(e) => setName(e.target.value)}
        required
        maxLength={120}
      />
      <input
        className={inputCls}
        type="email"
        placeholder="Seu e-mail"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        required
        maxLength={160}
      />
      <textarea
        className={`${inputCls} min-h-[140px] resize-y`}
        placeholder="Sua mensagem"
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        required
        maxLength={5000}
      />
      <button
        type="submit"
        disabled={status === "sending"}
        className="rounded border border-[#22c55e] bg-[#22c55e]/10 px-5 py-2.5 text-sm font-bold text-[#4ade80] transition hover:bg-[#22c55e]/20 disabled:opacity-50"
      >
        {status === "sending" ? "Enviando..." : "Enviar mensagem"}
      </button>
      {status === "ok" && (
        <p className="text-sm text-[#4ade80]">
          ✓ Mensagem enviada! Obrigado pelo contato.
        </p>
      )}
      {status === "error" && (
        <p className="text-sm text-red-400">
          Não foi possível enviar. Tente novamente em instantes.
        </p>
      )}
    </form>
  );
}
