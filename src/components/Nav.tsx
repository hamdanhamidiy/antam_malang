'use client';

import { useEffect, useRef, useState } from 'react';
import { Tanda } from './Ikon';

const TAUTAN = [
  ['#harga', 'Harga'],
  ['#keaslian', 'Cek keaslian'],
  ['#akad', 'Akad'],
  ['#jual-kembali', 'Jual kembali'],
  ['#tanya', 'Tanya jawab'],
];

export default function Nav() {
  const [buka, setBuka] = useState(false);
  const [isi, setIsi] = useState(false);
  const [pergi, setPergi] = useState(false);
  const tombol = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    let lama = window.scrollY;
    const gulir = () => {
      const y = window.scrollY;
      setIsi(y > 24);
      if (Math.abs(y - lama) > 6) {
        setPergi(y > lama && y > 500);
        lama = y;
      }
    };
    gulir();
    window.addEventListener('scroll', gulir, { passive: true });
    return () => window.removeEventListener('scroll', gulir);
  }, []);

  useEffect(() => {
    if (!buka) return;
    const tutup = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setBuka(false);
      tombol.current?.focus();
    };
    window.addEventListener('keydown', tutup);
    return () => window.removeEventListener('keydown', tutup);
  }, [buka]);

  return (
    <header className={`nav${isi || buka ? ' isi' : ''}${pergi && !buka ? ' pergi' : ''}`}>
      <div className="wadah nav-dalam">
        <a href="#atas" className="merek" onClick={() => setBuka(false)}>
          <Tanda />
          Antam Malang
        </a>
        <nav id="menu" className={buka ? 'menu buka' : 'menu'} aria-label="Utama">
          {TAUTAN.map(([href, teks]) => (
            <a key={href} href={href} onClick={() => setBuka(false)}>
              {teks}
            </a>
          ))}
        </nav>
        <a href="#pesan" className="btn kecil" onClick={() => setBuka(false)}>
          Pesan emas
        </a>
        <button ref={tombol} type="button" className="burger" aria-expanded={buka} aria-controls="menu" aria-label={buka ? 'Tutup menu' : 'Buka menu'} onClick={() => setBuka(!buka)}>
          <span />
          <span />
        </button>
      </div>
    </header>
  );
}
