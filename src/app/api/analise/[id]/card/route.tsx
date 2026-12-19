import { ImageResponse } from "next/og";
import { getAnalise } from "@/lib/data/analise-perfil";

// Imagem (1080x1920, formato Stories) da analise, preta e dourada, para mandar ao cliente no WhatsApp.
// So abre para quem pode ver a analise (RLS da tabela analises_perfil).
const OURO = "#D8AE5C";
const COR = { bom: "#4CC26B", medio: "#E8B73A", ruim: "#E5484D" } as const;
const n = (v: number | null | undefined) => (v === null || v === undefined ? "—" : Math.round(v).toLocaleString("pt-BR"));
const pct = (v: number | null | undefined) => (v === null || v === undefined ? "—" : `${v.toFixed(1).replace(".", ",")}%`);

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const a = await getAnalise(id);
  if (!a) return new Response("não encontrado", { status: 404 });
  const comPacote = new URL(req.url).searchParams.get("pacote") !== "0";
  const res = a.resultado;
  const corNota = res.nota >= 75 ? COR.bom : res.nota >= 50 ? COR.medio : COR.ruim;
  const user = `@${a.usuario}`;

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", background: "linear-gradient(180deg,#141008 0%,#050505 45%,#050505 100%)", color: "#fff", padding: "90px 80px", fontFamily: "sans-serif" }}>
        <div style={{ display: "flex", fontSize: 30, letterSpacing: 10, color: OURO, fontWeight: 700 }}>ANÁLISE DE PERFIL · WECARE</div>
        <div style={{ display: "flex", fontSize: user.length > 18 ? 64 : 84, fontWeight: 800, marginTop: 24, color: OURO }}>{user}</div>
        <div style={{ display: "flex", alignItems: "center", marginTop: 50 }}>
          <div style={{ display: "flex", width: 300, height: 300, borderRadius: 150, border: `18px solid ${corNota}`, alignItems: "center", justifyContent: "center", flexDirection: "column" }}>
            <div style={{ display: "flex", fontSize: 120, fontWeight: 800 }}>{res.nota}</div>
            <div style={{ display: "flex", fontSize: 30, color: "#aaa" }}>de 100</div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", marginLeft: 60, flex: 1 }}>
            <div style={{ display: "flex", fontSize: 44, fontWeight: 800 }}>{res.nivel}</div>
            <div style={{ display: "flex", fontSize: 30, color: "#bbb", marginTop: 16 }}>{n(res.numeros.seguidores)} seguidores</div>
            <div style={{ display: "flex", fontSize: 30, color: "#bbb", marginTop: 8 }}>{n(res.numeros.media_views)} views por Reels</div>
            <div style={{ display: "flex", fontSize: 30, color: "#bbb", marginTop: 8 }}>Engajamento {pct(res.numeros.engajamento_pct)}</div>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", marginTop: 60 }}>
          {res.pilares.map((p) => (
            <div key={p.id} style={{ display: "flex", flexDirection: "column", marginBottom: 26 }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 34, fontWeight: 700 }}>
                <span>{p.nome}</span>
                <span>{p.nota}/{p.max}</span>
              </div>
              <div style={{ display: "flex", height: 18, borderRadius: 9, background: "#222", marginTop: 10 }}>
                <div style={{ display: "flex", width: `${(p.nota / p.max) * 100}%`, height: 18, borderRadius: 9, background: COR[p.status] }} />
              </div>
            </div>
          ))}
        </div>

        <div style={{ display: "flex", flexDirection: "column", marginTop: 20 }}>
          <div style={{ display: "flex", fontSize: 30, letterSpacing: 6, color: "#E2605B", fontWeight: 800 }}>O QUE TRABALHAR NO PERFIL</div>
          {res.recomendacoes.slice(0, 3).map((r, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", marginTop: 22 }}>
              <div style={{ display: "flex", width: 56, height: 56, borderRadius: 28, background: OURO, color: "#000", fontSize: 30, fontWeight: 800, alignItems: "center", justifyContent: "center", marginRight: 24 }}>{i + 1}</div>
              <div style={{ display: "flex", fontSize: 38, fontWeight: 700, flex: 1 }}>{r.titulo}</div>
            </div>
          ))}
        </div>

        <div style={{ display: "flex", flex: 1 }} />
        {comPacote && (
          <div style={{ display: "flex", flexDirection: "column", borderRadius: 28, border: `3px solid ${OURO}`, padding: "30px 40px", background: "#120e06" }}>
            <div style={{ display: "flex", fontSize: 24, letterSpacing: 6, color: OURO, fontWeight: 700 }}>RECOMENDADO PARA O SEU PERFIL</div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 12 }}>
              <div style={{ display: "flex", fontSize: 46, fontWeight: 800 }}>{res.pacote.nome}</div>
              <div style={{ display: "flex", fontSize: 54, fontWeight: 800, color: OURO }}>R$ {res.pacote.preco},00</div>
            </div>
          </div>
        )}
        <div style={{ display: "flex", justifyContent: "center", fontSize: 24, color: "#888", marginTop: 30 }}>
          Agência WeCare · 10 anos de mercado · CNPJ 26.356.036/0001-04
        </div>
      </div>
    ),
    { width: 1080, height: 1920 }
  );
}
