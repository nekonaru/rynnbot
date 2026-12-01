# Kinerja

Dokumen ini mencatat hasil benchmark Rynn dan cara menjalankannya. Angka di bawah diukur pada Node v24 di host penguji Windows. Angka dapat berbeda di perangkat lain yang masih dalam batas.

## Cara menjalankan

```bash
npm run bench:startup
npm run bench:message
npm run bench:budget
```

`bench:budget` menjalankan keduanya dan menggagalkan proses bila ada yang melebihi batas. Perintah ini juga berjalan di CI.

## Anggaran

| Metrik | Batas |
|---|---|
| Waktu impor handler | 6000 ms |
| Memori heap awal | 40 MB |
| Waktu per pesan | 0,05 ms |

## Hasil terakhir

| Metrik | v36 | v37 |
|---|---|---|
| Waktu impor handler | 756 ms | 0,7-1,5 dtk |
| Memori heap awal | 33 MB | 33 MB |
| Memori RSS awal | 121 MB | 100 MB |
| Waktu per pesan | 0,0006 ms | 0,0006 ms |

Angka impor sangat bergantung pada cache sistem. Penurunan waktu impor pada v37 berasal dari registry yang tidak membaca ulang handler, router dan kategori yang dibangun malas, serta canvas native yang dimuat saat pemakaian pertama.

## Catatan

- Penonton file hot reload hanya aktif saat `RYNN_DEV=1`. Mode produksi tidak membuat watcher.
- Metadata case dibaca dari `lib/metadata-case.json`. Jalankan `npm run metadata:gen` setelah mengubah case di `handler.js`. Registry memberi peringatan bila ukuran `handler.js` berbeda dari metadata.
- Metrik respons disimpan dalam buffer 200 entri tanpa isi pesan atau kunci.
- Facade state tersedia untuk state baru dengan batas 20 entri dan TTL 15 menit. State lama belum dipindahkan.
- Cache teks dipakai oleh `.allmenu` dan indeks kategori, dan otomatis kosong saat metadata berubah.
