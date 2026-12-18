import { Geist } from "next/font/google";
import { photoUrl, photos, site } from "./content";
import s from "./EmilOstrevSite.module.css";

const geist = Geist({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-geist" });

// Versao simplificada do template "emil-ostrev": mantem as 30 fotos reais em
// grade estatica com local/data/equipamento, sem a helice 3D em three.js que
// gira e aproxima ao arrastar/rolar do prompt original.
export function EmilOstrevSite() {
  return (
    <div className={`${s.root} ${geist.variable}`}>
      <header className={s.header}>
        <div>
          <span className={s.logo}>{site.name}</span>
          <span className={s.tagline}>{site.tagline}</span>
        </div>
        <a className={s.cta} href={`mailto:${site.email}`}>
          {site.contactLabel}
        </a>
      </header>

      <p className={s.note}>
        {site.contactNote} <span className={s.years}>{site.years}</span>
      </p>

      <main className={s.grid}>
        {photos.map((photo) => (
          <figure key={photo.n} className={s.card}>
            {/* eslint-disable-next-line @next/next/no-img-element -- foto real do template, vinda do Storage */}
            <img src={photoUrl(photo.n)} alt={photo.title} className={s.photo} />
            <figcaption>
              <span className={s.index}>{photo.n}</span>
              <span className={s.title}>{photo.title}</span>
              <span className={s.meta}>
                {photo.place} · {photo.date}
              </span>
              <span className={s.meta}>
                {photo.cam} · {photo.fl}
              </span>
            </figcaption>
          </figure>
        ))}
      </main>

      <footer className={s.footer}>
        <span>{photos.length} fotografias</span>
        <span>{site.name} — demonstração de site, não é um fotógrafo de verdade.</span>
      </footer>
    </div>
  );
}
