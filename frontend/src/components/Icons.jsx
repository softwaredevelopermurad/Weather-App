// 📁 frontend/src/components/Icons.jsx

// ============================================================
//  İKONLAR (SVG)
// ------------------------------------------------------------
//  Hamısı 24×24 şəbəkədə, xətt qalınlığı eynidir, rəngi currentColor-dan
//  götürür (yəni yanındakı mətnin rəngi ilə eyni olur).
//  aria-hidden — ikon yalnız vizualdır, mənanı yanındakı mətn və ya
//  düymənin aria-label-i verir.
//
//  İstifadə:  <SearchIcon className="size-5" />
// ============================================================

// Ümumi çərçivə: hər ikon yalnız öz xətlərini (children) verir
function Svg({ children, className = "size-5", ...props }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      {children}
    </svg>
  );
}

// Loqo: buludun arxasından çıxan günəş
export function LogoIcon(props) {
  return (
    <Svg {...props}>
      <circle cx="9.5" cy="9.5" r="4" />
      <path d="M9.5 2.5v1.2M3.7 5.2l.9.9M2.5 9.5h1.2M15.3 5.2l-.9.9" />
      <path
        d="M10 20.5h8a3.5 3.5 0 0 0 .4-6.98 5 5 0 0 0-9.4 1.6A2.75 2.75 0 0 0 10 20.5z"
        fill="currentColor"
        stroke="none"
      />
    </Svg>
  );
}

export function SearchIcon(props) {
  return (
    <Svg {...props}>
      <circle cx="11" cy="11" r="6.5" />
      <path d="m20 20-4.4-4.4" />
    </Svg>
  );
}

export function CloseIcon(props) {
  return (
    <Svg {...props}>
      <path d="M6.5 6.5l11 11M17.5 6.5l-11 11" />
    </Svg>
  );
}

// Son axtarışlar (saat)
export function ClockIcon(props) {
  return (
    <Svg {...props}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3 2" />
    </Svg>
  );
}

// Yenilə: iki ox dairəvi
export function RefreshIcon(props) {
  return (
    <Svg {...props}>
      <path d="M4.5 11a7.5 7.5 0 0 1 13-4.2L19.5 9" />
      <path d="M19.5 4v5h-5" />
      <path d="M19.5 13a7.5 7.5 0 0 1-13 4.2L4.5 15" />
      <path d="M4.5 20v-5h5" />
    </Svg>
  );
}

// Xəta: dairə içində nida
export function AlertIcon(props) {
  return (
    <Svg {...props}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7.5v5.5M12 16.4v.1" />
    </Svg>
  );
}

export function ChevronLeftIcon(props) {
  return (
    <Svg {...props}>
      <path d="m14.5 6-6 6 6 6" />
    </Svg>
  );
}

export function ChevronRightIcon(props) {
  return (
    <Svg {...props}>
      <path d="m9.5 6 6 6-6 6" />
    </Svg>
  );
}

// Yuxarı baxan ox — külək istiqaməti üçün style ilə fırladılır
export function ArrowIcon(props) {
  return (
    <Svg {...props}>
      <path d="M12 19V5M6.5 10.5 12 5l5.5 5.5" />
    </Svg>
  );
}

// ---------- Ətraflı məlumat ikonları ----------

export function DropletIcon(props) {
  return (
    <Svg {...props}>
      <path d="M12 3.5c3 3.6 5.5 6.9 5.5 10a5.5 5.5 0 0 1-11 0c0-3.1 2.5-6.4 5.5-10z" />
    </Svg>
  );
}

export function WindIcon(props) {
  return (
    <Svg {...props}>
      <path d="M3 8.5h10a2.5 2.5 0 1 0-2.5-2.5" />
      <path d="M3 12.5h15a2.5 2.5 0 1 1-2.5 2.5" />
      <path d="M3 16.5h7" />
    </Svg>
  );
}

export function GaugeIcon(props) {
  return (
    <Svg {...props}>
      <path d="M4.3 17.5a9 9 0 1 1 15.4 0" />
      <path d="m12 13.5 3.5-4" />
      <circle cx="12" cy="13.5" r="1.25" />
    </Svg>
  );
}

export function EyeIcon(props) {
  return (
    <Svg {...props}>
      <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" />
      <circle cx="12" cy="12" r="2.75" />
    </Svg>
  );
}

export function CloudIcon(props) {
  return (
    <Svg {...props}>
      <path d="M7.5 18.5h9.5a4 4 0 0 0 .5-7.97 5.5 5.5 0 0 0-10.6 1.5A3.25 3.25 0 0 0 7.5 18.5z" />
    </Svg>
  );
}

export function SunriseIcon(props) {
  return (
    <Svg {...props}>
      <path d="M3 19h18M7 19a5 5 0 0 1 10 0" />
      <path d="M12 3.5v6M9.5 6 12 3.5 14.5 6" />
      <path d="m5.6 12.6-1.2-1.2M18.4 12.6l1.2-1.2" />
    </Svg>
  );
}

export function SunsetIcon(props) {
  return (
    <Svg {...props}>
      <path d="M3 19h18M7 19a5 5 0 0 1 10 0" />
      <path d="M12 3.5v6M9.5 7 12 9.5 14.5 7" />
      <path d="m5.6 12.6-1.2-1.2M18.4 12.6l1.2-1.2" />
    </Svg>
  );
}