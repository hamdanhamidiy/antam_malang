'use client';

import { useRef, useState } from 'react';
import { DAFTAR, namaBerat, rupiah } from '@/lib/harga';
import { adaWa, chatAdmin, DM_INSTAGRAM } from '@/lib/toko';
import { useToko, type Cara } from './Toko';
import { Jumlah } from './Harga';
import { Panah } from './Ikon';

const CARA: Record<Cara, string> = {
  cod: 'Ketemu langsung (COD)',
  online: 'Online, akad wakalah',
  tukar: 'Tukar tambah emas lama',
};

export default function Pesan() {
  const { gram, jumlah, cara, setGram, setJumlah, setCara } = useToko();
  const [nama, setNama] = useState('');
  const [lokasi, setLokasi] = useState('');
  const [catatan, setCatatan] = useState('');
  const [galat, setGalat] = useState<{ nama?: string; lokasi?: string }>({});
  const [status, setStatus] = useState('');
  const kotakNama = useRef<HTMLInputElement>(null);
  const kotakLokasi = useRef<HTMLInputElement>(null);
  const pilih = DAFTAR.find((b) => b.gram === gram) ?? DAFTAR[0];

  const pesan = [
    'Halo Antam Malang, saya mau pesan emas.',
    '',
    `Nama: ${nama.trim() || '…'}`,
    `Emas: ${namaBerat(gram)} × ${jumlah}`,
    `Cara: ${CARA[cara]}`,
    `Lokasi: ${lokasi.trim() || '…'}`,
    ...(catatan.trim() ? [`Catatan: ${catatan.trim()}`] : []),
    '',
    `Di web tertulis ${rupiah(pilih.harga * jumlah).replace('\u00a0', ' ')}. Berapa harga hari ini?`,
  ].join('\n');

  const kirim = async (e: React.FormEvent) => {
    e.preventDefault();
    const g = {
      nama: nama.trim() ? undefined : 'Tulis nama Anda supaya admin tahu harus menyapa siapa.',
      lokasi: lokasi.trim() ? undefined : 'Tulis kecamatan atau titik temu, misalnya Singosari.',
    };
    setGalat(g);
    if (g.nama) return kotakNama.current?.focus();
    if (g.lokasi) return kotakLokasi.current?.focus();
    if (adaWa) {
      window.open(chatAdmin(pesan), '_blank', 'noopener');
      setStatus('WhatsApp terbuka dengan isi pesanan. Tekan kirim di sana.');
      return;
    }
    try {
      await navigator.clipboard.writeText(pesan);
      setStatus('Pesanan tersalin. Tempelkan di DM Instagram kami yang baru terbuka.');
      window.open(DM_INSTAGRAM, '_blank', 'noopener');
    } catch {
      setStatus('Peramban menolak menyalin. Blok teks di pratinjau, salin, lalu kirim lewat DM Instagram.');
    }
  };

  return (
    <section id="pesan" className="pesan">
      <div className="wadah pesan-grid">
        <form onSubmit={kirim} noValidate>
          <h2 data-a="baris">Tulis pesanan, kami balas dengan harga hari ini.</h2>
          <div className="dua">
            <div className="kolom">
              <label htmlFor="nama">Nama</label>
              <input id="nama" ref={kotakNama} autoComplete="name" value={nama} onChange={(e) => setNama(e.target.value)} aria-invalid={!!galat.nama} aria-describedby={galat.nama ? 'g-nama' : undefined} />
              {galat.nama && <p id="g-nama" className="galat">{galat.nama}</p>}
            </div>
            <div className="kolom">
              <label htmlFor="lokasi">Kecamatan atau titik temu</label>
              <input id="lokasi" ref={kotakLokasi} autoComplete="address-level2" value={lokasi} onChange={(e) => setLokasi(e.target.value)} aria-invalid={!!galat.lokasi} aria-describedby={galat.lokasi ? 'g-lokasi' : undefined} />
              {galat.lokasi && <p id="g-lokasi" className="galat">{galat.lokasi}</p>}
            </div>
          </div>
          <div className="dua">
            <div className="kolom">
              <label htmlFor="berat">Berat</label>
              <select id="berat" value={gram} onChange={(e) => setGram(Number(e.target.value))}>
                {DAFTAR.map((b) => (
                  <option key={b.gram} value={b.gram}>
                    {namaBerat(b.gram)}, {rupiah(b.harga)}
                  </option>
                ))}
              </select>
            </div>
            <div className="kolom">
              <span className="label">Jumlah</span>
              <Jumlah nilai={jumlah} ubah={setJumlah} />
            </div>
          </div>
          <fieldset className="cara">
            <legend>Cara transaksi</legend>
            {(Object.keys(CARA) as Cara[]).map((c) => (
              <label key={c}>
                <input type="radio" name="cara" checked={cara === c} onChange={() => setCara(c)} />
                <span>{CARA[c]}</span>
              </label>
            ))}
          </fieldset>
          <div className="kolom">
            <label htmlFor="catatan">Catatan (boleh kosong)</label>
            <textarea id="catatan" rows={2} value={catatan} onChange={(e) => setCatatan(e.target.value)} />
          </div>
          <button type="submit" className="btn besar">
            {adaWa ? 'Kirim lewat WhatsApp' : 'Salin dan buka Instagram'} <Panah />
          </button>
          <p role="status" className="status-kirim">{status}</p>
        </form>
        <aside aria-label="Pratinjau pesan">
          <div className="obrolan">
            <p className="obrolan-kepala">Pesan yang akan Anda kirim</p>
            <pre>{pesan}</pre>
          </div>
          <p className="ket">Isian ini tidak disimpan di situs. Anda sendiri yang mengirimnya.</p>
        </aside>
      </div>
    </section>
  );
}
