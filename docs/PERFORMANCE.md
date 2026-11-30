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
| Waktu impor handler | 3000 ms |
| Memori heap awal | 48 MB |
| Waktu per pesan | 0,05 ms |

## Hasil terakhir

| Metrik | v34 | v35 |
|---|---|---|
| Waktu impor handler | 1342 ms | 756 ms |
| Memori heap awal | 49 MB | 33 MB |
| Memori RSS awal | 151 MB | 122 MB |
| Waktu per pesan | 0,0006 ms | 0,0006 ms |

Penurunan waktu impor dan memori berasal dari pemuatan malas modul v25 sampai v33. Modul hanya dimuat saat perintah keluarganya dipanggil, lalu disimpan di cache.

## Catatan

- Penonton file hot reload hanya aktif saat `RYNN_DEV=1`. Mode produksi tidak membuat watcher.
- Metadata case dibaca dari `lib/metadata-case.json`. Jalankan `npm run metadata:gen` setelah mengubah case di `handler.js`. Registry memberi peringatan bila ukuran `handler.js` berbeda dari metadata.
- Metrik respons disimpan dalam buffer 200 entri tanpa isi pesan atau kunci.
- Facade state tersedia untuk state baru dengan batas 20 entri dan TTL 15 menit. State lama belum dipindahkan.
- Cache teks dipakai oleh `.allmenu` dan indeks kategori, dan otomatis kosong saat metadata berubah.
