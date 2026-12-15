import s from "./MeluneSite.module.css";

// Cinco aneis pontilhados, do lilas ao dourado — copiado quase ao pe da letra
// do prompt original (so SVG, sem WebGL por tras).
export function Rhythm() {
  return (
    <svg className={s.rhythm} viewBox="0 0 1440 350" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="rhythm-color" x1="0" y1="0" x2="0" y2="350" gradientUnits="userSpaceOnUse">
          <stop stopColor="#b6adff" />
          <stop offset=".35" stopColor="#b6adff" />
          <stop offset=".58" stopColor="#ff35e3" />
          <stop offset=".78" stopColor="#ff4e52" />
          <stop offset="1" stopColor="#ffb923" />
        </linearGradient>
      </defs>
      <g stroke="url(#rhythm-color)" strokeWidth="4" strokeLinecap="round" strokeDasharray=".1 18">
        {[163, 441, 719, 997, 1275].map((cx) => (
          <ellipse key={cx} cx={cx} cy="175" rx="156" ry="165" />
        ))}
      </g>
    </svg>
  );
}
