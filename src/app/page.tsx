import QRCode from 'qrcode';
import Akad from '@/components/Akad';
import BatangEmas from '@/components/BatangEmas';
import Gerak from '@/components/Gerak';
import Harga from '@/components/Harga';
import { Centang, Panah, Tanda } from '@/components/Ikon';
import Keaslian from '@/components/Keaslian';
import Nav from '@/components/Nav';
import Pesan from '@/components/Pesan';
import { PenyediaToko } from '@/components/Toko';
import Wordmark from '@/components/Wordmark';
import { DAFTAR, TANGGAL, namaBerat, rupiah, tanggalPanjang } from '@/lib/harga';
import { INSTAGRAM, WA_GRUP, adaWa, chatAdmin } from '@/lib/toko';

const terkecil = DAFTAR[0];
const terbesar = DAFTAR[DAFTAR.length - 1];
const rentang = `${terkecil.gram.toString().replace('.', ',')} sampai ${namaBerat(terbesar.gram)}`;

const JUAL = [
  ['Siapkan emasnya', 'Bawa batangan Antam LM bersama kartu atau sertifikat aslinya, plus KTP pemilik. Kemasan utuh memberi nilai terbaik.'],
  ['Kami periksa', 'Fisik, kemasan, dan kodenya dicek di depan Anda. Biasanya sekitar 15 menit.'],
  ['Harga disepakati', 'Kami sebut harga beli kembali yang berlaku saat itu. Belum cocok? Emasnya boleh dibawa pulang.'],
  ['Terima uangnya', 'Tunai atau transfer. Mau lanjut membeli emas baru, itu menjadi akad terpisah.'],
];

const PAJAK = [
  ['Anda membeli emas untuk dipakai sendiri', 'Tidak dipungut PPh 22', 'PMK 52/2025, sejak 1 Agustus 2025'],
  ['Anda menjual ke bank bulion', '0,25% kalau di atas Rp10 juta', 'PMK 51/2025'],
  ['Anda menjual ke Butik Emas LM Antam', '1,5% kalau di atas Rp10 juta, dipotong langsung', 'Ketentuan buyback Logam Mulia'],
];

const TANYA = [
  ['Tokonya di mana?', 'Kami di Singosari, Kabupaten Malang, Jawa Timur. Alamat lengkap dan jam temu diberikan admin setelah Anda menghubungi kami, karena setiap transaksi dijadwalkan.'],
  ['Bagaimana cara COD?', 'Pilih berat, kirim pesanan, lalu admin mengabari harga hari itu dan mengatur titik temu. Anda memeriksa emasnya lebih dulu dan membayar saat menerimanya. Tidak ada uang muka.'],
  ['Kenapa harga per gram berbeda tiap berat?', 'Biaya cetak dan kemasan tiap keping hampir sama, jadi pada keping kecil bebannya terasa lebih besar. Satu batang 10 gram lebih murah daripada sepuluh batang 1 gram.'],
  ['Kenapa harga jual kembali lebih rendah dari harga beli?', 'Ada selisih antara harga jual dan harga beli kembali. Karena itu emas lebih cocok disimpan bertahun-tahun daripada diputar dalam hitungan minggu. Harganya juga bisa turun.'],
  ['Apa itu random sale?', 'Penjualan khusus di grup WhatsApp kami, mulai Rp 10.000. Waktu dan aturannya diumumkan di grup.'],
  ['Bagaimana kalau kemasannya rusak atau sertifikatnya hilang?', 'Masih bisa ditanyakan. Kemasan atau sertifikat yang rusak maupun hilang bisa mengurangi harga. Tunjukkan dulu fotonya ke admin supaya Anda tahu perkiraannya sebelum berangkat.'],
  ['Apakah ini situs resmi Antam?', 'Bukan. Kami penjual di Malang, bukan bagian dari PT ANTAM Tbk. Harga dan daftar butik resmi ada di logammulia.com.'],
];

export default async function Halaman() {
  const grup = await QRCode.toString(WA_GRUP, { type: 'svg', margin: 0, errorCorrectionLevel: 'M', color: { dark: '#0c2f23', light: '#ffffff' } });
  // Kode pada kemasan 3D sengaja berisi keterangan contoh, bukan tautan.
  const contoh = QRCode.create('Contoh. Bukan kode CertiEye.', { errorCorrectionLevel: 'L' }).modules;
  const qr = Array.from(contoh.data, (b) => (b ? '1' : '0')).join('');

  return (
    <PenyediaToko>
      <a className="lompat" href="#harga">Langsung ke harga</a>
      <Nav />
      <BatangEmas qr={qr} />
      <main>
        <section id="atas" className="hero">
          <div className="wadah hero-grid">
            <div className="hero-batang" data-batang="hero">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/batang.webp" alt="" width={900} height={1100} fetchPriority="high" />
            </div>
            <div className="lapis hero-teks">
              <h1 data-a="baris">Emas Antam, bayar&nbsp;setelah dicek.</h1>
              <p className="hero-isi">
                Batangan Logam Mulia {rentang} di Singosari, Malang. Kita ketemu, Anda pindai kodenya, baru uang berpindah. Tanpa uang muka.
              </p>
              <div className="hero-aksi">
                <a href="#pesan" className="btn besar">Pesan emas <Panah /></a>
                <a href="#harga" className="btn garis besar">Lihat harga</a>
              </div>
            </div>
            <dl className="lapis hero-harga">
              {DAFTAR.filter((b) => [1, 5, 10].includes(b.gram)).map((b) => (
                <div key={b.gram}>
                  <dt>{namaBerat(b.gram)}</dt>
                  <dd>{rupiah(b.harga)}</dd>
                </div>
              ))}
              <p>Per {tanggalPanjang(TANGGAL)}</p>
            </dl>
          </div>
        </section>

        <section className="sudut" aria-label="Cara kami berjualan">
          <div className="wadah sudut-grid">
            <p className="lapis sudut-a" data-a="terang">Emas itu kecil. Volume sepuluh gram cuma setengah sentimeter kubik.</p>
            <div className="sudut-batang" data-batang="lintas" aria-hidden="true" />
            <p className="lapis sudut-b" data-a="terang">Nilainya tidak kecil. Jadi kami tidak minta Anda percaya. Kami minta Anda memeriksa.</p>
          </div>
        </section>

        <Harga />
        <Keaslian />
        <Akad />

        <section id="jual-kembali" className="jual">
          <div className="wadah">
            <div className="jual-kepala">
              <h2 data-a="baris">Perlu uangnya? Jual kembali ke kami.</h2>
              <a className="btn garis" href={chatAdmin('Halo Antam Malang, saya mau menjual kembali emas Antam. Berapa harga beli kembali hari ini?')} target="_blank" rel="noopener">
                Tanya harga beli kembali
              </a>
            </div>
            <ol className="jual-langkah" data-a="grup">
              {JUAL.map(([j, i]) => (
                <li key={j}>
                  <h3>{j}</h3>
                  <p>{i}</p>
                </li>
              ))}
            </ol>
            <div className="pajak">
              <div>
                <h3>Pajaknya bagaimana?</h3>
                <p>Ringkasan umum, diperiksa Desember 2026. Aturan bisa berubah, dan untuk penjualan ke toko kami, tanyakan potongannya ke admin sebelum sepakat.</p>
                <p>
                  <a href="https://www.pajak.go.id/id/siaran-pers/pemerintah-tegaskan-konsumen-akhir-tak-dipungut-pajak-atas-pembelian-emas" target="_blank" rel="noopener">Baca penjelasan DJP</a>
                </p>
              </div>
              <dl>
                {PAJAK.map(([siapa, tarif, dasar]) => (
                  <div key={siapa}>
                    <dt>{siapa}</dt>
                    <dd>
                      <strong>{tarif}</strong>
                      <span>{dasar}</span>
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </section>

        <Pesan />

        <section className="grup">
          <div className="wadah grup-grid">
            <a className="qr" href={WA_GRUP} target="_blank" rel="noopener" aria-label="Kode QR grup WhatsApp Antam Malang" dangerouslySetInnerHTML={{ __html: grup }} />
            <div>
              <h2 data-a="baris">Harga baru dan random sale muncul di grup.</h2>
              <ul>
                <li><Centang /> Harga harian dikirim admin</li>
                <li><Centang /> Random sale mulai Rp 10.000</li>
                <li><Centang /> Boleh bertanya sebelum membeli</li>
              </ul>
              <a href={WA_GRUP} target="_blank" rel="noopener" className="btn terang">Gabung grup WhatsApp <Panah /></a>
            </div>
          </div>
        </section>

        <section id="tanya" className="tanya">
          <div className="wadah tanya-grid">
            <div>
              <h2 data-a="baris">Yang sering ditanyakan.</h2>
              <p className="ket">
                Belum terjawab?{' '}
                <a href={chatAdmin('Halo Antam Malang, saya mau bertanya.')} target="_blank" rel="noopener">{adaWa ? 'Chat admin di WhatsApp' : 'Kirim DM di Instagram'}</a>
              </p>
            </div>
            <div>
              {TANYA.map(([q, a]) => (
                <details key={q} name="tanya">
                  <summary>{q}</summary>
                  <p>{a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="gelap kaki" data-buka>
        <div className="wadah">
          <div className="kaki-atas">
            <div className="lapis">
              <h2 data-a="baris">Mulai dari setengah gram.</h2>
              <p>Lihat dulu, cek dulu, baru bayar.</p>
              <a href="#pesan" className="btn emas besar">Pesan emas <Panah /></a>
            </div>
            <div className="kaki-batang" data-batang="penutup" aria-hidden="true" />
          </div>
          <div className="lapis kaki-bawah">
            <span className="merek"><Tanda /> Antam Malang</span>
            <p>Singosari, Malang, Jawa Timur</p>
            <nav aria-label="Kaki halaman">
              <a href={WA_GRUP} target="_blank" rel="noopener">Grup WhatsApp</a>
              <a href={INSTAGRAM} target="_blank" rel="noopener">Instagram</a>
              <a href="#harga">Harga</a>
              <a href="#keaslian">Cek keaslian</a>
            </nav>
          </div>
          <p className="lapis kaki-catatan">
            Bukan situs resmi PT ANTAM Tbk. Nama ANTAM, Logam Mulia, CertiCard, dan CertiEye milik pemiliknya masing-masing. Harga emas bisa naik dan turun. © 2026 Antam Malang.
          </p>
        </div>
        <Wordmark teks="Antam Malang" />
      </footer>
      <Gerak />
    </PenyediaToko>
  );
}
