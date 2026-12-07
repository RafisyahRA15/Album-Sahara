import { PoseCategory } from '../types/pose';

export const POSE_CATEGORIES: PoseCategory[] = [
  {
    id: 'solo-cowo',
    title: 'Solo Cowo',
    badge: '01 / SOLO',
    subtitle: 'Editorial, maskulin, kasual & candid',
    aspectHint: '35mm / 50mm • Portrait',
    tips: [
      'Arahkan tangan masuk saku celana atau pegang kerah jaket agar tidak kaku.',
      'Minta klien menoleh sedikit ke samping (jawline angle) daripada menghadap lurus.',
      'Gunakan pose berjalan santai atau bersandar di dinding untuk kesan natural.',
    ],
  },
  {
    id: 'solo-cewe',
    title: 'Solo Cewe',
    badge: '02 / SOLO',
    subtitle: 'Anggun, ekspresif, soft & aesthetic',
    aspectHint: '50mm / 85mm • Portrait',
    tips: [
      'Minta klien menyentuh rambut, hijab, atau aksesoris agar tangan terlihat hidup.',
      'Arahkan bahu sedikit miring 45° dari kamera untuk siluet lebih ramping.',
      'Berikan aba-aba "lihat ke bawah lalu senyum tipis" untuk hasil candid.',
    ],
  },
  {
    id: 'duo-cewe',
    title: 'Duo Cewe',
    badge: '03 / DUO',
    subtitle: 'Bestie vibes, playful & serasi',
    aspectHint: '35mm / 50mm • Duo',
    tips: [
      'Buat interaksi: saling tatap sambil tertawa atau bisik-bisik santai.',
      'Atur tinggi berbeda (satu duduk, satu berdiri atau bersandar di bahu).',
      'Gunakan pose jalan beriringan sambil bergandengan tangan.',
    ],
  },
  {
    id: 'pasangan',
    title: 'Pasangan',
    badge: '04 / COUPLE',
    subtitle: 'Romantis, intim, prewedding & natural',
    aspectHint: '35mm / 85mm • Couple',
    tips: [
      'Minta cowo merangkul pinggang atau bahu cewe, lalu saling pandang dekat.',
      'Pose klasik anti-kaku: jalan menjauh lalu menoleh ke kamera bersamaan.',
      'Forehead touch (dahi bertemu) dengan mata terpejam untuk nuansa intim.',
    ],
  },
  {
    id: 'keluarga-3',
    title: 'Keluarga Ber 3',
    badge: '05 / TRIO',
    subtitle: 'Keluarga kecil hangat & penuh tawa',
    aspectHint: '35mm • Group 3',
    tips: [
      'Posisikan anak di tengah atau digendong agar menjadi titik fokus kehangatan.',
      'Buat formasi segitiga (tinggi-rendah) supaya komposisi tidak datar.',
      'Ajak mereka berhitung "1-2-3" sambil berpelukan untuk ekspresi lepas.',
    ],
  },
  {
    id: 'keluarga-4',
    title: 'Keluarga Ber 4',
    badge: '06 / QUARTET',
    subtitle: 'Simetris, dinamis & kompak',
    aspectHint: '24mm / 35mm • Group 4',
    tips: [
      'Gunakan formasi 2 duduk di depan dan 2 berdiri di belakang agar semua jelas.',
      'Minta semua berjalan berdampingan sambil bergandengan tangan.',
      'Variasikan arah pandangan: orang tua saling pandang, anak-anak lihat kamera.',
    ],
  },
  {
    id: 'keluarga-5-plus',
    title: 'Keluarga 5+',
    badge: '07 / BIG FAMILY',
    subtitle: 'Formasi bertingkat untuk >5 orang',
    aspectHint: '24mm Wide • Group 5+',
    tips: [
      'Susun 2–3 baris bertingkat (duduk, setengah membungkuk, berdiri di belakang).',
      'Pastikan wajah setiap anggota keluarga tidak tertutup bahu orang di depannya.',
      'Gunakan aperture f/4 – f/5.6 agar semua baris tetap tajam dan fokus.',
    ],
  },
];

export const CATEGORY_MAP = Object.fromEntries(
  POSE_CATEGORIES.map((cat) => [cat.id, cat])
) as Record<PoseCategory['id'], PoseCategory>;
