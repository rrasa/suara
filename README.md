# SUARA

[**Buka dashboard**](https://suara-rrasa.vercel.app/) · [**Notebook Kaggle**](https://www.kaggle.com/code/rasyasamrid/suara-did-negative-feedback-actually-fall) · [Lihat kode analisis](suara.ipynb)

![Dashboard SUARA](preview.png)

Dashboard analisis sentimen ulasan aplikasi transportasi online di Google Play untuk 2025. Buka site/index.html langsung atau jalankan **python -m http.server 8000 --directory site**. Tidak memerlukan koneksi internet untuk membaca dashboard.

## Coba analisis

- Pilih Grab, Cari driver, lalu Okt–Des 2025. Ada 3.129 ulasan bertopik utama pencarian driver dalam sampel ini.
- Ganti Jumlah menjadi Persen untuk memisahkan perubahan komposisi sentimen dari perubahan volume. Sentuh grafik untuk membaca angka per bulan.
- Klik topik atau simpul jaringan. Ketebalan garis menunjukkan banyaknya ulasan yang memuat pasangan tema. Satu pasangan dihitung dalam dua arah dengan setiap ulasan dihitung sekali. Bagian perbandingan selalu menyajikan tiga merek pada periode dan topik yang dipilih.
- CSV memuat agregat sesuai filter. Kolom jumlah perlu dijumlahkan untuk memperoleh banyaknya ulasan.

## Data dan sumber

Dari masing-masing 100.000 ulasan publik, 168.293 baris memenuhi kriteria pada 2025. Gojek 54.352, Grab 46.180, Maxim 67.761. Data dari Luthfi Abdillah (pandaa12), Apache 2.0, diproses menjadi agregat tanpa identitas.

- [Gojek](https://www.kaggle.com/datasets/pandaa12/gojek-app-reviews-indonesia-google-play-store)
- [Grab](https://www.kaggle.com/datasets/pandaa12/grab-app-reviews-indonesia-google-play-store)
- [Maxim](https://www.kaggle.com/datasets/pandaa12/maxim-app-reviews-indonesia-google-play-store)
- [IndoNLU SmSA](https://github.com/IndoNLP/indonlu/tree/master/dataset/smsa_doc-sentiment-prosa)
- [Manrope](https://github.com/google/fonts/tree/main/ofl/manrope), lisensi di site/OFL.md

## Menjalankan ulang pengolahan

Gunakan Python 3.13. Jalankan dari folder ini. Versi dataset di Kaggle dapat berubah. Pemeriksaan total di aggregate.py berlaku untuk snapshot saat proyek dibuat.

```sh
python -m pip install requests pandas numpy scikit-learn==1.8.0 threadpoolctl
python fetch.py pandaa12/gojek-app-reviews-indonesia-google-play-store pandaa12/grab-app-reviews-indonesia-google-play-store pandaa12/maxim-app-reviews-indonesia-google-play-store
python sources.py
python model.py
python aggregate.py
python pack.py
```

Hanya publikasikan folder site. Jangan bagikan CSV mentah. Folder kerja berisi data mentah lokal setelah tahap pengambilan.

## Evaluasi dan batasan

Regresi logistik dengan TF-IDF kata dan karakter dilatih pada SmSA dan sampel tambahan sebelum 2025 yang berlabel perkiraan dari rating. Macro-F1 0,8305 pada validasi SmSA. Optimisasi mencapai batas 250 iterasi. Evaluasi berlabel manusia pada domain aplikasi perlu dilakukan sebelum menggunakan hasil untuk keputusan bisnis. Hasil mewakili sampel ulasan. Deret waktu bisa terdampak cara pengambilan sampel. Bahasa individu dan lokasi pengulas tidak diverifikasi. Klasifikasi sentimen tidak memakai rating 2025.

NMF menemukan 12 komponen. Komponen digabung berdasarkan kata teratas menjadi 7 topik, satu komponen generik dikesampingkan. Tema kedua diikutkan jika bobot minimal 35% dari bobot tertinggi. Topik adalah perkiraan yang perlu diperiksa bersama konteks. Sebanyak 61.623 ulasan tanpa bobot tema masuk Lainnya. Perubahan terbesar merupakan selisih deskriptif bulanan, tanpa uji signifikansi atau klaim penyebab.


