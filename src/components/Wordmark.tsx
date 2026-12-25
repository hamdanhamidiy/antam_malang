'use client';

import { useEffect, useRef } from 'react';

/** Nama toko selebar layar di kaki halaman. */
export default function Wordmark({ teks }: { teks: string }) {
  const luar = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = luar.current;
    const isi = el?.firstElementChild as HTMLElement | null;
    if (!el || !isi) return;
    const pas = () => {
      isi.style.fontSize = '100px';
      isi.style.fontSize = `${(100 * el.clientWidth) / isi.offsetWidth * 0.985}px`;
    };
    const ro = new ResizeObserver(pas);
    ro.observe(el);
    document.fonts.ready.then(pas);
    return () => ro.disconnect();
  }, []);
  return (
    <div ref={luar} className="wordmark" aria-hidden="true">
      <span>{teks}</span>
    </div>
  );
}
