import { Inter, Oswald } from "next/font/google";
import { assets, site } from "./content";
import s from "./CrystalAgencySite.module.css";

const oswald = Oswald({ subsets: ["latin"], weight: "500", variable: "--font-display" });
const inter = Inter({ subsets: ["latin"], weight: ["400", "600"], variable: "--font-text" });

// Versao simplificada do template "crystal-agency": mantem o texto, as
// cores vermelho/preto e a imagem real do lirio de cristal, sem os dois
// shaders WebGL (a pena de vidro acendendo, o lirio virando wireframe) nem
// a cortina animada do prompt original. A fonte Galgo (paga) e trocada por
// uma condensada equivalente do Google Fonts.
export function CrystalAgencySite() {
  return (
    <div className={`${s.root} ${oswald.variable} ${inter.variable}`}>
      <section className={s.intro}>
        <h1 className={s.wordmark}>{site.wordmark}</h1>
      </section>

      <main className={s.home}>
        <div className={s.layout}>
          {/* eslint-disable-next-line @next/next/no-img-element -- logo vetorial do template, vinda do Storage */}
          <img src={assets.logo} alt={site.name} className={s.mark} />
          <span className={s.about}>{site.nav.about}</span>
          <span className={s.works}>{site.nav.works}</span>
          <span className={s.contact}>{site.nav.contact}</span>
          <p className={s.introText}>
            {site.intro.map((line, i) => (
              <span key={line} style={{ marginLeft: i > 0 ? `${i * 3}vw` : 0 }}>
                {line}
              </span>
            ))}
          </p>
          <div className={s.flower}>
            {/* eslint-disable-next-line @next/next/no-img-element -- imagem do template, vinda do Storage */}
            <img src={assets.lily} alt="Lírio de cristal facetado" />
          </div>
          <p className={s.place}>{site.place}</p>
          <strong className={s.word}>{site.wordmark}</strong>
        </div>
      </main>
    </div>
  );
}
