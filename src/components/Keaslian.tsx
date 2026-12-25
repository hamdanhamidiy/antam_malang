'use client';

import { useEffect, useRef, useState } from 'react';
import { useToko } from './Toko';

const LANGKAH = [
  {
    judul: 'Kemasan masih utuh',
    isi: 'Batangan Antam keluaran baru disegel di dalam kartu CertiCard. Lihat tepinya: tidak terbuka, tidak sobek, tidak ada bekas lem. Kartu ini sekaligus sertifikatnya, jadi jangan dibuka.',
  },
  {
    judul: 'Pindai kode di belakang',
    isi: 'Unduh aplikasi CertiEye dari Play Store atau App Store, lalu pindai kode QR di belakang kartu. Kalau asli, layarnya menampilkan AUTHENTICATED. Pakai ponsel Anda sendiri, bukan ponsel penjual.',
  },
  {
    judul: 'Cocokkan tulisannya',
    isi: 'Berat, kadar 999.9, dan nomor seri harus sama antara batangan, kartu, dan hasil pindai. Ada yang berbeda? Jangan dibayar.',
  },
];

export default function Keaslian() {
  const wadah = useRef<HTMLDivElement>(null);
  const { setLangkah } = useToko();
  const [aktif, setAktif] = useState(0);

  useEffect(() => {
    const el = wadah.current;
    if (!el) return;
    let id = 0;
    const hitung = () => {
      id = 0;
      const r = el.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (window.innerHeight * 0.55 - r.top) / r.height));
      setLangkah(Math.round(p * 500) / 500);
      setAktif(Math.min(2, Math.floor(p * 3)));
    };
    const gulir = () => {
      if (!id) id = requestAnimationFrame(hitung);
    };
    hitung();
    window.addEventListener('scroll', gulir, { passive: true });
    window.addEventListener('resize', gulir);
    return () => {
      cancelAnimationFrame(id);
      window.removeEventListener('scroll', gulir);
      window.removeEventListener('resize', gulir);
    };
  }, [setLangkah]);

  return (
    <section id="keaslian" className="gelap cek" data-buka>
      <div className="wadah">
        <div className="lapis cek-kepala">
          <h2 data-a="baris">Tiga hal yang Anda cek sebelum membayar.</h2>
        </div>
        <div className="cek-grid">
          <div className="cek-panggung">
            <div data-batang="cek" className="cek-batang">
              <span className="siluet" aria-hidden="true">
                999.9
              </span>
            </div>
          </div>
          <div ref={wadah} className="lapis langkah">
            {LANGKAH.map((l, i) => (
              <article key={l.judul} className={aktif === i ? 'aktif' : ''}>
                <span className="nomor" aria-hidden="true">
                  {i + 1}
                </span>
                <h3>{l.judul}</h3>
                <p>{l.isi}</p>
              </article>
            ))}
          </div>
        </div>
        <p className="lapis cek-kaki">
          CertiEye hanya untuk batangan berkemasan CertiCard yang kodenya masih terbaca. Untuk kemasan lama, periksa di Butik Emas Logam Mulia. Gambar 3D di halaman ini ilustrasi, bukan foto produk.
        </p>
      </div>
    </section>
  );
}
