/**
 * Satu tempat untuk semua kontak toko.
 *
 * WA_ADMIN: nomor WhatsApp admin, format 62 tanpa tanda plus, contoh '62812xxxxxxxx'.
 * Selama masih kosong, tombol pesan menyalin isi pesanan dan membuka DM Instagram,
 * supaya nama dan lokasi pembeli tidak terkirim ke nomor yang salah.
 */
export const WA_ADMIN: string = '';

export const WA_GRUP = 'https://chat.whatsapp.com/HHOXDxn0kcC3a5iNj0FCz7';
export const INSTAGRAM = 'https://instagram.com/antammalang.id';
export const DM_INSTAGRAM = 'https://ig.me/m/antammalang.id';

export const adaWa = WA_ADMIN.length > 0;

/** Tautan chat admin dengan pesan pembuka. */
export const chatAdmin = (pesan: string) =>
  adaWa ? `https://wa.me/${WA_ADMIN}?text=${encodeURIComponent(pesan)}` : DM_INSTAGRAM;
