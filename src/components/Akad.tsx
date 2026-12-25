'use client';

import { useRef, useState } from 'react';
import { useToko, type Cara } from './Toko';

type Arah = 'kiri' | 'kanan' | 'tukar' | 'sepakat';
interface Isi {
  id: Cara;
  tab: string;
  judul: string;
  isi: string;
  lawan: string;
  alur: { arah: Arah; benda: string; teks: string }[];
}

const AKAD: Isi[] = [
  {
    id: 'cod',
    tab: 'Ketemu langsung',
    judul: 'Jual beli tunai',
    isi: 'Emas dan uang berpindah pada saat yang sama, di tempat yang disepakati. Tanpa uang muka.',
    lawan: 'Antam Malang',
    alur: [
      { arah: 'kiri', benda: 'Emas', teks: 'Emas diperlihatkan, Anda periksa dulu' },
      { arah: 'sepakat', benda: 'Ijab kabul', teks: 'Berat dan harga disebut jelas, kedua pihak setuju' },
      { arah: 'tukar', benda: 'Emas dan uang', teks: 'Diserahterimakan saat itu juga' },
    ],
  },
  {
    id: 'online',
    tab: 'Titip beli online',
    judul: 'Akad wakalah',
    isi: 'Wakalah artinya perwakilan. Anda memberi kuasa, lalu kami membelikan emas atas nama Anda.',
    lawan: 'Antam Malang',
    alur: [
      { arah: 'kanan', benda: 'Kuasa', teks: 'Anda menunjuk kami untuk membelikan, beratnya disepakati di depan' },
      { arah: 'sepakat', benda: 'Pembelian', teks: 'Kami membeli atas nama Anda, bukan untuk stok kami' },
      { arah: 'kiri', benda: 'Emas', teks: 'Emas diserahkan kepada Anda sebagai pemiliknya' },
    ],
  },
  {
    id: 'tukar',
    tab: 'Tukar tambah',
    judul: 'Dua akad terpisah',
    isi: 'Emas lama tidak ditukar langsung dengan emas baru. Dijual dulu sampai tuntas, baru Anda membeli lagi.',
    lawan: 'Antam Malang',
    alur: [
      { arah: 'tukar', benda: 'Emas lama dan uang', teks: 'Akad pertama: kami membeli emas lama Anda secara tunai' },
      { arah: 'sepakat', benda: 'Selesai', teks: 'Uangnya sudah menjadi milik Anda, boleh dibawa pulang' },
      { arah: 'tukar', benda: 'Uang dan emas baru', teks: 'Akad kedua: Anda membeli emas baru dengan harga hari itu' },
    ],
  },
];

export default function Akad() {
  const [aktif, setAktif] = useState(0);
  const { setCara } = useToko();
  const tab = useRef<(HTMLButtonElement | null)[]>([]);
  const a = AKAD[aktif];

  const pindah = (e: React.KeyboardEvent) => {
    const geser = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!geser) return;
    const n = (aktif + geser + AKAD.length) % AKAD.length;
    setAktif(n);
    tab.current[n]?.focus();
  };

  return (
    <section id="akad" className="akad">
      <div className="wadah">
        <div className="akad-kepala">
          <h2 data-a="baris">Akadnya jelas sebelum emasnya berpindah.</h2>
          <div className="tab" role="tablist" aria-label="Cara transaksi" onKeyDown={pindah} style={{ '--i': aktif } as React.CSSProperties}>
            {AKAD.map((x, i) => (
              <button
                key={x.id}
                ref={(el) => {
                  tab.current[i] = el;
                }}
                type="button"
                role="tab"
                id={`tab-${x.id}`}
                aria-selected={i === aktif}
                aria-controls="panel-akad"
                tabIndex={i === aktif ? 0 : -1}
                onClick={() => setAktif(i)}
              >
                {x.tab}
              </button>
            ))}
          </div>
        </div>
        <div className="akad-panel" id="panel-akad" role="tabpanel" aria-labelledby={`tab-${a.id}`} key={a.id}>
          <div className="akad-teks">
            <h3>{a.judul}</h3>
            <p>{a.isi}</p>
            <a href="#pesan" className="btn garis" onClick={() => setCara(a.id)}>
              Pesan dengan cara ini
            </a>
          </div>
          <div className="alur">
            <div className="pihak" aria-hidden="true">
              <span>Anda</span>
              <span>{a.lawan}</span>
            </div>
            <ol>
              {a.alur.map((l, i) => (
                <li key={l.teks} className={l.arah} style={{ '--n': i } as React.CSSProperties}>
                  <div className="lintasan" aria-hidden="true">
                    <b>{l.benda}</b>
                  </div>
                  <p>{l.teks}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
        <p className="akad-kaki">
          Soal emas yang dibayar bertahap, Fatwa DSN-MUI No. 77/DSN-MUI/V/2010 membolehkannya selama emas bukan alat tukar resmi, dan harga jualnya tidak boleh bertambah selama masa perjanjian. Kalau masih ragu, tanyakan ke ustaz yang Anda percaya.
        </p>
      </div>
    </section>
  );
}
