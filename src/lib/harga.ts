import data from '@data/harga.json';

export interface Baris {
  gram: number;
  harga: number;
}

export const DAFTAR: Baris[] = data.daftar;
export const TANGGAL: string = data.tanggal;

const BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];

export const rupiah = (n: number) => `Rp\u00a0${Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')}`;
export const angka = (n: number) => n.toString().replace('.', ',');
export const namaBerat = (gram: number) => `${angka(gram)} gram`;

/** '2026-07-27' menjadi '27 Juli 2026'. */
export const tanggalPanjang = (iso: string) => {
  const [tahun, bulan, hari] = iso.split('-').map(Number);
  return `${hari} ${BULAN[bulan - 1]} ${tahun}`;
};

/**
 * Perkiraan sisi batangan dalam milimeter. Patokannya batangan 5 gram berukuran
 * 27,5 x 16,5 mm, lalu diskalakan menurut volume (akar pangkat tiga dari berat).
 */
export const ukuran = (gram: number) => {
  const skala = Math.cbrt(gram / 5);
  return { tinggi: 27.5 * skala, lebar: 16.5 * skala };
};

export interface Paket {
  isi: Baris[];
  gram: number;
  total: number;
}

/** Kombinasi batangan dengan gram terbanyak yang masih masuk dalam dana. */
export function susunDana(dana: number, daftar: Baris[] = DAFTAR): Paket {
  const satuan = 5000;
  const batas = Math.floor(Math.max(0, dana) / satuan);
  const terbaik = new Float64Array(batas + 1);
  const pilih = new Int16Array(batas + 1).fill(-1);
  for (let b = 1; b <= batas; b += 1) {
    terbaik[b] = terbaik[b - 1];
    daftar.forEach((baris, i) => {
      const biaya = Math.ceil(baris.harga / satuan);
      if (biaya <= b && terbaik[b - biaya] + baris.gram > terbaik[b] + 1e-9) {
        terbaik[b] = terbaik[b - biaya] + baris.gram;
        pilih[b] = i;
      }
    });
  }
  const isi: Baris[] = [];
  let sisa = batas;
  while (sisa > 0) {
    if (pilih[sisa] < 0) {
      sisa -= 1;
      continue;
    }
    const baris = daftar[pilih[sisa]];
    isi.push(baris);
    sisa -= Math.ceil(baris.harga / satuan);
  }
  isi.sort((a, b) => b.gram - a.gram);
  return { isi, gram: isi.reduce((n, b) => n + b.gram, 0), total: isi.reduce((n, b) => n + b.harga, 0) };
}
