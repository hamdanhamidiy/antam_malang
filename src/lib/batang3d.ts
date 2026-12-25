import * as THREE from 'three';

/**
 * Batang emas yang menemani halaman. Satu kanvas selebar layar; tiap elemen
 * [data-batang] di halaman menjadi tempat singgah, dan batangnya berpindah dari
 * satu tempat ke tempat berikutnya mengikuti gulir.
 */

/** Sikap batang di sebuah tempat singgah. Sudut dalam radian. */
interface Sikap {
  x: number;
  y: number;
  /** Tinggi batang dalam piksel. */
  tinggi: number;
  rx: number;
  ry: number;
  rz: number;
  /** 0 = batang saja, 1 = di dalam kemasan. */
  kemasan: number;
  /** 0 = rapat, 1 = lapisannya terurai. */
  urai: number;
  ayun: number;
}

export interface Batang {
  setGram: (gram: number) => void;
  /** 0 sampai 1 sepanjang tiga langkah cek keaslian. */
  setLangkah: (p: number) => void;
  dispose: () => void;
}

const LEBAR = 0.6;
const TEBAL = 0.052;
const jepit = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const campur = (a: number, b: number, t: number) => a + (b - a) * t;
const halus = (t: number) => t * t * (3 - 2 * t);

function persegi(w: number, h: number, r: number) {
  const s = new THREE.Shape();
  const x = w / 2;
  const y = h / 2;
  s.moveTo(-x + r, -y);
  s.lineTo(x - r, -y);
  s.absarc(x - r, -y + r, r, -Math.PI / 2, 0, false);
  s.lineTo(x, y - r);
  s.absarc(x - r, y - r, r, 0, Math.PI / 2, false);
  s.lineTo(-x + r, y);
  s.absarc(-x + r, y - r, r, Math.PI / 2, Math.PI, false);
  s.lineTo(-x, -y + r);
  s.absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5, false);
  return s;
}

/** Bidang bersudut bulat dengan UV 0 sampai 1. */
function muka(w: number, h: number, r: number) {
  const geometri = new THREE.ShapeGeometry(persegi(w, h, r), 12);
  const pos = geometri.attributes.position;
  for (let i = 0; i < pos.count; i += 1) geometri.attributes.uv.setXY(i, pos.getX(i) / w + 0.5, pos.getY(i) / h + 0.5);
  return geometri;
}

function kanvas(w: number, h: number) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return { c, x: c.getContext('2d', { willReadFrequently: true }) as CanvasRenderingContext2D };
}

/** Studio foto kecil: kotak lampu putih dan sisi gelap, supaya logam punya kontras. */
function cahaya(renderer: THREE.WebGLRenderer) {
  const ruang = new THREE.Scene();
  ruang.background = new THREE.Color('#8f8a80');
  const lampu = (warna: string, kuat: number, w: number, h: number, x: number, y: number, z: number) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(warna).multiplyScalar(kuat), side: THREE.DoubleSide })
    );
    m.position.set(x, y, z);
    m.lookAt(0, 0, 0);
    ruang.add(m);
  };
  lampu('#ffffff', 6, 6, 5, -6, 6, 5);
  lampu('#ffffff', 3.4, 2, 10, 8, 1, 4);
  lampu('#ffffff', 2.6, 12, 4, 0, 1.5, 10);
  lampu('#ffffff', 2.4, 3, 9, -8, 0, 7);
  lampu('#ffffff', 2, 12, 5, 0, 9, -3);
  lampu('#1a140a', 1, 16, 16, 0, -7, 0);
  lampu('#1a140a', 1, 3, 10, -9, -1, -3);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const peta = pmrem.fromScene(ruang, 0.03).texture;
  pmrem.dispose();
  ruang.traverse((n) => {
    if (n instanceof THREE.Mesh) {
      n.geometry.dispose();
      (n.material as THREE.Material).dispose();
    }
  });
  return peta;
}

const TW = 640;
const TH = 1066;

/** Peta ketinggian cetakan muka: terang berarti menonjol. Tanpa logo merek apa pun. */
function cetakan(gram: number, huruf: string) {
  const { c, x } = kanvas(TW, TH);
  x.fillStyle = '#808080';
  x.fillRect(0, 0, TW, TH);
  const bingkai = (inset: number, warna: string, r: number) => {
    x.fillStyle = warna;
    x.beginPath();
    x.roundRect(inset, inset, TW - inset * 2, TH - inset * 2, r);
    x.fill();
  };
  bingkai(26, '#d8d8d8', 44);
  bingkai(40, '#6a6a6a', 32);

  // Pita sinar di sepertiga atas.
  x.save();
  x.beginPath();
  x.roundRect(40, 40, TW - 80, 320, [32, 32, 0, 0]);
  x.clip();
  x.strokeStyle = '#a8a8a8';
  x.lineWidth = 7;
  for (let i = 0; i <= 26; i += 1) {
    const a = Math.PI + (Math.PI * i) / 26;
    x.beginPath();
    x.moveTo(TW / 2 + Math.cos(a) * 96, 360 + Math.sin(a) * 96);
    x.lineTo(TW / 2 + Math.cos(a) * 560, 360 + Math.sin(a) * 560);
    x.stroke();
  }
  x.fillStyle = '#dcdcdc';
  x.beginPath();
  x.arc(TW / 2, 360, 70, Math.PI, 0);
  x.fill();
  x.restore();
  x.fillStyle = '#d8d8d8';
  x.fillRect(40, 354, TW - 80, 10);

  x.fillStyle = '#ececec';
  x.textAlign = 'center';
  x.textBaseline = 'alphabetic';
  const tulis = (t: string, y: number, px: number) => {
    let ukuran = px;
    do {
      x.font = `800 ${ukuran}px ${huruf}`;
      ukuran -= 4;
    } while (x.measureText(t).width > TW - 130);
    x.fillText(t, TW / 2, y);
  };
  tulis('FINE GOLD', 494, 96);
  tulis('999.9', 636, 158);
  tulis(`${gram.toString().replace('.', ',')} g`, 890, 220);
  return x.getImageData(0, 0, TW, TH);
}

/** Ketinggian menjadi peta normal, dengan tepi cetakan dibuat melandai. */
function petaNormal(gambar: ImageData) {
  const { width: w, height: h, data } = gambar;
  let tinggi = new Float32Array(w * h);
  for (let i = 0; i < w * h; i += 1) tinggi[i] = data[i * 4] / 255;
  for (let ulang = 0; ulang < 2; ulang += 1) {
    const baru = new Float32Array(tinggi);
    for (let y = 1; y < h - 1; y += 1) {
      for (let x = 1; x < w - 1; x += 1) {
        const i = y * w + x;
        baru[i] = (tinggi[i] * 2 + tinggi[i - 1] + tinggi[i + 1] + tinggi[i - w] + tinggi[i + w]) / 6;
      }
    }
    tinggi = baru;
  }
  const keluar = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y += 1) {
    for (let x = 0; x < w; x += 1) {
      const i = y * w + x;
      // Muka dibuat sedikit cembung supaya pantulannya bergradasi seperti logam asli.
      const dx = (tinggi[y * w + Math.min(w - 1, x + 1)] - tinggi[y * w + Math.max(0, x - 1)]) * 4.2 - (x / w - 0.5) * 0.3;
      const dy = (tinggi[Math.min(h - 1, y + 1) * w + x] - tinggi[Math.max(0, y - 1) * w + x]) * 4.2 - (y / h - 0.5) * 0.5;
      const p = 1 / Math.hypot(dx, dy, 1);
      const j = ((h - 1 - y) * w + x) * 4;
      keluar[j] = (-dx * p * 0.5 + 0.5) * 255;
      keluar[j + 1] = (dy * p * 0.5 + 0.5) * 255;
      keluar[j + 2] = (p * 0.5 + 0.5) * 255;
      keluar[j + 3] = 255;
    }
  }
  const t = new THREE.DataTexture(keluar, w, h);
  t.generateMipmaps = true;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.magFilter = THREE.LinearFilter;
  t.anisotropy = 8;
  t.needsUpdate = true;
  return t;
}

const KW = 1.24;
const KH = 1.86;
/** Batang duduk sedikit di atas tengah kartu. */
const GESER = 0.2;

function lukisKartu(sisi: 'depan' | 'belakang', gram: number, huruf: string, qr: string) {
  const W = 800;
  const H = 1200;
  const { c, x } = kanvas(W, H);
  x.fillStyle = '#f7f9f5';
  x.fillRect(0, 0, W, H);
  x.strokeStyle = 'rgba(20,92,66,.17)';
  x.lineWidth = 2.5;
  for (let k = 0; k < 24; k += 1) {
    x.beginPath();
    for (let i = 0; i <= W; i += 20) {
      const y = 1240 - k * 30 - Math.sin(i * 0.0065 + k * 0.17) * (22 + k * 5) - i * 0.12;
      if (i) x.lineTo(i, y);
      else x.moveTo(i, y);
    }
    x.stroke();
  }
  x.fillStyle = '#0c2f23';
  x.textAlign = 'left';
  if (sisi === 'depan') {
    x.font = `700 46px ${huruf}`;
    x.fillText(`${gram.toString().replace('.', ',')} gram`, 64, 1078);
    x.font = `500 28px ${huruf}`;
    x.fillText('Emas 999,9', 64, 1124);
    x.textAlign = 'right';
    x.fillText('Contoh kemasan', W - 64, 1124);
  } else {
    const n = Math.round(Math.sqrt(qr.length));
    const u = 400 / n;
    const x0 = (W - u * n) / 2;
    x.fillStyle = '#fff';
    x.fillRect(x0 - 32, 230 - 32, u * n + 64, u * n + 64);
    x.fillStyle = '#0c2f23';
    for (let i = 0; i < qr.length; i += 1) if (qr[i] === '1') x.fillRect(x0 + (i % n) * u, 230 + Math.floor(i / n) * u, u + 0.6, u + 0.6);
    x.textAlign = 'center';
    x.font = `700 44px ${huruf}`;
    x.fillText('Pindai dengan CertiEye', W / 2, 800);
    x.font = `500 28px ${huruf}`;
    x.fillText('Gambar contoh, bukan kode asli', W / 2, 848);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

export function buatBatang(canvas: HTMLCanvasElement, opsi: { gram: number; qr: string; siap: () => void }): Batang {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.setClearColor(0x000000, 0);
  const huruf = getComputedStyle(document.body).fontFamily || 'sans-serif';
  const tenang = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const scene = new THREE.Scene();
  scene.environment = cahaya(renderer);
  const kunci = new THREE.DirectionalLight('#ffffff', 1.6);
  kunci.position.set(-3, 4, 6);
  scene.add(kunci);
  const kamera = new THREE.PerspectiveCamera(26, 1, 10, 10000);

  /* ---- Batang ---- */
  const emas = new THREE.MeshStandardMaterial({ color: '#f0b429', metalness: 1, roughness: 0.24 });
  const bevel = 0.012;
  const badanGeo = new THREE.ExtrudeGeometry(persegi(LEBAR - bevel * 2, 1 - bevel * 2, 0.04), {
    depth: TEBAL - bevel * 2,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 5,
    curveSegments: 14,
  });
  badanGeo.translate(0, 0, -(TEBAL - bevel * 2) / 2);
  const mukaEmas = new THREE.MeshStandardMaterial({ color: '#f0b429', metalness: 1, roughness: 0.27, normalScale: new THREE.Vector2(1, 1) });
  const mukaGeo = muka(LEBAR - bevel * 2, 1 - bevel * 2, 0.04);
  const depan = new THREE.Mesh(mukaGeo, mukaEmas);
  depan.position.z = TEBAL / 2 + 0.0008;
  const belakang = new THREE.Mesh(mukaGeo, mukaEmas);
  belakang.position.z = -TEBAL / 2 - 0.0008;
  belakang.rotation.y = Math.PI;
  const batang = new THREE.Group();
  batang.add(new THREE.Mesh(badanGeo, emas), depan, belakang);

  /* ---- Kemasan ---- */
  const kartu = new THREE.Group();
  const matDepan = new THREE.MeshPhysicalMaterial({ roughness: 0.5, clearcoat: 0.5, transparent: true, envMapIntensity: 0.6 });
  const matBelakang = matDepan.clone();
  const matSisi = new THREE.MeshStandardMaterial({ color: '#e6ebe3', roughness: 0.6, transparent: true });
  const kartuGeo = new THREE.ExtrudeGeometry(persegi(KW, KH, 0.07), { depth: 0.02, bevelEnabled: false, curveSegments: 12 });
  kartuGeo.translate(0, 0, -0.02);
  const kartuMuka = muka(KW, KH, 0.07);
  const kd = new THREE.Mesh(kartuMuka, matDepan);
  kd.position.z = 0.001;
  const kb = new THREE.Mesh(kartuMuka, matBelakang);
  kb.position.z = -0.021;
  kb.rotation.y = Math.PI;
  kartu.add(new THREE.Mesh(kartuGeo, matSisi), kd, kb);
  const matPlastik = new THREE.MeshPhysicalMaterial({
    color: '#ffffff', roughness: 0.06, transparent: true, opacity: 0.12, clearcoat: 1, clearcoatRoughness: 0.05, depthWrite: false,
  });
  const plastik = new THREE.Mesh(kartuMuka, matPlastik);
  kartu.position.y = -GESER;
  plastik.position.y = -GESER;

  const paket = new THREE.Group();
  paket.add(kartu, batang, plastik);
  paket.rotation.order = 'YXZ';
  scene.add(paket);

  /* ---- Tekstur per berat, disimpan supaya pergantian berikutnya instan ---- */
  const simpanan = new Map<number, { normal: THREE.Texture; kartu: THREE.Texture }>();
  const kartuBelakang = lukisKartu('belakang', opsi.gram, huruf, opsi.qr);
  matBelakang.map = kartuBelakang;
  const pasang = (gram: number) => {
    let t = simpanan.get(gram);
    if (!t) {
      t = { normal: petaNormal(cetakan(gram, huruf)), kartu: lukisKartu('depan', gram, huruf, opsi.qr) };
      simpanan.set(gram, t);
    }
    mukaEmas.normalMap = t.normal;
    matDepan.map = t.kartu;
  };
  pasang(opsi.gram);

  let gram = opsi.gram;
  let gramTampil = opsi.gram;
  let skalaGram = Math.cbrt(opsi.gram / 25);
  let putar = 0;
  let langkah = 0;
  let langkahHalus = 0;
  let vw = 1;
  let vh = 1;
  const tunjuk = { x: 0, y: 0, hx: 0, hy: 0 };

  const singgah = Array.from(document.querySelectorAll<HTMLElement>('[data-batang]'));

  const sikap = (el: HTMLElement): Sikap => {
    const r = el.getBoundingClientRect();
    const s: Sikap = { x: r.left + r.width / 2, y: r.top + r.height / 2, tinggi: r.height, rx: 0, ry: 0, rz: 0, kemasan: 0, urai: 0, ayun: 1 };
    switch (el.dataset.batang) {
      case 'hero':
        s.tinggi = Math.min(r.height * 0.86, r.width * 1.12);
        s.rx = -0.12;
        s.ry = -0.52;
        s.rz = 0.2;
        break;
      case 'lintas':
        s.tinggi = r.height * 0.92;
        s.ry = Math.PI + 0.5;
        s.rz = -0.12;
        break;
      case 'harga':
        // Panggungnya 6 kotak, satu kotak 1 cm. Batang 25 gram setinggi 4,7 cm.
        s.tinggi = (r.height / 6) * 2.75 * Math.cbrt(25 / 5) * skalaGram;
        s.rx = -0.1;
        s.ry = Math.PI * 2 - 0.16;
        s.ayun = 0.35;
        break;
      case 'cek': {
        const p = langkahHalus;
        const balik = halus(jepit((p - 0.2) / 0.25));
        const buka = halus(jepit((p - 0.58) / 0.27));
        s.tinggi = Math.min(r.height / 2.3, r.width / 1.6);
        s.y += s.tinggi * GESER;
        s.kemasan = 1;
        s.ry = Math.PI * 2 - 0.34 + balik * (Math.PI + 0.6) + buka * (Math.PI - 0.72);
        s.rx = 0.06 + buka * 0.16;
        s.urai = buka;
        s.ayun = 0.5;
        break;
      }
      default:
        s.tinggi = Math.min(r.height * 1.05, r.width * 0.62);
        s.rx = -0.35;
        s.ry = 0.42;
        s.rz = Math.PI / 2 - 0.22;
    }
    return s;
  };

  /** Menentukan sikap saat ini dari posisi gulir. */
  const hitung = (): Sikap | null => {
    const tengah = vh / 2;
    const s = singgah.map(sikap);
    if (!s.length) return null;
    const lebarLayar = vw >= 1000;
    if (lebarLayar) {
      // Penutup berdiri sendiri; sebelum itu batang mengalir dari satu tempat ke tempat berikutnya.
      const alur = s.length - 1;
      for (let i = 0; i < alur - 1; i += 1) {
        const a = s[i];
        const b = s[i + 1];
        if (b.y <= tengah) continue;
        // Baru berangkat ketika tempat berikutnya tinggal kurang dari satu layar.
        const t = jepit(1 - (b.y - tengah) / Math.max(1, Math.min(b.y - a.y, vh * 0.95)));
        const e = halus(t);
        const c = { ...a };
        (Object.keys(c) as (keyof Sikap)[]).forEach((k) => {
          c[k] = campur(a[k], b[k], k === 'y' ? t : e);
        });
        // Kemasan baru menutup menjelang tiba.
        c.kemasan = campur(a.kemasan, b.kemasan, halus(jepit((t - 0.45) / 0.55)));
        return c;
      }
    }
    let pilih = s[0];
    let jarak = Infinity;
    s.forEach((q, i) => {
      if (!lebarLayar && singgah[i].dataset.batang === 'lintas') return;
      const d = Math.abs(q.y - tengah);
      if (d < jarak) {
        jarak = d;
        pilih = q;
      }
    });
    return pilih;
  };

  let bingkai = 0;
  let akhir = 0;
  let kepadatan = 1.75;
  let hitungBingkai = 0;
  let waktuBingkai = 0;
  let hemat = tenang;
  let perlu = true;
  let hidup = true;

  const gambar = (kini: number) => {
    bingkai = 0;
    if (!hidup) return;
    const jeda = akhir ? kini - akhir : 16;
    const dt = Math.min(0.05, jeda / 1000);
    akhir = kini;

    const laju = tenang ? 1 : 1 - Math.exp(-dt * 7);
    skalaGram = campur(skalaGram, Math.cbrt(gram / 25), laju);
    putar = tenang ? 0 : campur(putar, 0, 1 - Math.exp(-dt * 4.2));
    if (gramTampil !== gram && (tenang || putar < Math.PI)) {
      gramTampil = gram;
      pasang(gram);
    }
    langkahHalus = campur(langkahHalus, langkah, laju);
    tunjuk.hx = campur(tunjuk.hx, tunjuk.x, laju * 0.6);
    tunjuk.hy = campur(tunjuk.hy, tunjuk.y, laju * 0.6);

    const s = hitung();
    const tampak = !!s && s.y > -s.tinggi * 1.4 && s.y < vh + s.tinggi * 1.4;
    if (s && tampak) {
      const w = tenang ? 0 : kini / 1000;
      paket.visible = true;
      paket.position.set(s.x - vw / 2, vh / 2 - s.y, 0);
      paket.scale.setScalar(s.tinggi);
      paket.rotation.set(
        s.rx + Math.sin(w * 0.7) * 0.05 * s.ayun + tunjuk.hy * 0.14 * s.ayun,
        s.ry + Math.sin(w * 0.5) * 0.16 * s.ayun + tunjuk.hx * 0.24 * s.ayun + putar,
        s.rz
      );
      const k = s.kemasan;
      kartu.visible = k > 0.01;
      plastik.visible = k > 0.01;
      matDepan.opacity = matBelakang.opacity = matSisi.opacity = jepit(k * 1.4);
      matPlastik.opacity = 0.12 * k;
      batang.position.z = TEBAL / 2 + s.urai * 0.3;
      kartu.position.z = -(1 - k) * 0.7;
      plastik.position.z = TEBAL + 0.012 + (1 - k) * 0.7 + s.urai * 0.6;
      renderer.render(scene, kamera);

      // Perangkat yang kewalahan: turunkan kerapatan, lalu berhenti berayun.
      if (jeda < 400) {
        hitungBingkai += 1;
        waktuBingkai += jeda;
        if (hitungBingkai >= 40) {
          if (waktuBingkai / hitungBingkai > 32) {
            if (kepadatan > 1) {
              kepadatan = kepadatan > 1.25 ? 1.25 : 1;
              pas();
            } else hemat = true;
          }
          hitungBingkai = 0;
          waktuBingkai = 0;
        }
      }
    } else if (paket.visible) {
      paket.visible = false;
      renderer.render(scene, kamera);
    }

    const bergerak =
      Math.abs(putar) > 0.002 || Math.abs(skalaGram - Math.cbrt(gram / 25)) > 0.0005 || Math.abs(langkahHalus - langkah) > 0.0005 || gramTampil !== gram;
    if (!document.hidden && ((tampak && !hemat) || bergerak || perlu)) {
      perlu = false;
      bingkai = requestAnimationFrame(gambar);
    } else akhir = 0;
  };
  const bangun = () => {
    perlu = true;
    if (!bingkai && hidup) bingkai = requestAnimationFrame(gambar);
  };

  function pas() {
    vw = canvas.clientWidth || window.innerWidth;
    vh = canvas.clientHeight || window.innerHeight;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, vw < 1000 ? Math.min(kepadatan, 1.5) : kepadatan));
    renderer.setSize(vw, vh, false);
    kamera.aspect = vw / vh;
    // Satu satuan dunia sama dengan satu piksel di bidang z = 0.
    kamera.position.z = vh / 2 / Math.tan((kamera.fov * Math.PI) / 360);
    kamera.near = kamera.position.z / 20;
    kamera.far = kamera.position.z * 4;
    kamera.updateProjectionMatrix();
    bangun();
  }

  const gerakTunjuk = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse' || tenang) return;
    tunjuk.x = (e.clientX / vw) * 2 - 1;
    tunjuk.y = (e.clientY / vh) * 2 - 1;
  };
  const ukur = new ResizeObserver(pas);
  ukur.observe(canvas);
  ukur.observe(document.body);
  window.addEventListener('scroll', bangun, { passive: true });
  window.addEventListener('pointermove', gerakTunjuk, { passive: true });
  document.addEventListener('visibilitychange', bangun);

  pas();
  if (!tenang) putar = 2.6;
  renderer
    .compileAsync(scene, kamera)
    .catch(() => undefined)
    .then(() => {
      if (!hidup) return;
      bangun();
      opsi.siap();
    });

  return {
    setGram: (g) => {
      if (g === gram) return;
      gram = g;
      if (!tenang) putar = Math.min(putar + Math.PI * 2, Math.PI * 2);
      bangun();
    },
    setLangkah: (p) => {
      langkah = p;
      bangun();
    },
    dispose: () => {
      hidup = false;
      cancelAnimationFrame(bingkai);
      ukur.disconnect();
      window.removeEventListener('scroll', bangun);
      window.removeEventListener('pointermove', gerakTunjuk);
      document.removeEventListener('visibilitychange', bangun);
      simpanan.forEach((t) => {
        t.normal.dispose();
        t.kartu.dispose();
      });
      kartuBelakang.dispose();
      [badanGeo, mukaGeo, kartuGeo, kartuMuka].forEach((g) => g.dispose());
      [emas, mukaEmas, matDepan, matBelakang, matSisi, matPlastik].forEach((m) => m.dispose());
      scene.environment?.dispose();
      renderer.dispose();
    },
  };
}
