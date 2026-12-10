import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Diogo Martins — Desenvolvedor & Finanças",
  description:
    "Diogo da Silva Martins — desenvolvedor de sistemas e profissional de finanças (FP&A e controladoria). Projetos, Diário de bordo e contato.",
  metadataBase: new URL("https://diogosmartins.dev.br"),
  openGraph: {
    title: "Diogo Martins — Desenvolvedor & Finanças",
    description:
      "Desenvolvedor de sistemas e profissional de finanças (FP&A e controladoria).",
    url: "https://diogosmartins.dev.br",
    siteName: "Diogo Martins",
    locale: "pt_BR",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body className="bg-[#070b07] text-gray-300 antialiased">
        {children}
      </body>
    </html>
  );
}
