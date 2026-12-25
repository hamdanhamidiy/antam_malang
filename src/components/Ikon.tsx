type P = { className?: string };

export const Panah = (p: P) => (
  <svg {...p} width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M3 9h12M10 4l5 5-5 5" />
  </svg>
);
export const Centang = (p: P) => (
  <svg {...p} width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M3.5 9.5 7.2 13l7.3-8" />
  </svg>
);
/** Tanda toko: batangan bersudut bulat dengan garis pantul. */
export const Tanda = (p: P) => (
  <svg {...p} width="30" height="30" viewBox="0 0 32 32" aria-hidden="true">
    <rect width="32" height="32" rx="8" fill="#0c2f23" />
    <rect x="10" y="6" width="12" height="20" rx="2.4" fill="#e9b53a" />
    <path d="M10 19.5 22 10v5.2L10 24.6z" fill="#fff3cf" opacity=".85" />
  </svg>
);
