import { SITE } from "./content";

export function Header({ variant }: { variant: "hero" | "content" }) {
  const content = variant === "content";
  return (
    <header className={`site-header site-header--${variant}`} {...(content ? { "data-content-header": "" } : {})}>
      <a
        className="site-header__logo"
        href="#"
        aria-label={content ? SITE.topLabel : SITE.homeLabel}
        {...(content ? { "data-scroll-top": "" } : {})}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- svg estatico do template, fora do dominio configurado no next/image */}
        <img src={SITE.logoSrc} width="78.7188" height="16" alt={SITE.logoAlt} />
      </a>
      <nav className="site-header__nav" aria-label={SITE.navLabel}>
        {SITE.nav.map((n) => (
          <a key={n.href} className="nav-link" href={n.href}>
            {n.label}
          </a>
        ))}
      </nav>
    </header>
  );
}
