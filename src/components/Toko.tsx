'use client';

import { createContext, useContext, useMemo, useState } from 'react';

export type Cara = 'cod' | 'online' | 'tukar';

interface Pilihan {
  gram: number;
  jumlah: number;
  cara: Cara;
  /** 0 sampai 1 sepanjang langkah cek keaslian. */
  langkah: number;
  setGram: (gram: number) => void;
  setJumlah: (jumlah: number) => void;
  setCara: (cara: Cara) => void;
  setLangkah: (p: number) => void;
}

const Konteks = createContext<Pilihan | null>(null);

/** Berat yang dipilih di daftar harga dipakai bersama oleh batang 3D dan formulir. */
export function PenyediaToko({ children }: { children: React.ReactNode }) {
  const [gram, setGram] = useState(10);
  const [jumlah, setJumlah] = useState(1);
  const [cara, setCara] = useState<Cara>('cod');
  const [langkah, setLangkah] = useState(0);
  const nilai = useMemo(() => ({ gram, jumlah, cara, langkah, setGram, setJumlah, setCara, setLangkah }), [gram, jumlah, cara, langkah]);
  return <Konteks.Provider value={nilai}>{children}</Konteks.Provider>;
}

export function useToko() {
  const nilai = useContext(Konteks);
  if (!nilai) throw new Error('useToko harus dipakai di dalam PenyediaToko');
  return nilai;
}
