'use client';

import { useEffect, useMemo, useState } from 'react';
import { DAFTAR, TANGGAL, angka, namaBerat, rupiah, susunDana, tanggalPanjang, ukuran } from '@/lib/harga';
import { useToko } from './Toko';
import { Panah } from './Ikon';

const DANA_CEPAT = [3_000_000, 10_000_000, 25_000_000];

export default function Harga() {
  const { gram, jumlah, setGram, setJumlah } = useToko();
  const [umur, setUmur] = useState(0);
  const [salin, setSalin] = useState('');
  const pilih = DAFTAR.find((b) => b.gram === gram) ?? DAFTAR[0];
  const { tinggi, lebar } = ukuran(gram);
  const termurah = Math.min(...DAFTAR.map((b) => b.harga / b.gram));

  useEffect(() => setUmur(Math.floor((Date.now() - new Date(`${TANGGAL}T00:00:00+07:00`).getTime()) / 86_400_000)), []);

  const salinHarga = async () => {
    const teks = `Harga emas Antam di Antam Malang, per ${tanggalPanjang(TANGGAL)}\n\n${DAFTAR.map((b) => `${namaBerat(b.gram)}: ${rupiah(b.harga)}`).join('\n')}\n\nHarga bisa berubah, tanyakan dulu sebelum transaksi.`;
    try {
      await navigator.clipboard.writeText(teks);
      setSalin('Daftar harga tersalin');
    } catch {
      setSalin('Gagal menyalin, coba lagi');
    }
    window.setTimeout(() => setSalin(''), 2400);
  };

  return (
    <section id="harga" className="harga">
      <div className="wadah harga-grid">
        <div className="harga-kiri lapis">
          <h2 data-a="baris">Pilih beratnya, lihat ukurannya.</h2>
          <p className="ket" data-a="naik">
            Harga per {tanggalPanjang(TANGGAL)}.{' '}
            {umur > 1 ? <strong>Daftar ini sudah berumur {umur} hari, jadi tanyakan harga hari ini sebelum memesan.</strong> : 'Harga bisa berubah mengikuti stok.'}
          </p>

          <fieldset className="tabel">
            <legend className="sr">Pilih berat emas</legend>
            <div className="tabel-kepala" aria-hidden="true">
              <span>Berat</span>
              <span>Harga</span>
              <span className="per">Per gram</span>
            </div>
            {DAFTAR.map((b) => {
              const per = b.harga / b.gram;
              return (
                <label key={b.gram} className="baris">
                  <input type="radio" name="berat" value={b.gram} checked={gram === b.gram} onChange={() => setGram(b.gram)} />
                  <span className="berat">{namaBerat(b.gram)}</span>
                  <span className="nilai">{rupiah(b.harga)}</span>
                  <span className="per">
                    <span className="sr">Per gram </span>
                    {rupiah(per)}
                    {per === termurah && <em>paling hemat</em>}
                  </span>
                </label>
              );
            })}
          </fieldset>
          <div className="tabel-kaki">
            <p>Makin besar batangannya, makin murah harga per gramnya.</p>
            <button type="button" className="teks-tombol" onClick={salinHarga}>
              Salin daftar harga
            </button>
            <span role="status" className={salin ? 'status tampak' : 'status'}>
              {salin}
            </span>
          </div>

          <Dana />
        </div>

        <div className="harga-kanan">
          <div className="panggung" data-batang="harga">
            <Siluet gram={gram} />
          </div>
          <p className="skala">
            1 kotak = 1 cm. Batangan {namaBerat(gram)} kira-kira {angka(Math.round(tinggi))} × {angka(Math.round(lebar))} mm.
          </p>
          <div className="ringkas">
            <div>
              <p className="ringkas-berat">
                {namaBerat(gram)}
                {jumlah > 1 && ` × ${jumlah}`}
              </p>
              <p className="total" aria-live="polite">
                {rupiah(pilih.harga * jumlah)}
              </p>
            </div>
            <Jumlah nilai={jumlah} ubah={setJumlah} />
          </div>
          <a href="#pesan" className="btn penuh">
            Pesan {namaBerat(gram)} <Panah />
          </a>
        </div>
      </div>
    </section>
  );
}

/** Pengganti datar selama batang 3D belum siap atau tidak didukung. */
function Siluet({ gram }: { gram: number }) {
  const { tinggi } = ukuran(gram);
  return (
    <span className="siluet" style={{ height: `${(tinggi / 60) * 100}%` }} aria-hidden="true">
      {angka(gram)} g
    </span>
  );
}

export function Jumlah({ nilai, ubah }: { nilai: number; ubah: (n: number) => void }) {
  return (
    <div className="jumlah" role="group" aria-label="Jumlah batang">
      <button type="button" aria-label="Kurangi" disabled={nilai <= 1} onClick={() => ubah(nilai - 1)}>
        −
      </button>
      <output aria-live="polite">{nilai}</output>
      <button type="button" aria-label="Tambah" disabled={nilai >= 20} onClick={() => ubah(nilai + 1)}>
        +
      </button>
    </div>
  );
}

function Dana() {
  const [dana, setDana] = useState(10_000_000);
  const hasil = useMemo(() => susunDana(dana), [dana]);
  const kelompok = DAFTAR.map((b) => ({ ...b, n: hasil.isi.filter((i) => i.gram === b.gram).length }))
    .filter((b) => b.n > 0)
    .reverse();

  return (
    <div className="dana" data-a="naik">
      <h3>Punya dana berapa?</h3>
      <p className="ket">Kami susunkan batangan dengan gram terbanyak dari daftar di atas.</p>
      <div className="dana-isi">
        <label htmlFor="dana">Dana Anda</label>
        <div className="uang">
          <span aria-hidden="true">Rp</span>
          <input
            id="dana"
            inputMode="numeric"
            autoComplete="off"
            value={dana ? dana.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.') : ''}
            placeholder="0"
            onChange={(e) => setDana(Math.min(500_000_000, Number(e.target.value.replace(/\D/g, '')) || 0))}
          />
        </div>
        <div className="cepat">
          {DANA_CEPAT.map((n) => (
            <button key={n} type="button" aria-pressed={dana === n} onClick={() => setDana(n)}>
              {n / 1_000_000} juta
            </button>
          ))}
        </div>
      </div>
      <div className="dana-hasil" aria-live="polite">
        {hasil.isi.length === 0 ? (
          <p>Batangan terkecil {namaBerat(DAFTAR[0].gram)} seharga {rupiah(DAFTAR[0].harga)}.</p>
        ) : (
          <>
            <div className="keping" aria-hidden="true">
              {hasil.isi.slice(0, 16).map((b, i) => (
                <i key={`${b.gram}-${i}`} style={{ height: ukuran(b.gram).tinggi * 1.5, width: ukuran(b.gram).lebar * 1.5, animationDelay: `${i * 40}ms` }} />
              ))}
            </div>
            <p>
              <strong>Dapat {angka(hasil.gram)} gram</strong>: {kelompok.map((b) => `${b.n} × ${namaBerat(b.gram)}`).join(', ')}. Total {rupiah(hasil.total)}, sisa {rupiah(dana - hasil.total)}.
            </p>
          </>
        )}
      </div>
    </div>
  );
}
