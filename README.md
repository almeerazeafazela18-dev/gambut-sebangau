# Simulator “Bagaimana Jika” – Risiko Kebakaran Lahan Gambut Sabangau

UAS Sistem Informasi Kehutanan · Politeknik Pertanian Negeri Samarinda
**Konsep dipilih: 2 (digit akhir NIM = 2) – Simulator “Bagaimana Jika”**

Aplikasi web statis: data di repositori, semua hitungan di peramban (JavaScript murni). Tanpa backend, database, login, atau pustaka eksternal.

## Cara menjalankan
Lokal: buka `index.html` di peramban, atau jalankan `python3 -m http.server` lalu buka http://localhost:8000.
Deploy: push ke GitHub publik, lalu di Vercel pilih *Add New Project* → import repo → Framework Preset **Other**, tanpa build command → Deploy.

## Struktur
| Berkas | Isi |
|---|---|
| `index.html` | Kerangka halaman dan teks (aturan, metodologi) |
| `style.css` | Tampilan responsif, mode terang/gelap, gaya cetak |
| `app.js` | Imputasi, evaluasi, proyeksi, klasifikasi, grafik SVG |
| `data.js` | Data hasil konversi dari CSV |
| `data/sabangau_sample.csv` | Dataset asli dari dosen (192 hari) |
| `vercel.json`, `.gitignore` | Konfigurasi |

## Pemetaan ke fitur wajib
- **W1** grafik + tabel, titik hilang ditandai pita merah (bagian 2)
- **W2** interpolasi linier dan rata-rata bergerak ±3 hari, asli vs hasil (bagian 3)
- **W3** sembunyikan ±10% nilai, hitung RMSE/MAPE, plus rata-rata 200 pengacakan dan rekomendasi otomatis (bagian 4)
- **W4** regresi linier N titik terakhir (N dapat diatur), h = 4 (bagian 5)
- **W5** aturan transparan dan tindakan per kelas (bagian 6)
- **W6** Metodologi dan Keterbatasan (bagian 7)
- **Konsep 2** simulator dengan slider muka air, kelembapan, dan curah hujan (bagian 1)

## Ringkasan satu halaman

**Metode imputasi terbaik.** Rata-rata 200 pengacakan (10% nilai diketahui disembunyikan):

| Variabel | Linier RMSE | Linier MAPE | Rata-rata bergerak RMSE | Rata-rata bergerak MAPE |
|---|---|---|---|---|
| Muka air tanah (m) | **0,0252** | **1,7%** | 0,0371 | 3,2% |
| Kelembapan tanah (%) | **1,66** | **2,1%** | 2,31 | 3,1% |
| Suhu (°C) | 1,30 | 2,9% | **1,25** | **2,8%** |
| Curah hujan | 0,0154 | tidak bermakna* | **0,0132** | tidak bermakna* |

Untuk muka air tanah (variabel utama), **interpolasi linier terbaik**, karena deretnya mulus dan menurun. Angka dapat sedikit berbeda dari tampilan aplikasi bila Anda menekan “Acak ulang” (itu satu pengacakan, bukan rata-rata). \*MAPE curah hujan membengkak karena banyak nilai mendekati nol.

**Aturan klasifikasi.** Dasar dari muka air tanah: ≥ −0,4 m Rendah; −0,4 s.d. −0,6 Sedang; −0,6 s.d. −0,9 Tinggi; < −0,9 Ekstrem. Kelembapan < 40% menaikkan satu kelas; hujan ≥ 0,05/hari menurunkan satu kelas. Hanya −0,4 m yang bersumber dari PP No. 57/2016; batas lainnya pilihan penulis.

**Keterbatasan.** Satu lokasi, 192 hari, tidak divalidasi terhadap kejadian api; ambang selain −0,4 m tidak dikalibrasi; proyeksi linier tidak memperhitungkan hujan mendatang; satuan curah hujan tidak dinyatakan di CSV. **Bukan alat peringatan resmi.**

## Tangkapan layar
![Halaman utama](screenshots/halaman_utama.png)

Halaman utama memuat tujuh bagian berurutan: simulator, data, imputasi, evaluasi, proyeksi, aturan, dan metodologi. Tampilan menyesuaikan mode terang/gelap perangkat.

## Temuan utama dari data
- Muka air tanah berkisar −1,05 sampai −0,43 m (rata-rata −0,81 m): **192 dari 192 hari berada di bawah ambang −0,4 m**.
- Proyeksi 4 hari (regresi 14 titik terakhir) menghasilkan muka air sekitar −1,05 sampai −1,06 m, sehingga seluruhnya berkelas **Ekstrem**.
- Hari 114–116 kehilangan muka air, kelembapan, dan hujan sekaligus (kemungkinan sensor terputus bersamaan); hari 145 hanya kehilangan suhu.

## Sumber dan pustaka
- Mahdiyasa et al. (2025), *Ecological Informatics*, doi:10.1016/j.ecoinf.2025.103532
- Taufik et al. (2022), *Agricultural and Forest Meteorology*
- Paket R peatfr (github.com/mellygsln/peatfr), hanya dipelajari; peatfr-web dan pfrsim tidak disalin
- PP No. 57 Tahun 2016 (ambang muka air tanah −0,4 m)
- Syam’ani (2025), *Pemrosesan Citra Penginderaan Jauh Berbasis Python dan Google Earth Engine, Vol. 1*, ULM Press
- Data: dataset Sabangau dari dosen pengampu
- Alat bantu AI: Claude (Anthropic) dipakai untuk membantu menyusun kode; saya dapat menjelaskan seluruh kodenya.
- Pustaka eksternal: tidak ada (HTML, CSS, JS, SVG murni)
