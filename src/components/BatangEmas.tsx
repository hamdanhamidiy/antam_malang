'use client';

import { useEffect, useRef } from 'react';
import type { Batang } from '@/lib/batang3d';
import { useToko } from './Toko';

/** Kanvas 3D selebar layar. Three.js baru dimuat setelah teks halaman tampil. */
export default function BatangEmas({ qr }: { qr: string }) {
  const kanvas = useRef<HTMLCanvasElement>(null);
  const batang = useRef<Batang | null>(null);
  const { gram, langkah } = useToko();
  const terkini = useRef({ gram, langkah });
  terkini.current = { gram, langkah };

  useEffect(() => {
    let hidup = true;
    const mulai = async () => {
      try {
        const [{ buatBatang }] = await Promise.all([import('@/lib/batang3d'), document.fonts.ready]);
        if (!hidup || !kanvas.current) return;
        batang.current = buatBatang(kanvas.current, {
          gram: terkini.current.gram,
          qr,
          siap: () => document.documentElement.classList.add('tiga-d'),
        });
        batang.current.setGram(terkini.current.gram);
        batang.current.setLangkah(terkini.current.langkah);
      } catch {
        // Tanpa WebGL halaman tetap utuh: gambar diam di hero dan panggung harga tetap tampil.
      }
    };
    const jeda = window.setTimeout(mulai, 120);
    return () => {
      hidup = false;
      window.clearTimeout(jeda);
      batang.current?.dispose();
      batang.current = null;
      document.documentElement.classList.remove('tiga-d');
    };
  }, [qr]);

  useEffect(() => batang.current?.setGram(gram), [gram]);
  useEffect(() => batang.current?.setLangkah(langkah), [langkah]);

  return <canvas ref={kanvas} className="kanvas-emas" aria-hidden="true" />;
}
