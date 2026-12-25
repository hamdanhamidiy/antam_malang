import type { Metadata, Viewport } from 'next';
import { Mona_Sans } from 'next/font/google';
import './globals.css';

const huruf = Mona_Sans({ subsets: ['latin'], axes: ['wdth'], variable: '--huruf', display: 'swap' });

const alamat =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : 'http://localhost:3000');

const judul = 'Antam Malang | Jual beli emas Antam di Singosari, bayar setelah dicek';
const uraian = 'Emas batangan Antam Logam Mulia 0,5 sampai 25 gram di Singosari, Malang. Ketemu langsung, cek keasliannya, baru bayar. Tanpa uang muka. Terima jual kembali dan tukar tambah.';

export const metadata: Metadata = {
  metadataBase: new URL(alamat),
  title: judul,
  description: uraian,
  alternates: { canonical: '/' },
  openGraph: { type: 'website', locale: 'id_ID', siteName: 'Antam Malang', title: judul, description: uraian, images: [{ url: '/og.jpg', width: 1200, height: 630, alt: 'Batang emas 3D di samping tulisan Emas Antam, bayar setelah dicek' }] },
  twitter: { card: 'summary_large_image' },
};

export const viewport: Viewport = { themeColor: '#edf0eb' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={huruf.variable} suppressHydrationWarning>
      <head>
        {/* Isi baru disembunyikan untuk animasi kalau JavaScript hidup, dan muncul lagi sendiri kalau mesin geraknya gagal. */}
        <script
          dangerouslySetInnerHTML={{
            __html: "document.documentElement.classList.add('js');setTimeout(function(){if(!document.querySelector('.siap'))document.documentElement.classList.remove('js')},3500)",
          }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
