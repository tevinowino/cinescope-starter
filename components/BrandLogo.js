// components/BrandLogo.js
//
// Synox brand emblem (matching `app/icon.svg` and `app/favicon.ico`) paired
// with the sculpted `SYNOX` wordmark using the `--font-logo` (`Klaxon`) token.

export function BrandMark({ className = "size-8" }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <rect
        x="1"
        y="1"
        width="30"
        height="30"
        rx="8"
        fill="#0b1322"
        stroke="#0ea5e9"
        strokeWidth="1.5"
      />
      <polygon points="9.5,8 23.5,16 17.5,16 9.5,11.4" fill="#38bdf8" />
      <polygon points="9.5,24 23.5,16 17.5,16 9.5,20.6" fill="#0ea5e9" />
      <polygon points="11,13 16.8,16 11,19" fill="#ffffff" />
    </svg>
  );
}

export default function BrandLogo() {
  return (
    <span className="group inline-flex items-center gap-2.5 select-none">
      <BrandMark className="size-8 shrink-0 transition-transform duration-200 group-hover:scale-105" />
      <span className="font-logo text-[24px] font-normal uppercase leading-none tracking-[0.12em]">
        <span className="text-white">syn</span>
        <span className="text-brand">ox</span>
      </span>
    </span>
  );
}
