"use client";

import Link from "next/link";
import { useState } from "react";

export function BotoesEntrega({
  id,
  base,
  usuario,
  comPacote,
}: {
  id: string;
  base: string;
  usuario: string;
  comPacote: boolean;
}) {
  const [copiado, setCopiado] = useState(false);
  const q = comPacote ? "" : "?pacote=0";
  const botao =
    "rounded-lg border border-border px-3 py-2 text-xs font-semibold text-foreground hover:border-primary hover:text-primary";
  return (
    <div className="flex flex-wrap gap-2">
      <a href={`/api/analise/${id}/card${q}`} download={`analise-${usuario}.png`} className={botao}>
        Baixar imagem
      </a>
      <a href={`/analise/${id}/pdf${q}`} target="_blank" rel="noopener noreferrer" className={botao}>
        Baixar PDF
      </a>
      <button
        type="button"
        className={botao}
        onClick={async () => {
          const el = document.getElementById("texto-analise");
          await navigator.clipboard.writeText(el?.textContent ?? "");
          setCopiado(true);
          setTimeout(() => setCopiado(false), 2000);
        }}
      >
        {copiado ? "Copiado!" : "Copiar texto"}
      </button>
      <Link href={`${base}/${id}${comPacote ? "?pacote=0" : ""}`} className={botao}>
        {comPacote ? "Esconder pacote" : "Mostrar pacote"}
      </Link>
    </div>
  );
}
