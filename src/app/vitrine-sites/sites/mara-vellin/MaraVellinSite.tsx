import { Geist } from "next/font/google";
import { photos, site, thumb } from "./content";
import s from "./MaraVellinSite.module.css";

const geist = Geist({ subsets: ["latin"], weight: ["300", "400"], variable: "--font-geist" });

// Versao simplificada do template "mara-vellin": mantem as 28 fotos reais e
// as legendas num grid estatico, sem a esfera 3D que vira grade sob vidro
// curvo do prompt original.
export function MaraVellinSite() {
  return (
    <div className={`${s.root} ${geist.variable}`}>
      <header className={s.header}>
        <span className={s.logo}>{site.name}</span>
        <span className={s.role}>{site.role}</span>
        <a className={s.mail} href={`mailto:${site.email}`}>
          {site.email}
        </a>
      </header>

      <p className={s.about}>{site.about}</p>

      <main className={s.grid}>
        {photos.map((photo) => (
          <figure key={photo.n} className={s.card}>
            {/* eslint-disable-next-line @next/next/no-img-element -- foto real do template, vinda do Storage */}
            <img src={thumb(photo.n)} alt={photo.title} className={s.photo} />
            <figcaption>
              <span className={s.title}>{photo.title}</span>
              <span className={s.meta}>
                {photo.series} · {photo.place} · {photo.year}
              </span>
              <span className={s.text}>{photo.text}</span>
            </figcaption>
          </figure>
        ))}
      </main>

      <footer className={s.footer}>
        <div className={s.social}>
          {site.social.map((item) => (
            <a key={item.label} href={item.href}>
              {item.label}
            </a>
          ))}
        </div>
        <span>{photos.length} fotografias</span>
      </footer>
    </div>
  );
}
