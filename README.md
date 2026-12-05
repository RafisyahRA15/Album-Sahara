# Monkeytype Clone (Custom WPM & Backspace Rules)

Clone website **Monkeytype** lengkap dengan tampilan, tema, mode tes, grafik hasil, command line (`Esc` / `Ctrl + Shift + P`), leaderboards, settings, dan akun lokal.

## Aturan Khusus di Versi Clone Ini
1. **Kesalahan per huruf mengurangi WPM**: Setiap huruf salah yang aktif langsung memotong WPM (default `-2.0 WPM` per huruf, bisa diatur di Settings -> `clone rules`).
2. **Backspace huruf yang salah**: Menekan `Backspace` pada huruf yang salah (termasuk kembali ke kata sebelumnya) akan menghapus kesalahan dan memulihkan penalti WPM-nya.
3. **Kenaikan WPM per 1 huruf benar**: Indikator real-time di sebelah WPM menampilkan berapa `+WPM` yang bertambah setiap 1 huruf benar diketik (mendukung mode **Hybrid Dinamis** dan **Fixed +WPM/huruf**).

## Menjalankan di Lokal
```bash
npm install
npm run dev
```

## Build untuk Production
```bash
npm run build
```
