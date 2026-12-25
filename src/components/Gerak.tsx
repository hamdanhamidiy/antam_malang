'use client';

import { useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';

/**
 * Mesin gerak halaman, dipasang lewat atribut:
 * data-a="baris" judul naik per baris, data-a="naik" elemen masuk,
 * data-a="grup" anak-anaknya masuk bergantian, data-a="terang" kata menyala saat digulir.
 */
export default function Gerak() {
  useEffect(() => {
    const akar = document.documentElement;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      akar.classList.remove('js');
      return;
    }
    gsap.registerPlugin(ScrollTrigger, SplitText);
    let lenis: Lenis | null = null;
    let detak: ((t: number) => void) | null = null;
    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      lenis = new Lenis({ lerp: 0.115, anchors: { offset: -72 } });
      lenis.on('scroll', ScrollTrigger.update);
      detak = (t) => lenis?.raf(t * 1000);
      gsap.ticker.add(detak);
      gsap.ticker.lagSmoothing(0);
    }

    let batal = false;
    const konteks = gsap.context(() => {});
    document.fonts.ready.then(() => {
      if (batal) return;
      konteks.add(() => {
        gsap.utils.toArray<HTMLElement>('[data-a]').forEach((el) => {
          const jenis = el.dataset.a;
          const picu = { trigger: el, start: 'top 90%', once: true };
          const jeda = Number(el.dataset.d) || 0;
          el.classList.add('siap');
          if (jenis === 'baris') {
            SplitText.create(el, {
              type: 'lines',
              mask: 'lines',
              linesClass: 'garis-teks',
              autoSplit: true,
              onSplit: (s) => gsap.from(s.lines, { yPercent: 120, duration: 1.15, stagger: 0.09, ease: 'power4.out', delay: jeda, scrollTrigger: picu }),
            });
          } else if (jenis === 'terang') {
            const s = SplitText.create(el, { type: 'words' });
            gsap.fromTo(s.words, { opacity: 0.16 }, { opacity: 1, stagger: 0.1, ease: 'none', scrollTrigger: { trigger: el, start: 'top 78%', end: 'bottom 48%', scrub: 0.4 } });
          } else {
            const isi = jenis === 'grup' ? Array.from(el.children) : [el];
            gsap.from(isi, { autoAlpha: 0, y: 28, duration: 0.9, ease: 'power3.out', stagger: Math.min(0.1, 0.6 / isi.length), delay: jeda, clearProps: 'transform,opacity,visibility', scrollTrigger: picu });
          }
        });
        // Bagian gelap membuka dari kartu bersudut bulat menjadi selebar layar.
        gsap.utils.toArray<HTMLElement>('[data-buka]').forEach((el) => {
          gsap.fromTo(
            el,
            { '--sisi': '4vw', '--sudut': '48px' },
            { '--sisi': '0vw', '--sudut': '0px', ease: 'none', scrollTrigger: { trigger: el, start: 'top 95%', end: 'top 15%', scrub: true } }
          );
        });
      });
      ScrollTrigger.refresh();
    });

    return () => {
      batal = true;
      konteks.revert();
      if (detak) gsap.ticker.remove(detak);
      lenis?.destroy();
    };
  }, []);

  return null;
}
