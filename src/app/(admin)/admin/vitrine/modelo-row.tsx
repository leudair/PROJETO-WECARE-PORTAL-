"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Modal } from "@/components/modal";
import { isVitrineSitesUrl } from "@/lib/vitrine-sites-hosts";
import { alternarCampoAction, atualizarModeloAction, enviarCapaAction, excluirModeloAction } from "./actions";
import { ModeloForm } from "./modelo-form";

type Modelo = {
  id: string;
  slug: string;
  title: string;
  niche: string;
  description: string;
  demo_url: string;
  image_url: string | null;
  price_hint: string | null;
  notes: string | null;
  highlight: boolean;
  active: boolean;
  sort_order: number;
};

export function ModeloRow({ modelo }: { modelo: Modelo }) {
  const [editando, setEditando] = useState(false);
  const [carregando, setCarregando] = useState(false);
  const [copiado, setCopiado] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const editarAction = atualizarModeloAction.bind(null, modelo.id);

  async function copiarLink() {
    try {
      const link = isVitrineSitesUrl(modelo.demo_url) ? modelo.demo_url : `https://portalwecare.com.br/demo/${modelo.slug}`;
      await navigator.clipboard.writeText(link);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2000);
    } catch {
      // clipboard indisponivel — ignora
    }
  }

  async function alternar(campo: "active" | "highlight", valor: boolean) {
    setCarregando(true);
    try {
      await alternarCampoAction(modelo.id, campo, valor);
      router.refresh();
    } finally {
      setCarregando(false);
    }
  }

  async function trocarCapa(file: File) {
    setCarregando(true);
    try {
      const formData = new FormData();
      formData.set("file", file);
      await enviarCapaAction(modelo.id, formData);
      router.refresh();
    } catch (e) {
      alert(e instanceof Error ? e.message : "Não foi possível enviar a imagem.");
    } finally {
      setCarregando(false);
    }
  }

  async function excluir() {
    if (!confirm(`Excluir o modelo "${modelo.title}"? Não tem como desfazer.`)) return;
    setCarregando(true);
    try {
      await excluirModeloAction(modelo.id);
      router.refresh();
    } finally {
      setCarregando(false);
    }
  }

  return (
    <tr className="border-t border-border hover:bg-surface-2/60">
      <td className="px-5 py-3">
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          disabled={carregando}
          className="flex h-12 w-20 items-center justify-center overflow-hidden rounded-lg border border-border bg-surface-2 text-[10px] text-muted hover:border-primary disabled:opacity-50"
          title="Trocar capa"
        >
          {modelo.image_url ? (
            // eslint-disable-next-line @next/next/no-img-element -- capa vem de URL publica do Supabase Storage, fora do dominio configurado no next/image
            <img src={modelo.image_url} alt={modelo.title} className="h-full w-full object-cover" />
          ) : (
            "+ capa"
          )}
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) trocarCapa(file);
            e.target.value = "";
          }}
        />
      </td>
      <td className="px-5 py-3 font-medium text-foreground">
        {modelo.title}
        <p className="text-xs font-normal text-muted">{modelo.slug}</p>
      </td>
      <td className="px-5 py-3 text-muted">{modelo.niche}</td>
      <td className="px-5 py-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => alternar("active", !modelo.active)}
            disabled={carregando}
            className={`rounded-full px-2.5 py-1 text-xs font-semibold ${modelo.active ? "bg-green-500/15 text-green-400" : "bg-surface-2 text-muted"}`}
          >
            {modelo.active ? "Ativo" : "Inativo"}
          </button>
          <button
            type="button"
            onClick={copiarLink}
            title="Copiar link de demonstração pro cliente"
            className="rounded-lg border border-border px-2 py-1 text-xs font-medium text-muted hover:bg-surface-2 hover:text-foreground"
          >
            {copiado ? "Copiado!" : "Copiar link"}
          </button>
        </div>
      </td>
      <td className="px-5 py-3">
        <button
          type="button"
          onClick={() => alternar("highlight", !modelo.highlight)}
          disabled={carregando}
          className={`rounded-full px-2.5 py-1 text-xs font-semibold ${modelo.highlight ? "bg-gradient-to-r from-[#e8ce7a] to-[#c9a227] text-black" : "bg-surface-2 text-muted"}`}
        >
          {modelo.highlight ? "Destaque" : "—"}
        </button>
      </td>
      <td className="px-5 py-3 text-right text-xs">
        <div className="flex items-center justify-end gap-3">
          <button type="button" onClick={() => setEditando(true)} className="font-medium text-primary hover:underline">
            Editar
          </button>
          <button type="button" onClick={excluir} disabled={carregando} className="font-medium text-red-400 hover:underline disabled:opacity-50">
            Excluir
          </button>
        </div>
      </td>

      {editando && (
        <Modal open={editando} onClose={() => setEditando(false)} title="Editar modelo">
          <ModeloForm
            action={editarAction}
            defaultValues={modelo}
            onSaved={() => {
              setEditando(false);
              router.refresh();
            }}
          />
        </Modal>
      )}
    </tr>
  );
}
