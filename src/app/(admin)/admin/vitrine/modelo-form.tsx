"use client";

import { useActionState, useEffect, useState } from "react";
import { NICHOS } from "@/lib/vitrine-nichos";
import type { FormState } from "./actions";

const inputClass =
  "w-full rounded-lg border border-border bg-surface-2 px-3.5 py-2.5 text-sm text-foreground outline-none focus:border-primary";

type Defaults = {
  slug: string;
  title: string;
  niche: string;
  description: string;
  demo_url: string;
  price_hint: string | null;
  notes: string | null;
  highlight: boolean;
  active: boolean;
  sort_order: number;
};

export function ModeloForm({
  action,
  defaultValues,
  onSaved,
}: {
  action: (state: FormState, formData: FormData) => Promise<FormState>;
  defaultValues?: Defaults;
  onSaved?: () => void;
}) {
  const [state, formAction, pending] = useActionState(action, undefined);
  const [slug, setSlug] = useState(defaultValues?.slug ?? "");
  const [demoUrl, setDemoUrl] = useState(defaultValues?.demo_url ?? "");
  const [demoUrlTocada, setDemoUrlTocada] = useState(Boolean(defaultValues));

  useEffect(() => {
    if (state?.success) onSaved?.();
  }, [state?.success, onSaved]);

  function onSlugChange(valor: string) {
    const limpo = valor.toLowerCase().replace(/[^a-z0-9-]/g, "-");
    setSlug(limpo);
    if (!demoUrlTocada) setDemoUrl(limpo ? `https://uberdesigner.ai/t/${limpo}` : "");
  }

  return (
    <form action={formAction} className="max-h-[70vh] space-y-4 overflow-y-auto pr-1">
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-foreground">Slug (uberdesigner.ai/t/...)</label>
          <input name="slug" required value={slug} onChange={(e) => onSlugChange(e.target.value)} className={inputClass} />
        </div>
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-foreground">Nome comercial</label>
          <input name="title" required defaultValue={defaultValues?.title} className={inputClass} />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-foreground">Nicho</label>
          <select name="niche" required defaultValue={defaultValues?.niche ?? ""} className={inputClass}>
            <option value="" disabled>
              Selecione...
            </option>
            {NICHOS.map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-foreground">Link da demonstração</label>
          <input
            name="demoUrl"
            required
            value={demoUrl}
            onChange={(e) => {
              setDemoUrlTocada(true);
              setDemoUrl(e.target.value);
            }}
            className={inputClass}
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-semibold text-foreground">Descrição comercial</label>
        <textarea name="description" rows={2} defaultValue={defaultValues?.description} className={inputClass} />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-foreground">Preço sugerido</label>
          <input name="priceHint" placeholder="a partir de R$ 3.500" defaultValue={defaultValues?.price_hint ?? ""} className={inputClass} />
        </div>
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-foreground">Ordem</label>
          <input type="number" name="sortOrder" defaultValue={defaultValues?.sort_order ?? 0} className={inputClass} />
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-semibold text-foreground">Observações internas (não aparece pro cliente)</label>
        <textarea name="notes" rows={2} defaultValue={defaultValues?.notes ?? ""} className={inputClass} />
      </div>

      <div className="flex gap-5">
        <label className="flex items-center gap-2 text-sm text-foreground">
          <input type="checkbox" name="highlight" defaultChecked={defaultValues?.highlight ?? false} className="h-4 w-4 rounded border-border" />
          Destaque
        </label>
        <label className="flex items-center gap-2 text-sm text-foreground">
          <input type="checkbox" name="active" defaultChecked={defaultValues?.active ?? true} className="h-4 w-4 rounded border-border" />
          Ativo
        </label>
      </div>

      {state?.error && <p className="text-sm text-red-400">{state.error}</p>}
      {state?.success && <p className="text-sm text-green-400">{state.success}</p>}

      <button
        type="submit"
        disabled={pending}
        className="btn-glossy w-full rounded-lg py-2.5 text-sm font-bold text-primary-foreground disabled:opacity-50"
      >
        {pending ? "Salvando..." : "Salvar"}
      </button>
    </form>
  );
}
