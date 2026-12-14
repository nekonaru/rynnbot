# Changelog

## v56.0.18

Rynn v56.0.18 melengkapi tabel Perintah Populer README dengan perintah-perintah v56.

### Perbaikan dokumentasi

- **Perintah v56 kini tercantum di Perintah Populer.** Baris baru untuk `.menu <kategori>` dengan tombol navigasi, `.primbon`, `.anon`, `.rpg`, `.giveaway`, `.ultah`, `.attp`, `.terabox`, dan `.aifoto` ditambahkan di bagian atas tabel agar mudah ditemukan pengguna baru. Baris `.menu` juga dipertegas menyebut template daftar berisi tombol 15 kategori.

### Audit

- 1 tes baru di `test/dokumen.test.js`. Total **646 tes lolos**.
- `npm run check` lolos (544 berkas). Dua puluh empat audit gabungan: nol masalah.
- Coverage: 92,39 persen baris, 76,09 persen cabang, 90,63 persen fungsi.
- Audit router: 2743 case, 965 perintah menu, nol duplikat (tidak berubah).
## v56.0.17

Rynn v56.0.17 menampilkan posisi antrean anon, menerima stiker pada `.aifoto`, dan menyelaraskan judul daftar template.

### Perbaikan

- **Posisi antrean anon ditampilkan.** Modul anon kini mengekspor `posisiAntre` dan balasan menunggu mencantumkan nomor antrean, misalnya `(antrean posisi 1)`, bukan sekadar pesan mencari rekan tanpa kepastian.
- **`.aifoto` menerima balasan stiker.** Deteksi sumber kini menerima tipe image maupun sticker, sehingga membalas stiker dengan `.aifoto poster` langsung diproses. Bila dekode stiker gagal di server, error tetap dilaporkan jelas lewat jalur gagal yang ada.
- **Judul daftar template diselaraskan.** Title paramsJson template daftar kini `Kategori Menu`, sama dengan cabang `.menu list`, menggantikan label Daftar Menu yang berbeda untuk daftar yang sama.

### Audit

- 1 tes baru di `test/v56.test.js`, dan asersi pola aifoto lama diperbarui ke deteksi gambar-plus-stiker. Total **645 tes lolos**.
- `npm run check` lolos (544 berkas). Dua puluh empat audit gabungan: nol masalah.
- Coverage: 92,34 persen baris, 76,08 persen cabang, 90,61 persen fungsi.
- Audit router: 2743 case, 965 perintah menu, nol duplikat (tidak berubah).
## v56.0.16

Rynn v56.0.16 meningkatkan mode sketsa `.aifoto` dengan peregangan kontras otomatis.

### Perbaikan

- **Sketsa kini meregangkan kontras abu-abu sebelum dibalik.** Versi sebelumnya hanya membalik grayscale, sehingga foto terang menjadi gumpalan gelap tanpa detail. Kini nilai abu minimum dan maksimum gambar dipetakan ke rentang penuh 0-255 lalu dibalik, menghasilkan garis sketsa yang terbaca pada foto terang maupun gelap. Gambar datar satu warna tetap aman lewat penjaga rentang nol.

### Audit

- Asersi sketsa di `test/v56.test.js` diperbarui ke nilai peregangan penuh. Total **644 tes lolos**.
- `npm run check` lolos (544 berkas). Dua puluh empat audit gabungan: nol masalah.
- Coverage: 92,37 persen baris, 76,07 persen cabang, 90,62 persen fungsi.
- Audit router: 2743 case, 965 perintah menu, nol duplikat (tidak berubah).
## v56.0.15

Rynn v56.0.15 memperhalus masukan primbon dan akses bantuan anon.

### Perbaikan

- **Kecocokan primbon menerima nama dua kata.** `.primbon cocok Rina Amelia | Budi Santoso` dan bentuk berkoma kini memisahkan nama pada `|` atau `,` sebelum spasi, jadi nama lengkap dua kata tidak lagi terpotong menjadi dua nama pertama. Format dua nama satu kata tetap didukung.
- **`.anon bantuan` bisa dibuka dari grup.** Pemeriksaan bantuan kini berjalan sebelum pagar khusus-pribadi, jadi pengguna di grup tetap bisa membaca panduan anon tanpa harus pindah chat dulu. Aksi lain tetap khusus pribadi.

### Audit

- 2 tes baru di `test/v56.test.js`. Total **644 tes lolos**.
- `npm run check` lolos (544 berkas). Dua puluh empat audit gabungan: nol masalah.
- Coverage: 92,32 persen baris, 76,06 persen cabang, 90,60 persen fungsi.
- Audit router: 2743 case, 965 perintah menu, nol duplikat (tidak berubah).
## v56.0.14

Rynn v56.0.14 membetulkan tampilkan tanggal ulang tahun dan menerima format Indonesia DD-MM-YYYY.

### Perbaikan

- **Urutan tanggal tampil dibetulkan.** Input `2000-05-17` sebelumnya tampil sebagai `2000-17-05` karena hari dan bulan tertukar saat menyusun pesan simpan dan info. Kini selalu ditampilkan sebagai DD-MM-YYYY (`17-05-2000`) atau DD-MM bila tahun kosong, lewat satu helper `tampilUltah`.
- **Format DD-MM-YYYY diterima.** `.ultah simpan 17-05-2000` kini valid di samping format lama, dengan validasi hari per bulan dan rentang tahun 1900-2100 yang sama.

### Audit

- 1 tes baru di `test/v56.test.js`. Total **642 tes lolos**.
- `npm run check` lolos (544 berkas). Dua puluh empat audit gabungan: nol masalah.
- Coverage: 92,35 persen baris, 76,08 persen cabang, 90,62 persen fungsi.
- Audit router: 2743 case, 965 perintah menu, nol duplikat (tidak berubah).
## v56.0.13

Rynn v56.0.13 menambahkan bantuan `.anon` yang bisa dipanggil kapan saja.

### Perbaikan

- **`.anon bantuan` kini menampilkan panduan pemakaian.** Sebelumnya mengetik bantuan sebagai satu-satunya kata jatuh ke jalur relay: bila belum terhubung balasan hanya menyuruh mulai, dan bila sudah terhubung kata bantuan ikut terkirim ke rekan. Kini bantuan, help, dan ? sebagai token tunggal membalas daftar perintah anon beserta aturan chat pribadinya. Deskripsi `anon` di registri juga diperbarui menyebut bantuan.

### Audit

- 1 tes baru di `test/v56.test.js`. Total **641 tes lolos**.
- `npm run check` lolos (544 berkas). Dua puluh empat audit gabungan: nol masalah.
- Coverage: 92,31 persen baris, 76,06 persen cabang, 90,60 persen fungsi.
- Audit router: 2743 case, 965 perintah menu, nol duplikat (tidak berubah).
## v56.0.12

Rynn v56.0.12 memperhalus relay anonymous chat dan menampilkan sisa jeda pada status RPG.

### Perbaikan

- **Aksi anon hanya dikenali sebagai token tunggal.** Sebelumnya pesan relay yang diawali kata seperti next, start, atau stop ikut ditelan sebagai perintah dan tidak pernah sampai ke rekan. Kini `.anon next` satu kata tetap berganti rekan, sedangkan `.anon next time kita ketemu` diteruskan utuh sebagai pesan.
- **Status RPG menampilkan sisa jeda.** `.rpg` kini mencantumkan status siap atau sisa tunggu dungeon, arena, latih, dan boss, sehingga pemain tahu kapan aksi berikutnya bisa dilakukan tanpa menebak.

### Audit

- 2 tes baru di `test/v56.test.js`. Total **640 tes lolos**.
- `npm run check` lolos (544 berkas). Dua puluh empat audit gabungan: nol masalah.
- Coverage: 92,32 persen baris, 76,07 persen cabang, 90,60 persen fungsi.
- Audit router: 2743 case, 965 perintah menu, nol duplikat (tidak berubah).
## v56.0.11

Rynn v56.0.11 membetulkan arti mimpi primbon yang tertukar oleh subkata.

### Perbaikan

- **Pencarian makna mimpi kini memakai batas kata.** Sebelumnya pola tanpa batas kata membuat mimpi tentang kata seperti "rapi" tertukar dengan makna api, dan "kemasan" tertukar dengan makna uang, karena ketiganya mengandung pola yang sama di tengah kata. Kini pola dibungkus `\b...\b` sehingga hanya kata utuh yang cocok.

### Audit

- 1 tes baru di `test/v56.test.js`. Total **638 tes lolos**.
- `npm run check` lolos (544 berkas). Dua puluh empat audit gabungan: nol masalah.
- Coverage: 92,31 persen baris, 76,01 persen cabang, 90,60 persen fungsi.
- Audit router: 2743 case, 965 perintah menu, nol duplikat (tidak berubah).
## v56.0.10

Rynn v56.0.10 memberi jeda anti-spam pada dungeon dan arena RPG, dan membersihkan tautan Terabox dari tanda baca ekor.

### Perbaikan

- **Dungeon berjeda 30 detik dan arena 60 detik.** Sebelumnya kedua aksi bisa diulang tanpa henti untuk mengfarm emas dan EXP sampai nyawa habis. Kini percobaan beruntun ditolak dengan pesan tunggu sebentar. Pencatatan waktu memakai field baru yang kompatibel dengan data lama (field hilang dianggap nol).
- **Validasi Terabox membersihkan tanda baca ekor.** Tautan yang ditempel dari kalimat seperti `(https://www.terabox.com/s/abc).` kini dibersihkan sebelum divalidasi, sehingga tidak lagi berujung halaman error hanya karena tanda kurung atau titik.

### Audit

- 2 tes baru di `test/v56.test.js`. Total **637 tes lolos**.
- `npm run check` lolos (544 berkas). Dua puluh empat audit gabungan: nol masalah.
- Coverage: 92,33 persen baris, 76,02 persen cabang, 90,60 persen fungsi.
- Audit router: 2743 case, 965 perintah menu, nol duplikat (tidak berubah).
## v56.0.9

Rynn v56.0.9 membatasi relay anon dan unduhan Terabox agar tidak membebani memori maupun menunggu tanpa akhir.

### Perbaikan

- **Relay anonymous chat dibatasi 2000 karakter.** Pesan tempelan raksasa yang diteruskan ke rekan kini dipotong sebelum dikirim, sama seperti batas teks masuk lain di bot.
- **Halaman Terabox dibatasi ukuran dan waktu.** Respons halaman dipotong pada 2.000.000 karakter sebelum ekstraksi tautan, dan kesalahan timeout kini dilaporkan jelas sebagai penundaan 20 detik alih-alih pesan error mentah dari fetch.

### Audit

- 1 tes baru di `test/v56.test.js`. Total **635 tes lolos**.
- `npm run check` lolos (544 berkas). Dua puluh empat audit gabungan: nol masalah.
- Coverage: 92,28 persen baris, 76,03 persen cabang, 90,57 persen fungsi.
- Audit router: 2743 case, 965 perintah menu, nol duplikat (tidak berubah).
## v56.0.8

Rynn v56.0.8 memperhalus aturan sembuh RPG, validasi tahun ultah, dan pendaftaran keluarga fitur baru di menu builder.

### Perbaikan

- **Sembuh darurat tidak lagi mengklaim palsu.** Bila emas kurang dari 50 tetapi nyawa masih di atas setengah, `.rpg sembuh` kini menjawab agar mencari emas dulu lewat dungeon tanpa mengubah nyawa atau emas. Sembuh darurat gratis hanya berlaku saat nyawa benar-benar di bawah setengah.
- **Tahun ulang tahun harus masuk akal.** `parseTanggal` kini menolak tahun di bawah 1900 dan di atas 2100 selain validasi hari per bulan dari v56.0.6.
- **Keluarga v56 terdaftar di menu builder.** Nama `primbon`, `anon`, `giveaway`, `ultah`, `rpg`, `terabox`, `aifoto`, dan `attp` ditambahkan ke daftar KELUARGA agar dikenali konsisten oleh petunjuk aksi dan peringkasan menu keluarga.

### Audit

- 2 tes baru di `test/v56.test.js`. Total **634 tes lolos**.
- `npm run check` lolos (544 berkas). Dua puluh empat audit gabungan: nol masalah.
- Coverage: 92,32 persen baris, 76,02 persen cabang, 90,57 persen fungsi.
- Audit router: 2743 case, 965 perintah menu, nol duplikat (tidak berubah).
## v56.0.7

Rynn v56.0.7 memperbaiki jalan buntu ekonomi RPG-lite.

### Perbaikan

- **Sembuh darurat anti jalan buntu.** Sebelumnya pemain dengan nyawa nol dan emas di bawah 50 terkunci selamanya: dungeon, boss, arena, dan latih semuanya menolak saat nyawa habis, dan sembuh penuh menuntut 50 emas yang tidak bisa dicari. Kini bila emas kurang dari 50, `.rpg sembuh` memulihkan ke setengah nyawa secara gratis dengan pesan yang jelas. Sembuh penuh berbayar 50 emas tetap berlaku bila mampu.
- **Latih dibatasi saat nyawa rendah.** Latihan dengan nyawa 5 atau kurang kini ditolak dengan arahan sembuh dulu, bukan mengurangi nyawa sampai mentok di 1 berulang kali.

### Audit

- 1 tes baru di `test/v56.test.js`. Total **632 tes lolos**.
- `npm run check` lolos (544 berkas). Dua puluh empat audit gabungan: nol masalah.
- Coverage: 92,26 persen baris, 76,02 persen cabang, 90,57 persen fungsi.
- Audit router: 2743 case, 965 perintah menu, nol duplikat (tidak berubah).
## v56.0.6

Rynn v56.0.6 menyempurnakan kedaluwarsa giveaway dan validasi tanggal ulang tahun.

### Perbaikan

- **Giveaway kedaluwarsa sekarang ditangani.** Sebelumnya giveaway yang waktunya lewat tetap bisa diikuti selamanya dan menghalangi giveaway baru di chat yang sama. Kini `ikut` menolak setelah waktu berakhir dengan pesan yang jelas, `info` menampilkan status Berakhir (siap diundi), undi dan batal tetap bisa dilakukan pada yang kedaluwarsa, dan `buat` baru otomatis membersihkan yang lama.
- **Info giveaway menandai pembuatnya** dengan mentions JID asli, sama seperti hasil undian.
- **Tanggal ulang tahun divalidasi per bulan.** `31-02` dan `31-04` kini ditolak, `29-02` tetap diterima sebagai hari kabisat. Sebelumnya semua hari 1-31 diterima untuk semua bulan.

### Audit

- 2 tes baru di `test/v56.test.js`, plus penyesuaian jam pada tes giveaway lama. Total **631 tes lolos**.
- `npm run check` lolos (544 berkas). Dua puluh empat audit gabungan: nol masalah.
- Coverage: 92,29 persen baris, 75,94 persen cabang, 90,57 persen fungsi.
- Audit router: 2743 case, 965 perintah menu, nol duplikat (tidak berubah).
## v56.0.5

Rynn v56.0.5 membetulkan penyebutan orang pada giveaway dan ulang tahun, serta melabeli tombol template dengan jelas.

### Perbaikan

- **Pemenang giveaway kini benar-benar ditandai.** Hasil undian sebelumnya hanya teks `@nomor` biasa yang tidak memicu notifikasi. `undi` kini mengembalikan pemenang sebagai JID dan `jalankan` membalas dengan mentions asli, sama seperti pola pengumuman lain di bot.
- **Daftar ulang tahun hari ini kini menandai orangnya.** `.ultah cek` mengembalikan teks beserta mentions JID semua yang berulang tahun hari ini, bukan sekadar teks.
- **Label tombol template diperjelas.** Tombol `SC` diganti `Source` (tetap mengirim `.sc`) dan tombol daftar kecil diganti `Pilih Kategori` di kedua template tombol dan daftar.

### Audit

- 1 tes baru di `test/v56.test.js` (total menjadi **629 tes lolos** di putaran ini).
- `npm run check` lolos (544 berkas). Dua puluh empat audit gabungan: nol masalah.
- Coverage: 92,27 persen baris, 75,98 persen cabang, 90,53 persen fungsi.
- Audit router: 2743 case, 965 perintah menu, nol duplikat (tidak berubah).
## v56.0.4

Rynn v56.0.4 menyempurnakan keamanan anon, batas render gambar, dan menyatukan sumber baris kategori menu tombol.

### Perbaikan

- **Anonymous chat hanya di chat pribadi.** `.anon` start, next, dan relay kini ditolak di grup agar pesan anonim tidak bocor ke banyak orang. Perintah berhenti tetap boleh dari mana saja untuk membersihkan antrean lama.
- **Satu sumber baris kategori.** Helper `barisKategoriMenu` di `lib/menu-builder.js` kini dipakai template menu dan cabang `.menu list`, menggantikan dua salinan bangun daftar yang bisa tidak sinkron.
- **Gambar gaya foto dibatasi 2000px.** `.aifoto` kini mengecilkan gambar besar sebelum memproses piksel agar tidak menghabiskan memori pada foto raksasa.
- **ATTP memotong kata sangat panjang.** Kata tunggal yang melebihi lebar kanvas kini dipecah per karakter sebelum dibungkus baris, tidak lagi meluap keluar kanvas.
- **Ekstraksi Terabox diperketat.** Tautan generik sekarang wajib mengandung `dlink` atau segmen `/dl/`. Tautan unduh aplikasi biasa tidak lagi tertukar sebagai tautan berkas.
- **Cabang template kosong dihapus.** Tipe menu tak dikenal kini jatuh ke balasan teks yang meminta `.allmenu`, bukan diam tanpa balasan.

### Audit

- 4 tes baru di `test/v56.test.js`. Total **628 tes lolos**.
- `npm run check` lolos (544 berkas). Dua puluh empat audit gabungan: nol masalah, termasuk metadata case yang diregenerasi (2743 case).
- Coverage: 92,28 persen baris, 76,05 persen cabang, 90,51 persen fungsi.
- Audit router: 2743 case, 965 perintah menu, nol duplikat (tidak berubah).
## v56.0.3

Rynn v56.0.3 melengkapi rantai navigasi tombol dan menguji render canvas secara nyata.

### Perbaikan

- **`.menu list` kini memakai daftar tombol.** Cabang list/indeks pada case menu sebelumnya hanya membalas indeks teks. Sekarang ia mengirim pesan daftar `single_select` dinamis dari registry (15 kategori plus Semua Menu) dengan tombol Semua Menu, dan jatuh ke indeks teks bila pengiriman tombol gagal. Rantai navigasi kini utuh: template tombol atau daftar, pilih kategori, lalu tombol Kembali di submenu.
- **Dungeon RPG berganti seed tiap percobaan.** Sebelumnya seed hanya dari pengirim, tanggal, dan level, sehingga percobaan berulang di hari yang sama selalu menghasilkan gulungan yang sama. Kini seed memakai waktu percobaan. Boss tetap per hari sesuai cooldown-nya.
- **Render ATTP dan gaya foto teruji nyata.** Tes baru benar-benar menjalankan canvas lokal: `buatAttp` dan ketiga mode `prosesGambar` menghasilkan PNG valid, atau gagal dengan pesan canvas yang jelas bila paket tidak tersedia.

### Audit

- 3 tes baru di `test/v56.test.js`. Total **624 tes lolos**.
- `npm run check` lolos (544 berkas). Dua puluh empat audit gabungan: nol masalah.
- Coverage: 92,21 persen baris, 76,01 persen cabang, 90,48 persen fungsi.
- Audit router: 2743 case, 965 perintah menu, nol duplikat (tidak berubah).
## v56.0.2

Rynn v56.0.2 meratakan navigasi tombol ke semua perintah menu kategori.

### Perbaikan

- **Semua perintah xxxmenu kini bertombol.** `.botmenu`, `.groupmenu` dan `.grupmenu`, `.searchmenu`, `.downloadmenu`, `.quotesmenu`, `.toolsmenu`, `.aimenu`, `.randommenu`, `.stalkermenu`, `.animemenu`, `.gamemenu`, `.funmenu`, `.edukasimenu`, `.ownermenu`, dan `.authormenu` sebelumnya membalas teks polos, sedangkan `.menu <kategori>` sudah bertombol. Kini semuanya lewat helper `kirimMenu` yang sama: teks menu kategori plus tombol Kembali dan Semua Menu, dengan fallback teks bila pengiriman tombol gagal.
- **Blok submenu `.menu <kategori>` disederhanakan** memakai helper yang sama, menghapus duplikasi blok kirim tombol.
- **Tombol template lokasi memakai prefix aktif.** Template 4 sebelumnya menuliskan id `.allmenu` dan `.donasi` secara harfiah bertitik, kini memakai prefix bot yang sedang dipakai seperti template lain.

### Audit

- 2 tes baru di `test/v56.test.js`. Total **621 tes lolos**.
- `npm run check` lolos (544 berkas). Dua puluh empat audit gabungan: nol masalah.
- Coverage: 92,10 persen baris, 76,04 persen cabang, 90,41 persen fungsi.
- Audit router: 2743 case, 965 perintah menu, nol duplikat (tidak berubah).
## v56.0.1

Rynn v56.0.1 menyempurnakan dua titik implementasi v56.0.0.

### Perbaikan

- **`.aifoto` memakai pola handler yang sudah mapan.** Deteksi gambar sekarang memakai `quoted.type` dan `quoted.download()` seperti perintah media lain, bukan properti `mimetype` yang belum tentu ada. Mode divalidasi dari `MODE_AIFOTO` sebelum gambar diunduh, jadi mode salah langsung ditolak tanpa buang unduhan.
- **Kode QC lokal yang tidak terpakai dihapus.** Audit menemukan `.qc` sudah ada dari versi lama lewat API existing, sehingga render QC lokal buatan v56.0.0 tidak pernah terpakai. Fungsi `buatQC` di `lib/v56/stiker-lanjut.js` dihapus; `.attp` tetap memakai canvas lokal.

### Audit

- 2 tes baru di `test/v56.test.js`. Total **619 tes lolos**.
- `npm run check` lolos (544 berkas). Dua puluh empat audit gabungan: nol masalah.
- Audit router: 2743 case, 965 perintah menu, nol duplikat (tidak berubah).
## v56.0.0

Rynn v56.0.0 menambah menu tombol, sembilan perintah baru dari Fase A dan B, dan menghapus sistem pengingat terjadwal berbasis agama agar project tetap general.

### Breaking change

- **Sistem pengingat terjadwal berbasis agama dihapus** dari kode dan dokumentasi: blok jadwal di `settings.js`, timer broadcast di `index.js`, setelan grup terkait, toggle `setgroupgw`, contoh reminder, baris README, dan tes lamanya. Grup yang sebelumnya menyalakan pengingat itu tidak lagi menerima pesan terjadwal tersebut.

### Menu tombol

- **Daftar kategori dinamis.** Template listo menu dibangun langsung dari registry: 15 kategori beserta jumlahnya, barisnya mengirim `.menu <kategori>`. Daftar statis 13 kategori lama yang belum mengenal MUSIK dihapus.
- **Tombol navigasi di submenu.** `.menu <kategori>` kini membalas teks menu kategori dengan tombol Kembali (`.menu`) dan Semua Menu (`.allmenu`). Bila klien tidak mendukung tombol, balasan jatuh ke teks biasa.
- **Tombol Kategori di template tombol** mengirim `.menu list` (indeks teks). `.allmenu` tetap satu pesan teks sesuai aturan project.

### Fitur baru Fase A

- **Primbon non-religius** (`.primbon`): arti mimpi, arti nama, kecocokan dua nama, dan arah rezeki. Murni deterministik dari tabel lokal tanpa API luar.
- **Anonymous chat** (`.anon`): antrean pencocokan, relay pesan tanpa identitas, ganti rekan, berhenti, dan pembersihan sesi kedaluwarsa.
- **Stiker ATTP** (`.attp`): teks warna-warni dirender lokal lewat canvas lalu dikirim sebagai stiker. `.qc` lama tetap memakai jalur API existing.
- **Giveaway grup** (`.giveaway`): buat dengan durasi, ikut unik, info, undi oleh pembuat atau admin, dan batal.
- **Pengingat ulang tahun** (`.ultah`): simpan, hapus, info, dan daftar ulang tahun hari ini.

### Fitur baru Fase B

- **RPG-lite** (`.rpg`): dungeon harian deterministik, boss harian, arena PvE, latih, sembuh, dan status. Menumpang state level, exp, emas, dan nyawa sendiri.
- **Terabox** (`.terabox`): validasi tautan share dan ekstraksi tautan unduhan dari halaman. Best effort dengan pesan gagal yang jelas bila struktur halaman berubah.
- **Gaya foto lokal** (`.aifoto`): posterisasi, hitam-putih, dan sketsa dari piksel gambar yang direply. Diproses lokal lewat canvas, tanpa API luar dan tanpa kunci.

### Audit

- 11 tes baru di `test/v56.test.js` plus `npm run audit:v56` yang menjaga nol konten pengingat berbasis agama, menu tombol dinamis, dan kelengkapan sembilan keluarga baru. Audit gabungan kini 24.
- `npm run check` lolos (544 berkas).
- Coverage: 92,15 persen baris, 76,07 persen cabang, 90,45 persen fungsi.
- Audit router: 2743 case, 965 perintah menu, 15 kategori, nol duplikat.

### Batas
- Panel Pterodactyl, JPM massal, dan konten dewasa dari script lain sengaja tidak diadopsi.
- Tidak ada kode script luar yang disalin. Semua fitur ditulis ulang sebagai modul native `lib/v56/`.
- Tidak menambah dependency baru.
## v55.0.7

Rynn v55.0.7 menyempurnakan sisa celah dokumentasi: variabel lingkungan, angka benchmark terkini, dan struktur proyek.

### Perbaikan dokumentasi

- **`.env.example` dilengkapi.** Dua variabel yang dibaca kode belum tercantum: `BOT_NUMBER` (alternatif nomor pairing di `index.js`) dan `RYNN_DEV` (mode pengembangan hot-reload). Variabel sistem `PREFIX`, `SHELL`, `COMSPEC`, dan `USER` sengaja tidak dicantumkan karena bukan konfigurasi pengguna.
- **`docs/PERFORMANCE.md` diperbarui dari pengukuran terbaru.** Serialisasi penuh 421 ms, satu chat berubah 8 ms, tanpa perubahan 6 ms. Waktu impor handler sangat bergantung cache sistem (terukur 542-3201 ms, hangat 542-782 ms) dan heap awal 29-31 MB.
- **Badge rilis terbaru di README.** Lencana dinamis GitHub selalu menunjukkan rilis terkini, jadi README tidak pernah basi soal versi.
- **Struktur proyek di README dilengkapi** dengan berkas kunci yang belum tercantum: `catur.js`, `db-serializer.js`, `kunci-aman.js`, `metrik-perintah.js`, `command-registry.js`, `menu-builder.js`, `menu-aksi.js`, `daftar-perintah.txt`, `deskripsi-perintah.js`, `metadata-case.json`, `data-state.js`, folder `lib/handler/`, `lib/v12-v50/`, `src/dashboard/`, dan `src/setup-wizard.js`.
- **`SECURITY.md` kini menyebut audit lokal** (`npm run audit:keamanan` dan `npm run audit`) untuk pengelola repo.

### Audit

- 5 tes dokumentasi baru di `test/dokumen.test.js` menjaga .env.example, badge dan struktur README, COMMANDS.md 15 kategori, PERFORMANCE.md, dan SECURITY.md tetap selaras. Total **607 tes lolos**.
- `npm run check` lolos (533 berkas).
- Coverage: 92,46 persen baris, 76,13 persen cabang, 90,59 persen fungsi.
- Audit router: 2735 case, 957 perintah menu, nol duplikat. Dua puluh tiga audit gabungan: nol masalah.
- Semua 22 tautan jangkar Daftar Isi README terhubung ke judul yang benar.

### Batas
- Tidak ada perubahan perilaku bot selain isi .env.example dan dokumen.
- Tidak menambah perintah atau dependency baru.
## v55.0.6

Rynn v55.0.6 adalah audit dokumentasi: semua dokumen diselaraskan dengan kondisi project versi sekarang.

### Perbaikan dokumentasi

- **`docs/COMMANDS.md` diregenerasi.** Dokumen lama masih tertulis 14 kategori dan belum mempunyai bagian MUSIK. Sekarang 957 perintah dalam 15 kategori termasuk MUSIK.
- **`SECURITY.md` diperbarui.** Tabel versi yang didukung masih menyebut 3.x. Sekarang 55.x didukung dan versi di bawah 55.0 tidak.
- **README bagian Pengujian dilengkapi.** Kini mencantumkan `npm run test:coverage`, `npm run audit`, `npm run bench:budget`, dan `npm run bench:store` beserta syaratnya, bukan hanya check dan test.
- **README bagian CI disesuaikan dengan workflow nyata:** check, test, coverage, audit penuh, bench budget, dan npm audit advisory.
- **Baris kategori baku v21 diperjelas** menjadi 15 kategori sejak MUSIK di v53, dan daftar scripts di struktur proyek kini menyebut audit dan benchmark.
- **Berkas sisa `cek-v47.mjs` dihapus.** Itu skrip rencana lama yang mengimpor berkas yang sudah tidak ada.

### Perbaikan perilaku dari temuan audit

- **`.grupmenu` kini berfungsi.** Menu dan README menjanjikan `.grupmenu` sebagai alias `.groupmenu`, tetapi handler tidak mempunyai case-nya. Case `grupmenu` ditambahkan bersebelahan dengan `groupmenu`, metadata diregenerasi (2735 case), dan teks deskripsi sampah di `lib/daftar-perintah.txt` diganti `Alias .grupmenu`.

### Audit

- 1 tes baru untuk alias grupmenu. Total **602 tes lolos**.
- `npm run check` lolos (532 berkas).
- Coverage: 92,39 persen baris, 76,12 persen cabang, 90,57 persen fungsi.
- Audit router: 2735 case, 957 perintah menu, nol duplikat. Dua puluh tiga audit gabungan: nol masalah.
- Pemeriksaan silang: 625 perintah disebut di README, semuanya dikenal registry atau case handler, kecuali `.env`, `.github`, `.js`, dan `.prettierrc` yang memang bukan perintah.

### Batas
- Perintah terdaftar tetap 957 dalam 15 kategori. Satu case alias baru menambah jumlah case menjadi 2735.
- Tidak menambah dependency baru.
## v55.0.5

Rynn v55.0.5 menyempurnakan jalur masuk menu musik yang tersisa agar konsisten di semua titik.

### Perbaikan

- **`.explore musik`, `.jelajah musik`, dan `.cmdlist musik` kini membuka menu penuh.** Sebelumnya ketiga jalur itu hanya menampilkan satu baris `.musik` dari registry, padahal jalur lain menampilkan 81 aksi.
- **Deskripsi bantuan musik diperbarui.** Teks lama hanya menyebut lima topik. Sekarang menyebut 81 aksi dan delapan kelompoknya, sehingga `.bantuan musik` dan daftar jelajah tidak menyesatkan.
- **Label kelompok di menu penuh kini bercantumkan jumlah.** Misalnya `Dasar nada (10)` dan `Akor (14)`, sama seperti ringkasan di allmenu.
- **Hub `.musik` memakai prefix aktif bot.** Sebelumnya contoh di hub selalu memakai titik. Sekarang `jalankan` menerima prefix dari handler, jadi menu mengikuti prefix yang sedang dipakai (misalnya `#`).

### Audit

- 4 tes baru di `test/menu-musik.test.js`. Total **601 tes lolos**.
- `npm run check` lolos (533 berkas).
- Coverage: 92,42 persen baris, 76,13 persen cabang, 90,57 persen fungsi.
- Audit router: 2734 case, 957 perintah menu, nol duplikat. Dua puluh tiga audit gabungan: nol masalah.

### Batas
- Isi musik tidak berubah: tetap 81 aksi, 6 alias, dan 15 kategori.
- Tidak menambah perintah atau dependency baru.
## v55.0.4

Rynn v55.0.4 menyempurnakan menu musik: allmenu memakai ringkasan pendek, dan `.musik` tanpa aksi memakai format menu yang sama.

### Perbaikan

- **Allmenu sejajar blok ringkas lain.** Blok MUSIK di allmenu kini memakai `ringkasanMusik`: kepala, ringkasan 81 aksi, penunjuk `.menu musik (semua aksi)`, 8 label kelompok beserta jumlahnya, dan 6 alias. Total 19 baris, bukan 100 baris menu penuh. Menu penuh tetap di `.menu musik`, sama seperti kategori lain membedakan menu ringkas dan menu penuh.
- **`.musik` tanpa aksi sudah rapi.** Balasan hub lama yang berupa daftar berkoma diganti `menuMusik` yang sama dengan `.menu musik`, sehingga tidak ada lagi dua gaya tampilan untuk hal yang sama.
- **Audit v52 diselaraskan** ke petunjuk pemakaian baru (`.musik <aksi> (81 aksi)`).

### Audit

- 2 tes baru di `test/menu-musik.test.js` dan penyesuaian asersi hub di tes v50, v52, dan v53 ke format baru. Total **597 tes lolos**.
- `npm run check` lolos (533 berkas).
- Coverage: 92,45 persen baris, 76,13 persen cabang, 90,59 persen fungsi.
- Audit router: 2734 case, 957 perintah menu, nol duplikat. Dua puluh tiga audit gabungan: nol masalah.

### Batas
- Isi musik tidak berubah: tetap 81 aksi, 6 alias, dan 15 kategori.
- Tidak menambah perintah atau dependency baru.
## v55.0.3

Rynn v55.0.3 merapikan tampilan blok MUSIK agar sama gaya dengan kategori lain.

### Perbaikan

- **Satu kotak datar, satu aksi per baris.** Menu musik kini memakai bentuk yang sama dengan blok kategori lain di allmenu: kepala `MUSIK`, baris `│ .musik <aksi>`, label kelompok polos `├ *Dasar nada*`, lalu alias sebagai baris perintah biasa di dalam kotak. Sub-kotak bersarang dan daftar berkoma yang wrap di tengah dihapus.
- **Alias masuk kotak.** Keenam alias (`musikakor` sampai `musikprogresi`) kini tercantum sebagai baris perintah di kelompok Alias, bukan teks lepas di luar kotak.
- **Contoh satu baris pendek** di bawah kotak, tidak lagi wrap.

### Audit

- Tes menu musik diperbarui: semua aksi sebagai baris `│ .musik <aksi>`, tepat satu sub-kotak pembuka dan penutup, dan tidak ada baris melebihi 40 karakter.
- Total **595 tes lolos**.
- `npm run check` lolos (533 berkas).
- Coverage: 92,40 persen baris, 76,12 persen cabang, 90,57 persen fungsi.
- Audit router: 2734 case, 957 perintah menu, nol duplikat. Dua puluh tiga audit gabungan: nol masalah.

### Batas
- Isi menu tidak berubah: tetap 81 aksi dan 6 alias.
- Tidak menambah perintah, aksi, kategori, atau dependency baru.
## v55.0.2

Rynn v55.0.2 merapikan menu musik dan blok MUSIK di allmenu.

### Perbaikan

- **Menu musik ringkas berkelompok.** `.menu musik` kini satu pesan 22 baris: 8 kelompok aksi dengan jumlahnya (dasar nada 10, tangga nada 12, akor 14, harmoni 8, ritme 13, notasi 4, alat 8, lagu dan audio 12), ditambah 6 alias dan contoh pemakaian.
- **Blok MUSIK di allmenu tidak lagi satu baris.** Handler menyisipkan blok menu musik yang sama ke `bangunAllMenuRingkas`, sehingga pembaca allmenu melihat 81 aksi, bukan hanya `.musik`.
- **Label jumlah jujur.** Indeks kategori, ringkasan kategori, dan indeks allmenu melabeli MUSIK sebagai `81 aksi`. Registry memang hanya mendaftarkan 1 perintah `.musik`, dan label lama `(1 perintah)` menyesatkan.

### Audit

- 2 tes baru dan 2 tes diperluas di `test/menu-musik.test.js`. Total **595 tes lolos**.
- `npm run check` lolos (533 berkas).
- Coverage: 92,45 persen baris, 76,12 persen cabang, 90,59 persen fungsi.
- Audit router: 2734 case, 957 perintah menu, nol duplikat. Dua puluh tiga audit gabungan: nol masalah.

### Batas
- Tidak menambah perintah, aksi, atau kategori baru. Jumlah terdaftar tetap 957.
- Tidak menambah dependency baru.
## v55.0.1

Rynn v55.0.1 memperbaiki menu musik yang kosong.

### Perbaikan

- **`.menu musik` kini keluar.** `lib/menu-builder.js` memetakan nama `musik` ke kategori MUSIK, dan handler memakai `menuMusik` dari `lib/v50/musik.js` secara lazy. Menu berisi **81 aksi** yang dikelompokkan (dasar nada, tangga nada, akor, harmoni, ritme, notasi, alat, lagu dan audio), 6 alias, dan contoh pemakaian, dalam satu pesan.
- **Konsisten di jalur lain.** `.explore musik`, `.jelajah musik`, dan `.cmdlist musik` kini mengenali kategori MUSIK lewat peta yang sama.

### Audit

- 4 tes unit baru di `test/menu-musik.test.js`. Total **593 tes lolos**.
- `npm run check` lolos (533 berkas).
- Coverage: 92,39 persen baris, 76,10 persen cabang, 90,57 persen fungsi.
- Audit router: 2734 case, 957 perintah menu, nol duplikat. Dua puluh tiga audit gabungan: nol masalah.

### Batas
- Tidak menambah perintah, aksi, atau kategori baru.
- Tidak menambah dependency baru.
## v55.0.0

Rynn v55.0.0 adalah putaran integrasi mendalam: tulis store yang efisien, ketahanan perintah, lazy fase 3, dan ekstraksi catur. Tanpa keluarga fitur baru dan tanpa dependency baru.

### Performa

- **Cache kompresi store per chat.** `lib/db-serializer.js` kini menyimpan hasil kompresi tiap chat dengan versi panjang array dan id pesan pertama serta terakhir. Chat yang tidak berubah tidak dikompresi ulang. Benchmark `npm run bench:store` pada store sintetis 200 chat x 200 pesan: satu chat berubah 8 ms, tanpa perubahan 7 ms, dari baseline serialisasi penuh 1.890 ms pada pengukuran awal v55.
- **Lazy fase 3.** Impor statis v12 sampai v24 dan data-v23 di `handler.js` diganti `siapkanModulLama()` dengan cache. Modul lama dimuat saat pesan pertama ditangani, bukan saat impor handler. Heap awal terukur 29 MB, dalam anggaran 48 MB.

### Ketahanan

- **Pembungkus perintah.** Blok `switch (command)` utama dibungkus try/catch. Perintah yang melempar membalas pesan singkat, mencatat log terstruktur tanpa isi pesan, dan tidak menghentikan pemrosesan pesan berikutnya.
- **Metrik perintah nyata.** `lib/metrik-perintah.js` mencatat sukses, gagal, dan durasi per perintah. Ringkasannya tampil di `.sistemawal` sebagai `perintah`.

### Struktur

- **Catur dipindah ke `lib/catur.js`.** Pemulihan sesi, normalisasi promosi, coba langkah, status permainan, dan alamat papan kini satu modul yang dipakai tiga titik di handler. Tidak ada perubahan perilaku perintah catur.
- **Kode mati diaudit.** `npm run audit:v55` mencatat kandidat ekspor tak terpakai dan menjaga invarian v55. Ekspor `daftar*` adalah konvensi registry, jadi tidak dihapus. `lib/process-guard.js` hanya dipakai tes dan dipertahankan.

### Audit

- 14 tes unit baru di `test/v55.test.js`. Total **589 tes lolos**.
- `npm run check` lolos (532 berkas).
- Coverage: 92,42 persen baris, 76,07 persen cabang, 90,56 persen fungsi.
- Audit router: 2734 case, 957 perintah menu, nol duplikat.
- Dua puluh tiga audit gabungan: nol masalah.

### Batas
- Versi cache chat memakai panjang array dan id pertama serta terakhir. Edit isi pesan di tengah array dengan id sama tidak terdeteksi sampai cache dibersihkan saat startup atau restore.
- Tidak menambah perintah atau kategori baru.
- Tidak menambah dependency baru.
## v54.0.0

Rynn v54.0.0 adalah putaran audit keamanan dan ketahanan input tanpa keluarga fitur baru.

### Keamanan

- **Regex pengguna dibatasi.** `.dev regex` menolak pola di atas 200 karakter, teks di atas 2000 karakter, dan pola dengan kuantifier bersarang yang berpotensi backtracking berat.
- **Kunci aman.** `lib/kunci-aman.js` menolak `__proto__`, `constructor`, dan `prototype`. Dipakai warung, voting, klub, prompt, lokasi, dan galang.
- **Ratakan JSON** menyaring kunci berbahaya dari keluaran.
- **Kedalaman parser dibatasi.** Evaluator ekspresi maksimal 200 tingkat, parser logika maksimal 100. Input bersarang panjang tidak lagi menghabiskan stack.
- **Nama case divalidasi.** Perintah owner yang menghapus case kini hanya menerima huruf kecil, angka, dan garis bawah, serta membatalkan bila jumlah case cocok bukan tepat satu.
- **Alias divalidasi** sebelum dipakai dalam pencarian.

### Audit

- `npm run audit:keamanan` ditambahkan: eval hanya di jalur owner, path pengguna lewat `pathAman`, regex dan kedalaman dibatasi, kunci aman dipakai, dan tidak ada `process.env` mentah yang dicetak.
- 9 tes unit baru di `test/v54.test.js`. Total **575 tes lolos**.
- `npm run check` lolos (527 berkas).
- Coverage: 92,40 persen baris, 76,10 persen cabang, 90,54 persen fungsi.
- Audit router: 2734 case, 957 perintah menu, nol duplikat.
- Dua puluh dua audit gabungan: nol masalah.

### Batas
- Tidak menambah kategori di luar kategorinya yang ada.
- Tidak menambah dependency baru.
- `eval` tetap tersedia untuk owner sebagai fitur sadar risiko, sekarang tercatat di audit.

## v53.0.0

Rynn v53.0.0 menjadikan MUSIK kategori penuh dan mengembangkan hub musik menjadi 81 aksi, dari 46 aksi di v52.

### Kategori MUSIK

- `musik` pindah dari EDUKASI ke kategori MUSIK. Kini ada 15 kategori.
- `MUSIK` ditambahkan ke daftar kategori baku pada audit menu dan audit kategori.
- Entri menu tetap satu baris: `.musik`.

### 35 aksi musik baru

- **Nada dan interval:** intervalnama, intervalsusun.
- **Tangga nada:** tangganama, modenama.
- **Harmoni:** fungsiharmoni, modulasi, akorroman, akornext.
- **Akor dan melodi:** akorvoicing (close, drop2, drop3), arpeggio, bassline.
- **Ritme:** tempoistilah, biramakompleks, poliritme, groove, ritme, metronom, ketukdaftar.
- **Suara dan audio:** suara, instrument, jangkauan, dinamika, artikulasi, equalizer, sampel, audioinfo, desibel.
- **Diagram dan kreatif:** fretchord, pianochord, tabulatur, carinada, komposisi, melodi, notbalok.
- **Lagu:** lagu membaca dataset LAGU_DAERAH yang sudah ada.

### Perbaikan

- **Oktaf akor diperluas dan inversi** tidak lagi dihitung dua kali. C13 kini C5, bukan C6.
- **Nada Cb dan B#** melintasi batas oktaf dengan benar.

### Struktur

- Aksi baru dijalankan lewat base `.musik`, sehingga tidak ada case router baru. Jumlah case tetap 2734.

### Audit

- 12 tes unit baru di `test/v53.test.js`. Total **566 tes lolos**.
- `npm run check` lolos (524 berkas).
- Coverage: 92,38 persen baris, 76,03 persen cabang, 90,54 persen fungsi.
- Audit router: 2734 case, 957 perintah menu, nol duplikat.
- Dua puluh satu audit gabungan: nol masalah.

### Batas
- Tidak menambah dependency baru.
- Musik tetap satu keluarga di kategori MUSIK, bukan banyak keluarga terpisah.
## v52.0.0

Rynn v52.0.0 mengembangkan `musik` menjadi hub penuh dengan 46 aksi, dari 6 aksi sebelumnya. Tidak ada keluarga fitur baru.

### Musik

- **Hub:** `.musik` menampilkan semua aksi yang dikelompokkan: dasar nada, tangga nada, akor, harmoni, ritme, notasi, dan alat.
- **Dasar nada:** nada, midi, oktaf, enharmonik, balik, periode.
- **Tangga nada dan mode:** mode, kromatik, pentatonik, blues, minor harmonik, minor melodik, whole tone, diminished, derajat.
- **Akor:** akorbalik, akorkomponen, akoranalisis, akorseventh, akorsus, akorextended, power.
- **Ritme:** birama, tempo, ketuk, triplet, pola, drum.
- **Harmoni:** kunci, harmonisasi, kadens, lingkar kuint, relatif.
- **Notasi:** notasi solmisasi, solfege, not angka.
- **Alat:** tuning gitar, bass, ukulele, biola, capo, fretboard, piano.

### Perbaikan

- **Oktaf nada di atas satu oktaf** pada akor diperluas dan inversi tidak lagi dihitung dua kali. Contoh: C13 kini C5, bukan C6.
- **Nada Cb dan B#** melintasi batas oktaf dengan benar, dilanjutkan dari v51.

### Struktur

- Aksi baru dijalankan lewat base `.musik`, sehingga tidak ada case router, entri menu, atau metadata baru. Jumlah case tetap 2734.

### Audit

- `npm run audit:v52` ditambahkan: 46 aksi unik, semua tercantum di hub, hub di bawah 4 KB.
- 9 tes unit baru di `test/v52.test.js`. Total **554 tes lolos**.
- `npm run check` lolos (522 berkas).
- Coverage: 92,32 persen baris, 75,67 persen cabang, 90,44 persen fungsi.
- Audit router: 2734 case, 957 perintah menu, nol duplikat.
- Dua puluh satu audit gabungan: nol masalah.

### Batas
- Tidak menambah kategori di luar 14 kategori baku. Musik tetap keluarga di EDUKASI dengan hub penuh.
- Tidak menambah dependency baru.
## v51.0.0

Rynn v51.0.0 menutup 19 temuan audit pada rilis v50 tanpa keluarga fitur baru.

### Perbaikan bug

- **`dev diff` dibatasi 400 baris per sisi.** Sebelumnya matriks kuadratik bisa menghabiskan ratusan MB.
- **`zip ekstrak` menolak entri di atas 1 MB** sebelum membaca seluruh isi.
- **`kompresi gunzip` memakai `maxOutputLength` 1 MB**, sehingga tidak bisa dipakai sebagai bom dekompresi.
- **`warung iklan` benar-benar menaikkan harga jual 10 persen.** Sebelumnya klaim itu tidak dijalankan.
- **Order saham dieksekusi otomatis** saat harga menyentuh limit dan uang cukup.
- **Kuis resep menerima judul tampilan**, bukan hanya kunci dataset.
- **Kuis mata uang tidak lagi menyertakan contoh negara** yang membocorkan jawaban.
- **Kuis negara melewati ibu kota yang memuat nama negaranya.**
- **Impor kas memangkas catatan ke 200 entri.**
- **Opsi poll klub dibatasi 10.**
- **`musik` menangani Cb, B#, E#, dan Fb** dengan oktaf yang benar.
- **Nilai properti dan harga jual memakai satu rumus level.**
- **State wizard setup punya waktu kedaluwarsa** dan bisa disapu.
- **`kalkulus` mendukung pemisah `|`** untuk ekspresi yang diakhiri angka.
- **PDF menyaring karakter non-Latin1** agar tidak menjadi mojibake.
- **`astronomi banding` memahami juta dan ribu** saat membandingkan jarak.
- **`perjalanan anggaran` menolak teks kosong.**
- **`gambar crop` memberi pesan jelas** bila posisi di luar gambar.
- **Peringatan metadata yang selalu benar dihapus** dari registry.

### Optimalisasi

- **Pemeriksaan versi registry dan cache menu di-throttle.** Di produksi dicek sekali, di DEV maksimal per detik. `infoCommand` turun dari sekitar 50 mikrodetik menjadi di bawah 1 mikrodetik setelah pemeriksaan pertama.

### Audit

- `npm run audit:v51` ditambahkan: 19 perbaikan dijaga di tingkat sumber.
- 17 tes regresi baru di `test/v51.test.js`. Total **545 tes lolos**.
- `npm run check` lolos (521 berkas).
- Coverage: 92,22 persen baris, 75,29 persen cabang, 90,36 persen fungsi.
- Audit router: 2734 case, 957 perintah menu, nol duplikat.
- Dua puluh audit gabungan: nol masalah.

### Batas
- Tidak menambah kategori di luar 14 kategori baku.
- Tidak menambah dependency baru.
- Cache status premium mengandalkan perubahan panjang array, sesuai pola tambah dan hapus yang dipakai.
## v50.0.0

Rynn v50.0.0 menambah 100 aksi baru dalam 15 keluarga baru dan memperluas keluarga lama. Semua masuk 14 kategori baku tanpa dependency baru.

### Keluarga baru

- **EDUKASI.** `musik`, `astronomi`, `kalkulus`, `ekspresi`.
- **STATISTIK.** `analisis`.
- **BOT.** `dev`, `subnet`, `http`, `mime`, `sql`, `xml`.
- **UMUM.** `fokus` dan `perjalanan`.
- **MEDIA.** `kompresi` (zlib) dan `zip` (unzipper).

### Perluasan keluarga lama

- **Gambar dan foto.** `gambar` grayscale dan flip, `foto` stiker dan kartun, `efek` emboss dan tepi, `ascii` gambar ke ASCII.
- **Catur dan sudoku.** Analisis FEN, PGN, langkah legal, dan pemecah sudoku.
- **Data.** `json` kunci, cari, ratakan. `csv` filter, sort, kolom. `markdown` tautan, gambar, tugas.
- **Graf dan distribusi.** Derajat, komponen, siklus, MST. Geometri, eksponensial, seragam.
- **Kartu.** Domino, capsa, qiuqiu.
- **Lainnya.** `zodiak` shio, `kodewarna` ANSI, `pdf` daftar dan kode, `kuisdata` resep dan soal.

### Integrasi

- `kuisdata` resep dan soal memakai `lib/data-state.js` dan modul kuis yang sama.
- Semua game memakai state berbatas dan hadiah terpusat bila memberi hadiah.
- 15 keluarga baru satu entri menu dengan aksi spasi.

### Audit

- `npm run audit:v50` ditambahkan dan masuk `npm run audit` serta CI.
- 18 tes unit baru di `test/v50.test.js`. Total **528 tes lolos**.
- `npm run check` lolos (520 berkas).
- Coverage: 92,32 persen baris, 75,04 persen cabang, 90,43 persen fungsi.
- Audit router: 2734 case, 957 perintah menu, nol duplikat.
- Sembilan belas audit gabungan: nol masalah.

### Batas
- Tidak menambah kategori di luar 14 kategori baku.
- Tidak menambah dependency baru.
- Tabel HTTP, MIME, dan teori musik hanya memuat nilai standar yang umum.
## v49.0.0

Rynn v49.0.0 adalah putaran fuzz dan integrasi lintas modul tanpa keluarga fitur baru.

### Integrasi

- `statistikku ringkas` kini menampilkan nilai properti, jumlah silsilah, wishlist, dan posisi petualangan.
- `peringkat properti` merangking pengguna memakai `nilaiAset` dari modul properti v48, bukan rumus salinan.
- `tantanganklaim` memakai hadiah yang disetel pembuat tantangan, bukan angka 5 tetap.

### Optimalisasi

- `ensiklopedia` membangun indeks pencarian sekali, lalu memakai ulang. Pencarian tidak lagi menyalin dan menormalisasi seluruh dataset setiap panggilan.

### Audit

- Fuzz test deterministik diperluas ke modul v48 murni dan ber-state: himpunan, relasi, teori graf, deteksi, sandi klasik, CSV, HTML, bagan, JSON, petualangan, properti, silsilah, wishlist, kas, dan forum.
- `npm run audit:v49` ditambahkan: integrasi tantangan, statistikku, peringkat properti, dan cache ensiklopedia.
- 7 tes unit baru di `test/v49.test.js`. Total **510 tes lolos**.
- `npm run check` lolos (500 berkas).
- Coverage: 92,22 persen baris, 75,49 persen cabang, 90,48 persen fungsi.
- Audit router: 2619 case, 942 perintah menu, nol duplikat.
- Delapan belas audit gabungan: nol masalah.

### Batas
- Tidak menambah kategori di luar 14 kategori baku.
- Tidak menambah dependency baru.
- Fuzz memakai PRNG deterministik, bukan data produksi.
## v48.0.0

Rynn v48.0.0 menambah 123 aksi baru dalam 15 keluarga baru dan memperluas 18 keluarga lama. Semua masuk 14 kategori baku tanpa dependency baru.

### Keluarga baru

- **EDUKASI.** `himpunan`, `relasi`, `teorigraf`.
- **GAME.** `petualangan` teks dengan peta dan nyawa.
- **EKONOMI.** `properti` dengan sewa per jam dan upgrade.
- **MEDIA.** `pdf` tanpa library, `gambar`, `foto`, `csv`, `html`.
- **KEAMANAN.** `sandiklasik`: caesar, vigenere, atbash, railfence, substitusi.
- **UMUM.** `silsilah` dan `wishlist`.
- **AI.** `deteksi` heuristik bahasa, emosi, spam, formalitas, dan kata.
- **PENCARIAN.** `ensiklopedia`, satu pintu pencarian seluruh dataset lokal.

### Perluasan keluarga lama

- **EDUKASI.** Fisika (potensial, induksi, termodinamika, relativitas), matematika (modul, invers modulo, phi, kongruen).
- **GAME.** Kartu blackjack, baccarat, poker, remi.
- **EKONOMI.** Warung (rekrut, iklan, produk), saham (order, rekap), kredit (denda, percepat).
- **TEKS dan DATA.** Markdown (kode, tabel, kutipan), JSON (format, minify, validasi).
- **KOMUNITAS.** Forum (lapor, moderasi, arsip), tantangan (hadiah, reset).
- **GRUP.** Kas (tutup buku, impor).
- **UMUM.** Catatan (pin, arsip).
- **AI.** Prompt (template, gabung).
- **STATISTIK.** Bagan (heat, tabel), statistikku (klub, kredit).
- **TURNAMEN.** Bagan, seed, grup.
- **BOT dan OWNER.** Bot (memori, database, modul, lingkungan), diagnosa (memori, CPU, disk, jaringan).

### Integrasi

- `ensiklopedia` membaca dataset existing lewat `lib/data-state.js`.
- Semua game dan kuis memakai helper hadiah terpusat dengan batas harian.
- State baru berbatas ukuran, TTL, dan masuk sweeper.
- 15 keluarga baru satu entri di menu dengan aksi spasi.

### Audit

- `npm run audit:v48` ditambahkan dan masuk `npm run audit` serta CI.
- 20 tes unit baru di `test/v48.test.js`. Total **503 tes lolos**.
- `npm run check` lolos (500 berkas).
- Coverage: 92,23 persen baris, 75,11 persen cabang, 90,45 persen fungsi.
- Audit router: 2618 case, 942 perintah menu, nol duplikat.
- Tujuh belas audit gabungan: nol masalah.

### Batas
- Tidak menambah kategori di luar 14 kategori baku.
- Tidak menambah dependency baru.
- Deteksi bersifat heuristik. PDF dan gambar diproses lokal.
## v47.0.0

Rynn v47.0.0 menambah 181 aksi baru dalam 16 modul keluarga v47 dan 24 keluarga lama diperluas. Semua masuk 14 kategori baku tanpa dependency baru.

### Keluarga baru

- **EDUKASI.** `pecahan`, `persamaan`, `polinom`, `ujistat`, `akuntansi`.
- **GAME.** `puzzle` (labirin, geser, urut, cari angka, silang).
- **EKONOMI.** `freelance` dan `galang`.
- **MEDIA.** `ascii` (teks, angka, bingkai).
- **KOMUNITAS.** `mentor`.
- **GRUP.** `piket`.
- **UMUM.** `kebiasaan`, `jurnal`, `lokasi`.
- **AI.** `kerangka` dan `gaya`.

### Perluasan keluarga lama

- **EDUKASI.** `geometri` bangun ruang.
- **GAME.** `dadu` poker, yahtzee, papan. `tebak` soal, MBTI, hari bersejarah, surat.
- **EKONOMI.** `pasar` kios, `saham` dividen dan analis, `kredit` tagihan dan jadwal.
- **MEDIA.** `efek` delapan filter baru, `palet` empat varian baru.
- **KEAMANAN.** `enkripsi` berkas dan URI, `totp` URI otentikator.
- **KOMUNITAS.** `forum` pin, tag, edit, hapus, statistik. `tantangan` progres dan klaim. `klub` kas, tugas, poll, peringkat.
- **GRUP.** `kas` anggota dan laporan, `absen` izin dan sakit, `tugas` sub, prioritas, deadline.
- **UMUM.** `kontak` ubah, grup, favorit. `pengingat` ulang, selesai.
- **AI.** `prompt` variabel, acak, kategori, favorit, impor.
- **STATISTIK.** `statistikku` bulan, hari, kategori, hadiah. `bagan` histogram, kurva, area.
- **PENCARIAN.** `cari` fuzzy, tag, kategori, contoh.
- **TURNAMEN.** `turnamen` ulang, batal, statistik.
- **BOT.** `bot` info, fitur, versi, waktu, zona, dependensi.

### Integrasi

- Semua kuis dan game baru memakai helper hadiah terpusat dengan batas harian.
- Peringkat dan statistik memakai `lib/kekayaan.js` yang sama.
- State baru berbatas ukuran dan memakai TTL yang sama.
- 15 keluarga baru satu entri di menu dengan aksi spasi.

### Audit

- `npm run audit:v47` ditambahkan dan masuk `npm run audit` serta CI.
- 27 tes unit baru di `test/v47.test.js`. Total **483 tes lolos**.
- `npm run check` lolos (480 berkas).
- Coverage: 92,15 persen baris, 75,87 persen cabang, 90,32 persen fungsi.
- Audit router: 2480 case, 929 perintah menu, nol duplikat.
- Enam belas audit gabungan: nol masalah.

### Batas
- Tidak menambah kategori di luar 14 kategori baku.
- Tidak menambah dependency baru.
- Kalkulator kesehatan, keuangan, zakat, dan statistik adalah estimasi, bukan nasihat profesional.
## v46.0.0

Rynn v46.0.0 adalah putaran verifikasi state ber-state dan integrasi ekonomi tanpa keluarga fitur baru.

### Integrasi

- `statistikku ekonomi` merinci uang, tabungan, nilai saham, barang pasar, sisa kredit, dan total kekayaan.
- Rincian itu memakai `lib/kekayaan.js`, rumus yang sama dengan `peringkat kekayaan`.

### Audit

- Stress test deterministik untuk 14 modul ber-state: warung, kas, kredit, voting, catatan, klub, forum, tantangan, kontak, prompt, saham, pasar, carikata, dan kuiscepat.
- Ribuan operasi acak divalidasi: tidak ada exception, `NaN`, saldo negatif, stok negatif, atau ruang state yang melebihi batas.
- Hadiah diuji 300 kali berturut-turut: poin harian tetap di bawah 50, uang di bawah 10.000, aktivitas di bawah 20.
- 10 tes unit baru di `test/v46.test.js`. Total **456 tes lolos**.
- `npm run check` lolos (457 berkas).
- Coverage: 91,97 persen baris, 76,93 persen cabang, 90,33 persen fungsi.
- Audit router: 2284 case, 925 perintah menu, nol duplikat.
- Lima belas audit gabungan: nol masalah.

### Batas
- Tidak menambah kategori di luar 14 kategori baku.
- Tidak menambah dependency baru.
- Stress test memakai PRNG deterministik, bukan data produksi.
## v45.0.0

Rynn v45.0.0 menyatukan rumus lintas modul dan memperbaiki semantik kas tanpa keluarga fitur baru.

### Integrasi

- `lib/kekayaan.js` menjadi satu rumus kekayaan: uang, tabungan, nilai saham, dan nilai barang pasar.
- `peringkat kekayaan` dan `statistikku ringkas` memakai rumus yang sama.
- `kodewarna` menjadi satu sumber konversi warna. `palet` mengimpornya, tidak menyalin.

### Perbaikan

- Kas grup: mencatat utang tidak lagi menambah saldo kas. Pelunasan menambah saldo, karena uang masuk ke kas.
- `distribusi normal 1.96` kini diterima sebagai x dengan rata-rata 0 dan simpangan baku 1.
- Fuzz test menemukan `palet harmonis` mengirim array ke fungsi yang mengharapkan tiga angka. Sudah diperbaiki.

### Audit

- `npm run audit:rumus` ditambahkan: satu sumber rumus warna dan kekayaan, semantik kas, distribusi normal, dan tidak ada duplikasi harga.
- 5 tes unit baru di `test/v45.test.js`. Total **446 tes lolos**.
- `npm run check` lolos (456 berkas).
- Coverage: 91,95 persen baris, 76,02 persen cabang, 90,35 persen fungsi.
- Audit router: 2283 case, 925 perintah menu, nol duplikat.
- Lima belas audit gabungan: nol masalah.

### Batas
- Tidak menambah kategori di luar 14 kategori baku.
- Tidak menambah dependency baru.
## v44.0.0

Rynn v44.0.0 adalah putaran audit lingkungan dan integrasi aktivitas lanjutan tanpa keluarga fitur baru.

### Integrasi

- `peringkat aktivitas` merangking pengguna dari catatan aktivitas hadiah terpusat.
- `statistikku ringkas` menampilkan sisa kredit simulasi.

### Perbaikan

- Timer sesi menfes lama dibatalkan dengan `clearTimeout` sebelum diganti. Sebelumnya timer lama masih menyala dan bisa menghapus sesi baru.
- Timer jadwal dan interval-nya kini di-unref.

### Audit

- `npm run audit:lingkungan` ditambahkan: semua interval unref, listener sinyal tunggal, store berbatas, timer menfes dibatalkan, cache berbatas, dan tidak ada watcher tanpa `RYNN_DEV`.
- 5 tes unit baru di `test/v44.test.js`. Total **441 tes lolos**.
- `npm run check` lolos (453 berkas).
- Coverage: 91,95 persen baris, 75,91 persen cabang, 90,36 persen fungsi.
- Audit router: 2282 case, 925 perintah menu, nol duplikat.
- Empat belas audit gabungan: nol masalah.

### Batas
- Tidak menambah kategori di luar 14 kategori baku.
- Tidak menambah dependency baru.
## v43.0.0

Rynn v43.0.0 adalah putaran audit anomali dan integrasi aktivitas tanpa keluarga fitur baru.

### Integrasi

- Helper hadiah mencatat `aktivitasV43` per pengguna, maksimal 20 entri.
- `statistikku ringkas` menampilkan jumlah aktivitas hadiah.
- `peringkat hadiah` merangking perolehan hadiah hari ini dari semua fitur yang memakai helper yang sama.

### Optimalisasi

- Cache keluarga perintah dibatasi 2000 entri, sehingga perintah acak dari pengguna tidak menumbuhkan memori tanpa henti.
- `checkStatus` memakai cache Set per array premium, dengan invalidasi saat panjang array berubah.
- Penulisan database berkala dilewati saat bot diam lima menit atau lebih. Pengingat dan dashboard tetap menulis sendiri.

### Audit

- `npm run audit:anomali` ditambahkan: cache berbatas, penanda aktivitas, interval unref, dan semua ruang state berbatas.
- Fuzz test deterministik menjalankan 15 modul murni dengan input acak, memastikan tidak ada exception, `NaN`, `undefined`, atau `[object Object]`.
- 6 tes unit baru di `test/v43.test.js`. Total **436 tes lolos**.
- `npm run check` lolos (451 berkas).
- Coverage: 92,04 persen baris, 75,95 persen cabang, 90,38 persen fungsi.
- Audit router: 2281 case, 925 perintah menu, nol duplikat.
- Tiga belas audit gabungan: nol masalah.

### Batas
- Tidak menambah kategori di luar 14 kategori baku.
- Tidak menambah dependency baru.
- Cache status mengandalkan perubahan panjang array, sama seperti pola tambah dan hapus yang dipakai.
## v42.0.0

Rynn v42.0.0 adalah putaran audit, optimalisasi, dan integrasi mendalam tanpa keluarga fitur baru.

### Integrasi

- `peringkat` menjadi papan peringkat terpadu: poin, uang, kuis, tebak, klub, saham, pasar, tantangan, warung.
- Peringkat saham dan pasar memakai fungsi harga dari modul v41, bukan rumus salinan.
- `statistikku` kini menampilkan klub, jenis saham, catatan, skor kuis cepat, dan skor cari kata.
- `audit:integrasi` memastikan modul saling terhubung, tidak ada siklus impor, dan game memakai helper hadiah.

### Optimalisasi

- Cache registry dibuang otomatis saat menu, metadata, atau deskripsi berubah, jadi hot reload DEV dan `metadata:gen` langsung terlihat.
- Kolom pencarian perintah dihitung sekali saat registry dibangun, bukan tiga `toLowerCase` per pencarian.
- Aset `settings.js` (thumbnail dan fake.pdf) dibaca saat pertama dipakai. `fake.pdf` yang hilang tidak lagi menghentikan startup.

### Audit
- 7 tes unit baru di `test/v42.test.js`. Total **430 tes lolos**.
- `npm run check` lolos (449 berkas).
- Coverage: 93,18 persen baris, 75,22 persen cabang, 90,53 persen fungsi.
- Audit router: 2280 case, 925 perintah menu, nol duplikat.
- Dua belas audit gabungan: nol masalah.

### Batas
- Tidak menambah kategori di luar 14 kategori baku.
- Tidak menambah dependency baru.
- Peringkat hanya membaca data yang sudah ada, tidak menulis state.
## v41.0.0

Rynn v41.0.0 menambah 148 case baru dalam 20 keluarga aksi. Semua masuk 14 kategori baku tanpa dependency baru.

### Fitur baru

- **EDUKASI.** `kodewarna`, `logika` (tabel kebenaran dengan parser), `angkabasis`, `distribusi`, `algoritma`, dan `kuiscepat`.
- **PENCARIAN.** `carikata`, pencarian kata di grid 10x10 dengan skor.
- **EKONOMI.** `saham`, `pasar`, dan `kredit` sebagai simulasi dengan harga deterministik harian.
- **MEDIA.** `palet`, serta delapan efek gambar baru pada `.efek` (invert, sepia, grayscale, posterize, normalize, fisheye, opacity, fade).
- **KEAMANAN.** `sidik` (md5 sampai hmac), `totp` (RFC 6238), dan `enkripsi` (AES-256-GCM dengan scrypt).
- **KOMUNITAS.** `forum` dan `tantangan`.
- **GRUP.** `kas` bersama.
- **UMUM.** `kontak`.
- **AI.** `prompt` pribadi dengan templat bawaan.
- **STATISTIK.** `bagan` teks: batang, garis, lingkar, banding, sparkline.
- **Keluarga lama.** Fisika (ohm, optik, lensa, momentum, usaha, gravitasi), satuan (sudut, energi, tekanan), matematika (pecahan campuran, pembulatan, rata-rata, modus dan median), kuisdata (negara, kota, lagu, bayi, mata uang).

### Integrasi

- `kuisdata` membaca dataset existing lewat `lib/data-state.js`.
- Hadiah poin dan uang memakai helper terpusat dengan batas harian.
- 20 keluarga baru satu entri di menu, aksi lewat spasi.
- State baru berbatas dan memakai TTL yang sama.

### Audit
- 25 tes unit baru di `test/v41.test.js`. Total **423 tes lolos**.
- `npm run check` lolos (445 berkas).
- Coverage: 93,18 persen baris, 75,27 persen cabang, 90,57 persen fungsi.
- Audit router: 2270 case, 924 perintah menu, nol duplikat.
- Sebelas audit gabungan: nol masalah.

### Batas
- Tidak menambah kategori di luar 14 kategori baku.
- Tidak menambah dependency baru.
- Saham, pasar, kredit, gizi, dan keuangan adalah simulasi, bukan nasihat profesional.
## v40.0.0

Rynn v40.0.0 menambah 126 perintah baru dalam 15 keluarga aksi. Semua masuk 14 kategori baku tanpa dependency baru.

### Fitur baru

- **EDUKASI.** Konversi satuan (suhu, panjang, berat, volume, luas, waktu, data, kecepatan), utilitas tanggal (pekan, hari kerja, umur, cuti, bulan), matematika (trig, log, peluang, kombinatori, statistik, korelasi, regresi), fisika, kimia, gizi, transformasi teks lanjutan, dan dua aksi sejarah dari dataset existing.
- **Kuis dataset.** Keluarga `kuisdata` menebak planet, unsur, suku, wayang, fauna, flora, kuliner, wisata, provinsi, dan bahasa dari data yang sudah ada. Jawaban benar memberi poin lewat helper hadiah terpusat.
- **EKONOMI.** Simulator keuangan (bunga majemuk, dana darurat, pensiun, zakat, KPR, tabungan) dan simulasi warung (buka, stok, beli, jual, laporan, upgrade, tutup).
- **MEDIA.** Efek gambar lokal dengan Jimp: mirror, putar, potong, blur, tajam, kontras, saturasi, vignette, border, pixelate.
- **KEAMANAN.** Alat sandi: buat, cek kekuatan, frasa, pola, token acak, dan tips.
- **KOMUNITAS.** Klub: buat, gabung, keluar, papan, acara, catatan, anggota, bubarkan.
- **GRUP.** Voting: buat, pilih, hasil, tutup, ulang, papan.
- **UMUM.** Catatan pribadi: tambah, lihat, cari, tag, hapus, ekspor.
- **STATISTIK.** Statistik pribadi: ringkas, perintah, game, waktu, banding, grafik.

### Integrasi

- `lib/v40/hadiah.js` menjadi satu pintu pemberian poin dan uang untuk semua fitur baru, dengan batas harian.
- `lib/v40/kuis-data.js` membaca dataset lewat `lib/data-state.js`, bukan menyalin data.
- 15 keluarga baru muncul satu entri di menu dan menerima aksi spasi lewat router v36.

### Perbaikan
- Router aksi kini memakai indeks O(1) dan semua aksi v40 terpetakan.
- State kuis baru berbatas 20 ruang dan kedaluwarsa 15 menit, ikut sweeper.

### Audit
- 30 tes unit baru di `test/v40.test.js`. Total **398 tes lolos**.
- `npm run check` lolos (423 berkas).
- Coverage: 93,00 persen baris, 75,44 persen cabang, 90,60 persen fungsi.
- Audit router: 2122 case, 907 perintah menu, nol duplikat.
- Sebelas audit gabungan: nol masalah.

### Batas
- Tidak menambah kategori di luar 14 kategori baku.
- Tidak menambah dependency baru.
- Simulasi kesehatan, keuangan, dan zakat adalah estimasi, bukan nasihat profesional.
## v39.0.0

Rynn v39.0.0 melanjutkan optimalisasi native dan integrasi database tanpa menambah keluarga fitur baru.

### Jalur pesan

- `aturanUji` menyatukan `filter` dan `find` menjadi satu `find` bersyarat.
- `jalankanEventNyata` tetap tidak mencatat riwayat kalau tidak ada aksi.
- `menu-aksi` memiliki `invalidate()`, dan `keluargaDari` punya `keluargaCacheInvalidate()`.

### Database serializer

- `lib/db-serializer.js` mengubah data ke bentuk JSON-safe secara async sebelum `stringify`.
- `compressMessageAsync` memuat `proto` Baileys malas lewat `lib/proto-message.js`.
- `BigInt`, `_id`, `Date`, `Buffer`, dan sirkular aman. `store` array pesan dikompresi sekali, tidak double.
- MongoDB, SQL, dan JsonDB memakai serializer yang sama.
- Tulisan atomik dan backup dipertahankan. Tulisan dilewati kalau hasil serialisasi sama dengan tulisan terakhir.

### FFmpeg opsional inti

- Bot inti tidak berhenti kalau FFmpeg tidak ada di PATH.
- Ketersediaan disimpan di `global._ffmpegAvailable`.
- Perintah media yang membutuhkan FFmpeg tetap memberi error runtime yang jelas.

### Audit

- Coverage 92,80 persen baris, 75,18 persen cabang, 90,45 persen fungsi.
- `npm run audit:v39` ditambahkan dan masuk `npm run audit` serta CI.
- Total **368 tes lolos**.
- `npm run check` lolos (402 berkas).
- Sebelas audit gabungan: nol masalah.

### Batas

- Tidak menambah kategori di luar 14 kategori baku.
- Tidak menambah dependency baru.
- `compressMessage` sinkron tetap ada untuk kompatibilitas; jalur database memakai async.
## v38.0.0

Rynn v38.0.0 melanjutkan optimalisasi modul dan state tanpa menambah keluarga fitur baru.

### Startup

- Modul sekali pakai tidak diimpor statis lagi: `awesome-phonenumber`, `scraper`, `clonebot`, `werewolf`, `converter`, `template_menu`, panel dashboard, dan `generateWAMessageContent`.
- Semua modul tersebut dimuat malas lewat satu helper cache dan dipanggil dengan `await` di titik pemakaian.
- Objek default database diangkat ke level modul, sehingga tidak dibuat ulang untuk setiap pesan.
- Pemeriksaan premium di `LoadDataBase` dihitung sekali per pesan.

### Jalur pesan

- `keluargaDari()` memakai daftar terurut dan cache, bukan `filter` plus `sort` tiap panggilan.
- `ringkasanKategori()` memakai cache teks yang sama dengan menu.
- Regex prefiks simbol, emoji, dan PIN diangkat ke konstanta modul.
- Cache kata terlarang diperbarui saat sumbernya berubah.

### State

- `stateBersih` v30 kini membersihkan keempat ruang state, bukan hanya `stateV30`.
- Sweeper mencakup ruang state v35 dan membersihkan array tanpa meninggalkan lubang.
- `.pemeliharaan` memakai daftar sweeper resmi, tidak lagi menghapus sembarang Map yang mengandung kata state.

### Audit

- `audit:native` ditambah untuk menjaga pola impor malas, konstanta regex, dan sweeper resmi.
- 6 tes unit baru di `test/v38.test.js`. Total **362 tes lolos**.
- `npm run check` lolos (398 berkas).
- Coverage: 92,97 persen baris, 75,18 persen cabang, 90,52 persen fungsi.
- Sepuluh audit gabungan: nol masalah.
- Audit router: 1988 case, 901 perintah menu, nol duplikat.

### Batas

- Tidak menambah kategori di luar 14 kategori baku.
- Tidak menambah dependency baru.
- Perilaku perintah lama tetap dipertahankan.
## v37.0.0

Rynn v37.0.0 adalah audit mendalam dan optimalisasi lanjutan untuk fitur yang sudah ada. Tidak ada keluarga fitur baru.

### Kinerja

- Waktu impor handler berkisar 0,7-1,5 detik tergantung cache sistem, turun dari baseline 1,5 detik. Heap awal turun dari 37 MB menjadi 33 MB. RSS turun dari 122 MB menjadi 100 MB.
- Registry tidak lagi membaca ulang handler 875 KB saat runtime. Pencarian perintah memakai indeks O(1).
- Router aksi dan kategori dibangun malas saat pemakaian pertama.
- Canvas native dimuat malas hanya saat perintah nulis dipakai.
- Formatter tanggal di-cache. `didyoumean` memotong perbandingan panjang sebelum Levenshtein.
- Otomasi dilewati bila tidak ada aturan atau event. Riwayat dan log hanya dipangkas saat melebihi batas.

### Stabilitas

- Timer expired memakai peta bernama, di-clear saat reconnect, dan di-unref.
- Guard shutdown ganda dihapus. Penulisan database saat mati kini satu jalur.
- Sweeper mencakup state lama, state baru, dan ruang db v31 dan v33 yang memakai `dibuatAt`.
- Interval DB, GC, reminder, dan presence di-unref. Pengingat tersimpan setelah diproses dan loop harian dibatasi.
- Peringatan API key Neosantara diubah menjadi informasi karena penyedia itu opsional.

### Menu

- Blok `.allmenu` kini dipisah dengan baris kosong. Tidak ada lagi connector yang menggabungkan dua header dalam satu baris.
- `.allmenu` dan kategori memakai cache teks yang sama.

### Audit

- `npm run audit:native` ditambahkan dan masuk `npm run audit` serta CI.
- Anggaran performa CI diperketat menjadi 6000 ms impor dan 48 MB heap.
- 7 tes unit baru di `test/v37.test.js`. Total **356 tes lolos**.
- `npm run check` lolos (397 berkas).
- Sepuluh audit gabungan: nol masalah.
- Audit router: 1988 case, 901 perintah menu, nol duplikat.

### Batas

- Tidak menambah kategori di luar 14 kategori baku.
- Tidak menambah dependency baru.
- Perilaku perintah lama tetap dipertahankan.
## v36.0.1

Rynn v36.0.1 memperbaiki peringatan registry yang muncul pada checkout segar.

### Perbaikan bug

- **Pemeriksaan metadata.** Registry kini membandingkan jumlah case, bukan ukuran berkas, agar perbedaan akhir baris tidak memicu peringatan palsu.

## v36.0.0

Rynn v36.0.0 merapikan menu dan menyatukan perintah yang sama dengan aksi berbeda. Tidak ada keluarga fitur baru.

### Menu

- Isi `.allmenu` kini diawali *INFO USER*, *INFO BOT*, dan *ABOUT*, lalu *KATEGORI MENU*.
- `.allmenu` ikut terdaftar di dalam daftar kategori, bukan item terpisah.
- Satu keluarga perintah hanya muncul sekali per kategori. Entri aksi seperti `.pengumumanbuat` tidak lagi menumpuk di menu.
- Jumlah entri menu turun dari 1650 menjadi 901.

### Aksi dengan spasi

- Perintah dasar keluarga menerima aksi sebagai argumen pertama. Contoh: `.pengumuman buat Judul` diarahkan ke aksi `buat`.
- Jika dipanggil tanpa aksi, perintah dasar menampilkan daftar aksi yang tersedia.
- Perintah lama dengan nama gabungan tetap bekerja sebagai alias.

### Audit

- `npm run audit:menu-keluarga` memastikan menu tidak mengandung entri aksi ganda, semua dasar punya case, dan router aksi spasi mencakup semua aksi.
- Audit ini masuk dalam `npm run audit` dan CI.

### Review dan verifikasi

- 6 tes unit baru di `test/v36.test.js`. Total **349 tes lolos**.
- `npm run check` lolos (394 berkas).
- Sembilan audit gabungan: nol masalah.
- Audit router: 1988 case, 901 perintah menu, nol duplikat.

### Review

Review independen menemukan tujuh masalah, semuanya diperbaiki sebelum rilis. Paling penting: router aksi kini memakai nama perintah awal untuk blacklist, akses, feature flag, PIN, dan otomasi, sehingga sintaks spasi tidak bisa melewati gerbang keamanan. Router juga mencakup 117 keluarga, termasuk `kartu`, `kota`, `percobaan`, dan `pemulihan`. Audit menu membaca sumber menu mentah agar baris tanpa case tidak luput.

### Batas

- Tidak menambah kategori di luar 14 kategori baku.
- Perintah lama tetap bekerja.
- Tidak menambah dependency baru.
## v35.0.1

Rynn v35.0.1 memperbaiki peringatan registry yang muncul setelah checkout segar.

### Perbaikan bug

- **Peringatan registry.** Pemeriksaan sinkronisasi metadata kini membandingkan ukuran `handler.js`, bukan waktu modifikasi. Checkout yang mengubah waktu modifikasi tidak lagi memicu peringatan palsu.
- **Metadata.** `lib/metadata-case.json` kini menyimpan ukuran handler pada saat generator dijalankan.
## v35.0.0

Rynn v35.0.0 melanjutkan optimalisasi dan integrasi sistem. Fokus rilis ini adalah startup yang lebih ringan, jalur pesan yang lebih cepat, dan audit yang menyatu. Tidak ada keluarga fitur baru dan perilaku perintah lama tetap dipertahankan.

### Pemuatan malas

- Modul v25 sampai v33 tidak lagi diimpor secara statis di `handler.js`. Modul dimuat hanya saat perintah keluarganya dipanggil, lalu disimpan di cache.
- Waktu impor handler turun dari 1342 ms menjadi 756 ms. Memori heap awal turun dari 49 MB menjadi 33 MB.
- Modul yang dimuat malas tidak memiliki efek samping saat import, sehingga perilaku tetap sama.

### Integrasi sistem

- `lib/v35/metrik.js` mencatat jumlah respons dan durasi dengan buffer 200 entri tanpa isi pesan.
- Ringkasan metrik kini tampil pada perintah owner `.sistemawal`.
- `lib/v35/state.js` menyediakan facade state dengan batas 20 entri dan TTL 15 menit untuk state baru. State lama belum dipindahkan agar perilakunya tidak berubah.
- `lib/v35/cache.js` menyimpan teks hasil pembangun mahal dan otomatis mengosongkan cache saat metadata berubah.

### Benchmark dan anggaran

- `npm run bench:startup`, `npm run bench:message`, dan `npm run bench:budget` tersedia.
- Anggaran CI: impor 3000 ms, heap 48 MB, per pesan 0,05 ms.
- Hasil lengkap ada di `docs/PERFORMANCE.md`.

### Audit gabungan

- `npm run audit` menjalankan delapan audit sekaligus. CI memakai satu perintah itu.
- Audit internal dan deskripsi diperbarui agar mengenali panggilan modul malas.

### Review

Review independen menemukan beberapa masalah pada pemuatan malas, terutama audit yang mem-parse sumber handler lama. Semuanya diperbaiki sebelum rilis.

### Audit keseluruhan

- 11 tes unit baru di `test/v35.test.js`. Total **343 tes lolos**.
- `npm run check` lolos (391 berkas).
- Coverage: 92,92 persen baris, 75,15 persen cabang, 90,51 persen fungsi.
- Audit router: 1943 case, 1650 perintah menu, nol duplikat.
- Delapan audit gabungan: nol masalah.

### Batas

- Tidak menambah kategori di luar 14 kategori baku.
- Perilaku perintah lama tidak berubah, kecuali ringkasan metrik pada `.sistemawal`.
- Tidak menambah dependency baru.

﻿## v34.0.0

Rynn v34.0.0 fokus pada audit mendalam, optimalisasi startup, dan kestabilan fitur yang sudah ada. Tidak ada keluarga fitur baru yang ditambahkan.

### Optimasi startup

- `lib/metadata-case.json` menjadi sumber metadata case untuk registry. Handler besar tidak lagi di-parse saat registry dibangun.
- Penonton file hot reload pada `settings.js`, `lib/template_menu.js`, dan `src/message.js` hanya aktif saat `RYNN_DEV=1`.
- `chokidar` dimuat dinamis hanya saat mode pengembangan.
- Waktu impor handler turun menjadi sekitar satu detik dengan memori awal sekitar 49 MB pada host penguji.

### Audit baru

- `scripts/gen-metadata.js` dan `npm run audit:metadata` memastikan metadata selalu sinkron dengan case handler.
- `scripts/audit-performa.js` dan `npm run audit:performa` memastikan tidak ada penonton file aktif di produksi serta tidak ada `readFileSync` pada modul fitur.
- Kedua audit ditambahkan ke CI.

### Perbaikan pada fitur existing

- Mode ringkas bisa diaktifkan dan dimatikan lewat perintah BOT yang sudah ada.
- Informasi metadata, lingkungan awal, jumlah perintah, ukuran berkas, dan memori tersedia lewat perintah OWNER dan STATISTIK yang sudah ada.
- Hot reload kini opsional lewat `RYNN_DEV=1`. Perintah lama tidak berubah perilakunya.

### Audit keseluruhan

- 4 tes unit baru di `test/v34.test.js`. Total **332 tes lolos**.
- `npm run check` lolos (381 file).
- Coverage: 92,85 persen baris, 75,18 persen cabang, 90,44 persen fungsi.
- Audit router: 1943 case, 1650 perintah menu, nol duplikat.
- Audit menu: 1650 perintah, 14 kategori, nol kategori asing.
- Audit kategori, internal, deskripsi, metadata, dan performa: nol masalah.

### Review

Review independen menemukan delapan masalah, semuanya diperbaiki sebelum rilis, termasuk audit performa yang menggagalkan CI sendiri, perintah mode global tanpa gate owner, metadata yang tidak sinkron saat runtime, dan direktori kerja pada pembacaan metadata.

### Batas

- Tidak menambah kategori di luar 14 kategori baku.
- Hot reload kini opsional lewat `RYNN_DEV=1`. Perintah lama tidak berubah perilakunya.
- Tidak menambah dependency berat.

## v33.0.0

Rynn v33.0.0 menambah fitur baru hanya di tiga bidang: game, data, dan edukasi.

### Data

- 48 perintah data untuk kosakata, konten kreatif, geografi, budaya, sejarah, dan audit. Perintah tambah pada budaya dan sejarah hanya mencari entri yang sudah ada di sumber, bukan menambah fakta baru.
- Struktur data baru menyimpan metadata sumber, kelas, dan batas entri sampai 5000 per kelas.
- Audit data memeriksa duplikat, entri kosong, dan sumber. Ekspansi mengikuti data yang sudah terverifikasi, bukan entri karangan.

### Game

- 8 perintah arcade: ular tangga, memori, dan tebak kata dengan state lokal.
- 8 perintah teka-teki dari dataset existing: peribahasa, tokoh, gunung, dan kuliner.
- Hadiah teka-teki lewat modul poin terpusat. Tidak ada taruhan nyata.

### Edukasi

- 8 perintah kuis edukasi untuk bahasa, sejarah, geografi, dan budaya.
- 8 perintah flashcard dan pelajaran mikro dari dataset yang ada.
- Sertifikat pelajaran mikro berupa teks, bukan poin.

### Arsitektur

- Sepuluh modul murni di `lib/v33/` plus `indeks.js` sebagai registi.
- Audit kategori, internal, dan deskripsi diperluas untuk perintah v33.
- Menu tetap satu pesan, diringkas per keluarga aksi, dengan petunjuk bertingkat.

### Audit

- 7 tes unit baru di `test/v33.test.js`. Total **328 tes lolos**.
- `npm run check` lolos (375 file).
- Coverage: 92,92 persen baris, 75,23 persen cabang, 90,46 persen fungsi.
- Audit router: 1935 case, 1642 perintah menu, nol duplikat.
- Audit menu: 1642 perintah, 14 kategori, nol kategori asing.
- Audit kategori, internal, dan deskripsi: nol masalah.

### Review

Review independen menemukan sembilan masalah, semuanya diperbaiki sebelum rilis, termasuk audit internal yang tidak mencakup v33, penghitungan duplikat yang terpotong, dan sertifikat mikro yang bisa diambil tanpa menyelesaikan materi.

### Batas

- Hanya game, data, dan edukasi yang dikembangkan.
- Tidak ada data cuaca, horoskop, kesehatan, tokoh karangan, atau fakta buatan.
- Tidak menambah kategori di luar 14 kategori baku.
- Tidak menambah dependency berat. Perintah lama dan alias tetap bekerja.

## v32.0.0

Rynn v32.0.0 menyatukan fitur yang sudah ada yang sebelumnya berjalan terpisah. Tidak ada keluarga fitur baru yang ditambahkan.

### Sistem terpadu

- 8 perintah progres gabungan: level, quest, prestasi, poin, hadiah, dan papan lintas fitur.
- 8 perintah skor dan liga terpadu dari game, turnamen, dan papan yang sudah ada.
- 8 perintah pembelajaran terpadu dari kursus, kartu, kuis, dan dataset lokal.

### Ekonomi, komunitas, dan media

- 8 perintah ekonomi ringkas yang menggabungkan saldo, utang, asuransi, pajak, koperasi, dan rekap.
- 8 perintah komunitas terpadu dari grup, reputasi, proyek, survei, dan apresiasi.
- 8 perintah media terpadu dari album, stiker, favorit, kartu, animasi, dan konversi.

### Sistem, asisten, dan laporan

- 8 perintah gambaran sistem, kesehatan, modul, state, antrean, otomasi, backup, dan laporan.
- 8 perintah asisten untuk ringkasan, saran, rencana, catatan, pengingat, persona, kuota, dan riwayat.
- 8 perintah laporan harian, mingguan, bulanan, ekspor, serta pencarian semua, perintah, data, dan aksi.

### Arsitektur

- Sembilan modul murni di `lib/v32/` plus `indeks.js` sebagai registi.
- Modul membaca dan menggabungkan state existing. Tulisan yang ada terbatas pada klaim progres lewat `ubahSaldo`, catatan asisten, dan simulasi transfer liga tanpa mutasi database asli.
- Audit deskripsi diperluas untuk perintah v32. Audit kategori, internal, dan router tetap berjalan di CI.
- Menu tetap satu pesan dan diringkas per keluarga aksi.

### Audit

- 6 tes unit baru di `test/v32.test.js`. Total **321 tes lolos**.
- `npm run check` lolos (363 file).
- Coverage: 92,73 persen baris, 75,00 persen cabang, 89,75 persen fungsi.
- Audit router: 1855 case, 1562 perintah menu, nol duplikat.
- Audit menu: 1562 perintah, 14 kategori, nol kategori asing.
- Audit kategori, internal, dan deskripsi: nol masalah.

### Batas

- Semua data berasal dari fitur yang sudah ada. Tidak ada entri faktual baru yang dikarang.
- Tidak menambah kategori di luar 14 kategori baku.
- Tidak menambah dependency berat. Perintah lama dan alias tetap bekerja.

## v31.0.0

Rynn v31.0.0 menambah delapan keluarga fitur baru dan merapikan tampilan `allmenu`.

### Fitur baru

- 9 perintah pengingat lokal untuk membuat, melihat, mengubah, menghapus, dan menguji pengingat.
- 10 perintah generator acak untuk angka, kata, warna, nama, sandi, token, kode, pola, dan statistik.
- 10 perintah mini game baru: tebak angka, tebak warna, tebak huruf, puzzle, dan spesifikasi sudoku, 2048, serta wordle.
- 8 perintah favorit, 8 perintah identitas dan gelar, 8 perintah asuransi dan pajak simulasi, 8 perintah lelang dan iuran, serta 8 perintah keamanan lokal.
- Total **69 perintah baru**, semuanya simulasi lokal tanpa data faktual buatan.

### Perapian menu

- `.allmenu` kembali memakai foto Rynn Bot. Indeks kategori ditempatkan setelah *ABOUT* dan sebelum kategori pertama.
- Daftar perintah diringkas per keluarga aksi. Misalnya perintah `pengumuman*` cukup tampil sebagai `.pengumuman`.
- Jika user memanggil `.pengumuman` tanpa aksi, bot menampilkan daftar aksinya: buat, isi, dan seterusnya.
- Jika user memanggil satu aksi tanpa argumen lanjutan, bot menampilkan contoh pemakaian yang spesifik.
- Sumber menu dipindah ke `lib/daftar-perintah.txt` agar registry tetap membaca semua perintah walau tampilan menu diringkas.

### Arsitektur

- Delapan modul murni di `lib/v31/` plus `indeks.js` sebagai registi.
- Audit deskripsi diperluas untuk perintah v30 dan v31. Audit internal, kategori, dan router tetap berjalan di CI.
- Semua uang dan poin lewat jalur transaksi terpusat. PIN dan pola tidak pernah dikembalikan dalam bentuk asli.

### Audit

- 6 tes unit baru di `test/v31.test.js`. Total **315 tes lolos**.
- `npm run check` lolos (352 file).
- Coverage: 93,45 persen baris, 75,03 persen cabang, 90,78 persen fungsi.
- Audit router: 1783 case, 1490 perintah menu, nol duplikat.
- Audit menu: 1490 perintah, 14 kategori, nol kategori asing.
- Audit kategori, internal, dan deskripsi: nol masalah.

### Review

Review independen menemukan sembilan masalah, semuanya diperbaiki sebelum rilis, termasuk klaim asuransi yang bisa mencetak uang, deskripsi perintah yang rusak karena pemisah pipeline, petunjuk perintah dasar yang salah tempat, dan lelang yang membakar uang penawar kalah.

### Batas

- Keluarga fitur klub, newsletter, album, dan AI asisten lanjutan tidak diimplementasikan sesuai permintaan.
- Tidak ada taruhan nyata. Semua permainan bersifat simulasi lokal.
- Tidak menambah kategori di luar 14 kategori baku.
- Tidak menambah dependency berat. Perintah lama dan alias tetap bekerja.

## v30.0.0

Rynn v30.0.0 memperdalam sistem internal dan dataset lanjutan yang sudah ada. Tidak ada keluarga fitur baru yang ditambahkan.

### Antrean, proses, cache, dan log

- 8 perintah antrean untuk menambah, melihat, menjalankan, menjeda, melanjutkan, menghapus, dan menguji antrean lokal.
- 8 perintah proses dan jalur aman untuk memeriksa proses, mendaftarkan nama, dan menormalkan jalur.
- 8 perintah cache dan log terstruktur. Cache hanya membersihkan state lokal v30, bukan cache global.

### Quest dan saldo

- 8 perintah quest harian, mingguan, klaim, papan, dan statistik. Hadiah quest memakai modul poin terpusat.
- 8 perintah saldo untuk ringkasan, detail, pindah antarfield, riwayat, rekap, dan rekonsiliasi lewat `lib/transaksi.js`.

### Data, waktu, dan state

- 8 perintah data lanjutan dari dataset v5 sampai v7, tambahan, ekspansi, dan final.
- 8 perintah waktu lokal, server, zona, dan jadwal internal lokal.
- 8 perintah state untuk daftar, ukuran, pembersihan, batas, riwayat, papan, dan audit.

### Arsitektur

- Sembilan modul murni di `lib/v30/` plus `indeks.js` sebagai registi.
- Aturan audit kategori diperluas dengan nama perintah v30 secara eksplisit. Audit internal dan deskripsi ditambahkan ke CI.
- Aksi destruktif memakai konfirmasi dua langkah. Perintah owner memakai gate owner, perintah antrean dan proses memakai gate admin.
- Registry, indeks menu, dan `docs/COMMANDS.md` tetap dihasilkan dari satu sumber.

### Review

Review independen menemukan sepuluh masalah, semuanya diperbaiki sebelum rilis, termasuk konversi limit menjadi uang, poin quest yang lewat dari jalur transaksi, ekspor data yang terlalu besar, dan dua audit CI yang tidak benar-benar menguji isi.

### Audit

- 7 tes unit baru di `test/v30.test.js`. Total **309 tes lolos**.
- `npm run check` lolos (341 file).
- Coverage: 93,38 persen baris, 75,04 persen cabang, 90,72 persen fungsi.
- Audit router: 1714 case, 1421 perintah menu, nol duplikat, nol menu tanpa case.
- Audit menu: 1421 perintah, 14 kategori, nol kategori asing.
- Audit kategori: nol perintah salah kategori.
- Audit internal: 9 modul v30 terpakai. Audit deskripsi: nol keterangan di menu.

### Batas

- Antrean hanya menandai status selesai, tidak mengeksekusi kode dari input user.
- Jadwal dan state hanya catatan lokal tanpa timer baru.
- Tidak menambah kategori di luar 14 kategori baku.
- Tidak menambah dependency berat. Perintah lama dan alias tetap bekerja.

## v29.0.0

Rynn v29.0.0 memperdalam data pengetahuan dan alat owner yang sudah ada. Tidak ada keluarga fitur baru yang ditambahkan.

### Geografi dan sejarah

- 20 perintah gunung, danau, pulau, sungai, provinsi, kota, budaya, bahasa daerah, lagu daerah, dan kuliner dari dataset lokal.
- 13 perintah negara, ibu kota, mata uang, sejarah, tokoh, hari bersejarah, dan olahraga dari data yang sudah ada.
- Tidak ada entri baru yang dikarang. Semua hasil dibatasi maksimal 10 entri per pencarian.

### Bahasa dan owner

- 15 perintah peribahasa, pantun, puisi, surat, nama bayi, sinonim, antonim, singkatan, dan terjemah lokal.
- 15 perintah backup, restore uji, relay, deploy, mode, cache, log, diagnosa, dan papan owner.
- Konten kreatif ditulis dari pola aman, bukan klaim fakta.

### Keamanan dan media

- 12 perintah akses, blacklist, whitelist, filter, aturan grup, dan statistik spam dengan gate yang sesuai.
- 12 perintah info video, unggah, konversi, gambar, stiker, wallpaper, kartu pos, dan statistik media. Tidak ada jaringan atau penulisan berkas nyata.

### Arsitektur

- Enam modul murni di `lib/v29/` plus `indeks.js` sebagai registi.
- Aturan audit kategori diperluas dengan nama perintah v29 secara eksplisit agar tidak salah mencocokkan perintah lama.
- Registry, indeks menu, dan `docs/COMMANDS.md` tetap dihasilkan dari satu sumber.

### Audit

- 7 tes unit baru di `test/v29.test.js`. Total **302 tes lolos**.
- `npm run check` lolos (328 file).
- Coverage: 93,26 persen baris, 75,15 persen cabang, 90,36 persen fungsi.
- Audit router: 1650 case, 1357 perintah menu, nol duplikat, nol menu tanpa case.
- Audit menu: 1357 perintah, 14 kategori, nol kategori asing.
- Audit kategori: nol perintah salah kategori.

### Review

Review independen menemukan sepuluh masalah, semuanya diperbaiki sebelum rilis, termasuk argumen tanggal yang dipotong, filter dan blacklist yang hanya menjadi catatan, paket stiker yang memakai state berbeda, dan perintah owner tanpa gate.

### Batas

- Blacklist dan whitelist v29 hanya catatan lokal, bukan pemblokiran aktif saat pesan masuk.
- Mata uang hanya memakai data yang ada. Konversi beda mata uang ditolak bila tidak ada nilai tukar.
- Restore uji hanya mencatat permintaan, tidak menimpa data.
- Tidak menambah kategori di luar 14 kategori baku.
- Tidak menambah dependency berat. Perintah lama dan alias tetap bekerja.

## v28.0.0

Rynn v28.0.0 memperdalam modul matematika, sains, media, game, dan prestasi yang sudah ada. Tidak ada keluarga fitur baru yang ditambahkan.

### Matematika dan sains

- 26 perintah hitung, matriks, vektor, geometri, basis, dan deret dari modul matematika yang sudah ada.
- 12 perintah sains untuk unsur, planet, fauna, flora, kuis, pencarian, dan statistik dari dataset lokal.
- Semua perhitungan membatasi input dan menolak nilai tidak aman.

### Media dan game

- 12 perintah media untuk spesifikasi audio, PTT, GIF, gambar, unggah, unduh, animasi, palet, dan uji konversi lokal.
- 15 perintah game untuk werewolf, tic tac toe, tebakan, dan MBTI dari modul interaktif yang sudah ada.

### Prestasi dan konsistensi

- 10 perintah prestasi dan level. Poin diberikan lewat `lib/v15/poin.js`, bukan tulis langsung.
- `lib/v28/konsistensi.js` menyediakan pemeriksaan pola petunjuk tanpa menambah perintah baru.
- Menu tetap satu pesan tanpa keterangan. Keterangan tersimpan di `lib/deskripsi-perintah.js`.

### Arsitektur

- Enam modul murni di `lib/v28/` plus `indeks.js` sebagai registi.
- Aturan audit kategori diperluas untuk prefiks matematika, sains, game, dan prestasi.
- Registry, indeks menu, dan `docs/COMMANDS.md` tetap dihasilkan dari satu sumber.

### Audit

- 9 tes unit baru di `test/v28.test.js`. Total **295 tes lolos**.
- `npm run check` lolos (320 file).
- Coverage: 93,06 persen baris, 75,07 persen cabang, 90,05 persen fungsi.
- Audit router: 1563 case, 1270 perintah menu, nol duplikat, nol menu tanpa case.
- Audit menu: 1270 perintah, 14 kategori, nol kategori asing.
- Audit kategori: nol perintah salah kategori.

### Review

Review independen menemukan sembilan masalah, semuanya diperbaiki sebelum rilis, termasuk prestasi dan hadiah level yang bisa mencetak poin, seluruh perintah tic tac toe yang tidak berfungsi, delapan perintah matriks dan vektor yang mengembalikan null, serta state sains dan media yang tidak pernah ditulis.

### Batas

- Spesifikasi media tidak membuat berkas nyata atau melakukan jaringan.
- Werewolf hanya mencatat alur dan suara, tidak mengeksekusi peran otomatis.
- Tidak menambah kategori di luar 14 kategori baku.
- Tidak menambah dependency berat. Perintah lama dan alias tetap bekerja.

## v27.0.0

Rynn v27.0.0 merapikan menu dan kategori, lalu memperdalam fitur yang sudah ada. Tidak ada keluarga fitur baru yang ditambahkan.

### Menu satu pesan

- `.menu` dan `.allmenu` kini mengirim tepat satu pesan. Indeks kategori disisipkan ke dalam template menu, bukan dikirim terpisah.
- `lib/template_menu.js` menerima opsi `indeks` dan memakainya pada semua template.
- `lib/menu-builder.js` menampilkan nama perintah saja. Keterangan tidak lagi menggantung di daftar menu.

### Keterangan sesuai permintaan

- Keterangan dipindah ke `lib/deskripsi-perintah.js` untuk pencarian. Petunjuk penggunaan ditulis pada masing-masing perintah v27.
- Perintah v27 menampilkan petunjuk saat dipanggil tanpa aksi, misalnya `.agendatambah` tanpa argumen.

### Perapian kategori

- `scripts/audit-kategori.js` memeriksa kategori berdasarkan aturan prefiks dan masuk ke CI.
- 41 perintah dipindah ke kategori yang sesuai, misalnya `kebun*` ke EKONOMI, `cari*` ke PENCARIAN, dan `moderasi*` ke KEAMANAN.
- Tetap 14 kategori baku, nol kategori asing, dan tidak ada kategori melebihi 200 perintah.

### Fitur lanjutan

- 12 perintah produktivitas: agenda, tugas, absen, rapat, notulen, dan keputusan.
- 10 perintah arsip dan tiket, 10 perintah kursus dan materi, 10 perintah inventaris dan paket.
- 10 perintah sosial dan siaran, 10 perintah privasi dan keamanan, 10 perintah teks dan utilitas.
- Tujuh modul murni di `lib/v27/` plus `indeks.js` sebagai registi.

### Audit

- 9 tes unit baru di `test/v27.test.js`. Total **286 tes lolos**.
- `npm run check` lolos (312 file).
- Coverage: 92,99 persen baris, 75,04 persen cabang, 90,53 persen fungsi.
- Audit router: 1488 case, 1195 perintah menu, nol duplikat, nol menu tanpa case.
- Audit menu: 1195 perintah, 14 kategori, nol kategori asing.
- Audit kategori: nol perintah salah kategori.

### Review

Review independen menemukan sepuluh masalah, semuanya diperbaiki sebelum rilis, termasuk 17 perintah tanpa argumen yang hanya menampilkan petunjuk, kursus baru yang selalu gagal, pencarian tiket lintas chat, dan tiga gerbang konfirmasi yang salah indeks.

### Batas

- Keterangan tidak ditampilkan di daftar menu. Petunjuk ditampilkan saat perintah v27 dipanggil tanpa aksi.
- Siaran dan jadwalnya berupa catatan lokal, bukan pengiriman otomatis.
- Tidak menambah kategori di luar 14 kategori baku.
- Tidak menambah dependency berat. Perintah lama dan alias tetap bekerja.

## v26.0.0

Rynn v26.0.0 memperdalam fitur yang sudah ada di luar area yang dikembangkan v25. Tidak ada keluarga fitur baru yang ditambahkan.

### AI untuk fitur existing

- 10 perintah AI untuk merangkum dompet, grup, dan karya, serta memberi saran hewan, kebun, karir, belajar, dan game.
- `.aikodeulas` hanya menghitung ciri teks. Kode dari user tidak pernah dieksekusi.

### Laporan dan pencarian

- 8 perintah laporan harian, mingguan, bulanan, pertumbuhan, perbandingan, ekspor, dan penjadwalan.
- 8 perintah pencarian lintas fitur, perintah, data, pengguna, grup, riwayat, serta penyimpanan hasil.

### Game dan moderasi

- 8 perintah game untuk tantangan harian, rekor, latihan tanpa hadiah, papan, dan transfer poin lewat transaksi.
- 8 perintah moderasi untuk aturan, peringatan, mute, log, statistik, dan uji aturan. Semua memakai gate admin.

### Media, profil, dan bot

- 8 perintah media untuk kartu, poster, stiker, galeri, animasi, metadata, dan uji konversi.
- 8 perintah profil untuk ringkasan, pencapaian, riwayat, pengaturan, mode, bahasa, cadangan, dan pemulihan.
- 8 perintah bot untuk diagnosis, metrik, beban, cache, uji modul, dan penjadwalan. Semua memakai gate owner.

### Arsitektur

- Delapan modul murni di `lib/v26/` plus `indeks.js` sebagai registi.
- Modul memanggil API existing, bukan menyalin logika. Perubahan poin dan uang tetap lewat `lib/transaksi.js`.
- Semua state baru berbatas ukuran.

### Audit

- 9 tes unit baru di `test/v26.test.js`. Total **276 tes lolos**.
- `npm run check` lolos (301 file).
- Coverage: 92,64 persen baris, 75,10 persen cabang, 90,41 persen fungsi.
- Audit router: 1416 case, 1141 perintah menu, nol duplikat, nol menu tanpa case.
- Audit menu: 1141 perintah, 14 kategori, nol kategori asing.

### Review

Review independen menemukan sepuluh masalah, semuanya diperbaiki sebelum rilis, termasuk pemulihan profil yang mengembalikan saldo tanpa transaksi, hadiah game tanpa batas, dua gerbang konfirmasi yang salah indeks, dan klasifikasi peran di registry.

### Batas

- Tidak menambah kategori di luar 14 kategori baku.
- Penjadwalan laporan, penandaan layanan, dan riwayat profil berupa catatan lokal, bukan eksekusi otomatis.
- Tidak menambah dependency berat. Perintah lama dan alias tetap bekerja.

## v25.0.0

Rynn v25.0.0 memperdalam fitur yang sudah ada. Tidak ada keluarga fitur baru yang ditambahkan.

### Dompet dan transaksi

- 17 perintah untuk dompet, anggaran, dan utang. Semua perubahan uang memakai `lib/transaksi.js` dengan jalur rollback.
- `.dompetpindah`, `.anggaranpakai`, dan `.utangbayar` menolak nominal tidak valid dan saldo kurang.

### Koperasi dan toko

- 14 perintah untuk koperasi dan toko, memakai state yang sama dengan modul v15 dan v16.
- `.koperasisimpan` dan `.koperasitarik` lewat transaksi terpusat. Toko membatasi stok dan diskon.

### Skor dan turnamen

- 15 perintah untuk skor gabungan, turnamen, dan laga. Data dibaca dari mesin turnamen dan papan yang sudah ada.
- `.skorTotal` menerima bentuk data angka, array, dan objek.

### Rantai pet, kebun, dan karir

- 15 perintah yang menghubungkan hewan, kebun, dan karir. Hewan membantu panen, hasil kebun jadi makanan, gaji masuk dompet.
- `.rantai status`, `.rantai papan`, dan `.rantai hadiah` merangkum rantai produksi.

### Pembelajaran dan data

- 14 perintah untuk jalur belajar, kartu hafalan, dan kuis. Data berasal dari dataset lokal yang sudah ada.
- `.kuisTurnamen` memakai mesin turnamen yang sama dengan pertandingan biasa.

### Grup dan komunitas

- 18 perintah untuk papan grup, proyek, survei, dan reputasi. Semua memanggil modul grup, proyek, dan reputasi yang sudah ada.

### Pengawasan dan studio konten

- 12 perintah pengawasan khusus owner, dengan konfirmasi untuk aksi pemulihan dan penghentian.
- 8 perintah studio konten yang memakai templat media yang sudah ada.

### Arsitektur

- Delapan modul murni di `lib/v25/` plus `indeks.js` sebagai registi.
- Semua state baru berbatas ukuran. Anggaran dan utang maksimal 20 entri per user, karya studio maksimal 10.

### Audit

- 11 tes unit baru di `test/v25.test.js`. Total **267 tes lolos**.
- `npm run check` lolos (291 file).
- Coverage: 92,35 persen baris, 75,50 persen cabang, 91,04 persen fungsi.
- Audit router: 1350 case, 1075 perintah menu, nol duplikat, nol menu tanpa case.
- Audit menu: 1075 perintah, 14 kategori, nol kategori asing.

### Review

Review independen menemukan sepuluh masalah, semuanya diperbaiki sebelum rilis, termasuk perintah toko dan survei tanpa gate admin, gaji yang bisa dicetak tanpa batas, poin juara yang keluar dari jalur transaksi, hadiah harian yang bisa diulang, dan diskon toko yang tidak dipakai saat pembayaran.

### Batas

- Tidak menambah kategori di luar 14 kategori baku.
- Tidak menambah dependency berat. Perintah lama dan alias tetap bekerja.

## v24.0.0

Rynn v24.0.0 menambahkan sistem otomasi internal untuk owner. Kelompok fitur lain tidak ditambahkan. Seluruh perintah baru masuk kategori OWNER.

### Penjadwalan internal

- 10 perintah untuk melihat, menjeda, melanjutkan, menjalankan, menonaktifkan, dan mengaktifkan tugas internal, serta riwayat dan daftar kegagalan.
- Tugas yang dikelola: sweeper state, cleanup temp, rotasi backup, dan sinkron database.
- Aksi destruktif memakai konfirmasi dua langkah.

### Event dan aturan

- 8 perintah event untuk memasang, melihat, melepas, mematikan, mengaktifkan, menguji, dan melihat riwayat aksi.
- 8 perintah aturan dengan operator sama, mengandung, diawali, lebih, dan kurang. Aksi berasal dari daftar tertutup, tanpa eksekusi kode bebas.
- `.aturanuji` dan `.eventuji` berjalan dalam mode kering tanpa efek samping.
- Eksekusi nyata dipasang pada pesan masuk, perintah dikenal, user baru masuk grup, dan tugas selesai. Aksi tetap berasal dari daftar tertutup.

### Workflow dan templat

- 8 perintah workflow dengan langkah berurutan, pengubahan urutan, uji kering, dan eksekusi terkontrol.
- 5 perintah templat otomasi dengan 4 templat bawaan: sambutan user baru, log perintah owner, cleanup state, dan pemeriksaan memori.

### Validasi dan orkestrasi

- 6 perintah otomasi untuk validasi, mode kering, batas, izin aksi, audit, dan penghentian seluruh otomasi.
- 6 perintah orkestrasi untuk status modul, daftar modul, info modul, uji modul, urutan inisialisasi, dan ketergantungan.
- Manifest modul dibaca dari registry perintah, bukan daftar manual. Log audit tidak memuat nilai sensitif.

### Arsitektur

- Delapan berkas modul murni di `lib/v24/`: penjadwal, event, aturan, workflow, templat, orkestrasi, eksekutor, dan indeks otomasi.
- Semua state dibatasi ukurannya. Audit dibatasi 100 entri, riwayat tugas 20, dan daftar aturan serta workflow 30.

### Audit

- 8 tes unit baru di `test/v24.test.js`. Total **254 tes lolos**.
- `npm run check` lolos (281 file).
- Coverage: 92,13 persen baris, 75,49 persen cabang, 90,64 persen fungsi.
- Audit router: 1237 case, 962 perintah menu, nol duplikat, nol menu tanpa case.
- Audit menu: 962 perintah, 14 kategori, nol kategori asing.

### Review

Review independen menemukan enam masalah, semuanya diperbaiki sebelum rilis, termasuk batas 30 aturan yang tidak ditegakkan, event yang belum dieksekusi pada peristiwa nyata, dan templat buatan yang menimpa templat bawaan.

### Batas

- Hanya otomasi yang dikembangkan. Fitur lain tidak ditambahkan.
- Tidak menambah kategori di luar 14 kategori baku.
- Tidak menambah dependency berat.

## v23.0.0

## v23.0.0

Rynn v23.0.0 memperbesar dataset dan menambahkan indeks kategori pada menu. Tidak ada kategori perintah baru di luar 14 kategori baku.

### Dataset baru

- `lib/data-v23/` berisi 20 dataset dengan metadata kelas dan sumber: fakta, kreatif, dan turunan.
- Total **856 entri baru**. Templat surat 192, singkatan 108, resep 100, peribahasa 67, kuliner 49, nama bayi 45, dan sisanya mengikuti jumlah yang bisa diverifikasi. Sinonim hanya 26 pasangan setelah pasangan identik dibuang.
- Target 1000 per dataset tidak dipaksakan. Dataset fakta seperti tokoh, sejarah, gunung, dan lagu daerah hanya berisi entri yang lazim dikenal. Tidak ada entri karangan untuk mengejar angka.
- `.dataindeks` menampilkan jumlah, kelas, sumber, dan status validasi tiap dataset.

### Perintah data

- 8 perintah pengelola dataset: `.dataindeks`, `.datasumber`, `.datavalidasi`, `.datakelas`, `.dataekspor`, `.datacontoh`, `.datacarilintas`, dan `.datarekomendasi`.
- 14 perintah turunan data: `.katakaharian`, `.tebakperibahasa`, `.kuisbudaya`, `.tebakgunung`, `.tebakdanau`, `.tebaksungai`, `.tebakdatajawab`, `.resepacak`, `.namabayicari`, `.sejarahhariini`, `.sinonimcari`, `.antonimcari`, `.singkatancari`, dan `.flashcarddata`.

### Indeks menu

- `.menu` tanpa argumen menampilkan indeks kategori lebih dulu, lalu template menu.
- `.menu list` dan `.menu indeks` menampilkan indeks saja.
- `.allmenu` menyisipkan ringkasan kategori di awal.
- `bangunIndeksMenu()` di `lib/menu-builder.js` membaca kategori langsung dari registry.

### Audit

- 4 tes unit baru di `test/v23.test.js`. Total **244 tes lolos**.
- `npm run check` lolos (272 file).
- Coverage: 91,91 persen baris, 75,82 persen cabang, 90,64 persen fungsi.
- Audit router: 1186 case, 911 perintah menu, nol duplikat, nol menu tanpa case.
- Audit menu: 911 perintah, 14 kategori, nol kategori asing.

### Batas

- Tidak menambah kategori di luar 14 kategori baku.
- Tidak mengarang tokoh, tanggal, gunung, sungai, atau budaya.
- Review independen menemukan sepuluh masalah, semuanya diperbaiki sebelum rilis, termasuk pasangan sinonim identik, dataset peribahasa yang belum terdaftar, indeks `allmenu` yang belum dipanggil, dan state tebak yang bocor.
- Tidak menambah dependency berat.

## v22.0.0

## v22.0.0

Rynn v22.0.0 mengembangkan empat pilar yang diminta: hewan peliharaan, pertanian, karier, dan pengumuman. Fitur di luar keempat pilar ini tidak dikembangkan.

### Hewan peliharaan

- 20 perintah mulai dari `.petadopsi`, perawatan, latihan, evolusi, toko, prestasi, hingga `.petlepas confirm`.
- Status mencakup kenyang, senang, energi, kesehatan, level, dan bakat.
- Turnamen hewan memakai mesin turnamen yang sama dengan turnamen biasa.

### Pertanian

- 21 perintah mulai dari `.kebunbuat`, benih, tanam, siram, pupuk, panen, jual, olahan, perluas lahan, ternak, sampai `.kebunbongkar confirm`.
- Gudang dan harga hasil tani adalah simulasi.
- Semua transaksi lewat helper transaksi terpusat.

### Karier

- 20 perintah mulai dari `.karirbidang`, tugas, kinerja, lembur, gaji, keahlian, sertifikat, promosi, pindah bidang, cuti, sampai `.karirpensiun confirm`.
- Sertifikasi memakai tingkat keahlian, bukan ujian acak.

### Pengumuman

- 12 perintah pengumuman untuk owner: buat, isi, kategori, target, terbitkan, list, baca, sunting, sematkan, tutup, arsip, dan templat.
- 4 perintah kotak masuk untuk user: `.inbox`, `.inboxbaca`, `.inboxhapus confirm`, dan `.inboxbersih confirm`.

### Arsitektur

- Empat modul murni baru di `lib/v22/`.
- Semua balasan lewat renderer terpadu, konfirmasi dua langkah, dan kategori baku v21.
- Registry, `allmenu`, dan `docs/COMMANDS.md` dihasilkan dari sumber yang sama.

### Audit

- 6 tes unit baru di `test/v22.test.js`. Total **240 tes lolos**.
- `npm run check` lolos (267 file).
- Coverage: 91,72 persen baris, 75,83 persen cabang, 90,39 persen fungsi.
- Audit router: 1164 case, 889 perintah menu, nol duplikat, nol menu tanpa case.
- Audit menu: 889 perintah, 14 kategori, nol kategori asing, nol penumpukan.

### Batas

- Tidak menambah kategori di luar 14 kategori baku.
- Tidak menambah fitur Islami, waktu, atau kesehatan.
- Hewan, tanaman, bidang kerja, dan harga adalah simulasi bot, bukan data faktual.

## v21.0.0

## v21.0.0

Rynn v21.0.0 merapikan struktur menu dan `allmenu`. Tidak ada perintah baru dan tidak ada perubahan perilaku perintah. Yang berubah hanya kategori tempat perintah ditampilkan.

### Masalah yang diperbaiki

- Sebelum rilis ini, 490 dari 812 perintah menumpuk di kategori BOT karena penambahan perintah dari v12 sampai v20 disisipkan di satu titik.
- `.menu <kategori>` tidak intuitif karena kategori lama tidak menggambarkan fungsi perintah.
- `docs/COMMANDS.md` mengikuti kategori yang sama sehingga sulit dipakai sebagai indeks.

### Taksonomi baku

 fourteen kategori: UMUM, BOT, GRUP, EKONOMI, GAME, TURNAMEN, EDUKASI, AI, MEDIA, PENCARIAN, KOMUNITAS, STATISTIK, KEAMANAN, dan OWNER.
 Setiap perintah masuk tepat satu kategori berdasarkan fungsi utamanya. Alias kategori lama tetap dikenal, misalnya `edukasi`, `liga`, `cari`, dan `owner`.

### Hasil

- Kategori terbesar turun dari 490 perintah menjadi 124 perintah.
- Distribusi akhir: EDUKASI 124, GAME 107, GRUP 78, OWNER 68, AI 67, KOMUNITAS 64, EKONOMI 60, MEDIA 59, UMUM 47, KEAMANAN 38, STATISTIK 37, BOT 28, PENCARIAN 21, TURNAMEN 20.
- `allmenu` memakai urutan kategori baku dengan pagination yang sama.
- `scripts/audit-menu.js` masuk CI dan gagal bila ada kategori di luar taksonomi atau penumpukan di atas 200 perintah.
- `docs/COMMANDS.md` dihasilkan ulang dari registry.

### Audit

- 5 tes unit baru di `test/v21.test.js`. Total **233 tes lolos**.
- `npm run check` lolos (261 file).
- `npm run audit:menu`: 812 perintah, 14 kategori, nol kategori asing, nol penumpukan.

### Batas

- Tidak menambah perintah, kategori di luar taksonomi, atau perubahan perilaku.
- Review independen menemukan lima masalah, semuanya diperbaiki sebelum rilis, termasuk `.menu pencarian` yang tidak resolve, alias `quotes` yang salah kategori, border ganda di akhir `allmenu`, serta `ping`, `pintasan`, dan `terbilang` yang salah kategori.
- Review independen menemukan sepuluh masalah, semuanya diperbaiki sebelum rilis,termasuk jumlah benih negatif, gaji yang bisa diambil berkali kali, target pengumuman yang diabaikan, dan mutasi uang yang keluar dari jalur transaksi.
- Tidak menambah dependency berat.

## v20.0.0

## v20.0.0

Rynn v20.0.0 menyatukan fitur yang sudah ada di bawah satu sumber data. Tidak ada kategori perintah baru. Mesin turnamen dari v19 kini dipakai juga oleh liga, kuis, dan wordle.

### Penyatuan

- `lib/v20/integrasi.js` menjadi jembatan antara turnamen, liga, kuis, wordle, poin, lencana, dan papan juara.
- `.liga2 skor` memakai klasemen mesin turnamen bila turnamen mesin aktif di grup.
- `.quizturnamen` memakai mode round robin pada mesin yang sama.
- `.wordleturnamen` memakai mode single pada mesin yang sama.
- `.juaraboards` menampilkan juara dari catatan terpusat lengkap dengan mode dan jumlah peserta.
- `.rekapgame` memakai satu sumber skor game yang sama dengan pencatatan kemenangan.
- `.identitas` menampilkan ringkasan aktivitas dari poin, skor belajar, koleksi, lencana, dan riwayat.
- `.turnamen2 mesin lihat` menampilkan jadwal pertandingan yang tercatat.
- Saat turnamen selesai, juara dan poin dicatat otomatis, lalu state grup dibersihkan.

### Audit

- 5 tes unit baru di `test/v20.test.js`. Total **228 tes lolos**.
- `npm run check` lolos (260 file).
- Coverage: 91,46 persen baris, 75,21 persen cabang, 90,08 persen fungsi.
- Audit router: 1087 case, 812 perintah menu, nol duplikat, nol menu tanpa case.

### Batas

- Tidak menambah kategori perintah, fitur waktu, kesehatan, atau Islami.
- Skor dan hadiah adalah simulasi bot.
- Review independen menemukan lima masalah, semuanya diperbaiki sebelum rilis, termasuk juara berupa nomor polos yang tidak cocok dengan kunci JID, turnamen kuis dan wordle yang menimpa state turnamen aktif, serta papan juara yang menampilkan entri lintas grup.
- Tidak menambah dependency berat.

## v19.0.0

## v19.0.0

Rynn v19.0.0 memperdalam turnamen dan kompetisi yang sudah ada. Tidak ada kategori perintah baru. Mesin turnamen kini dipakai oleh `.turnamen2` lewat subcommand `mesin`.

### Mesin turnamen

- `lib/turnamen-mesin.js` menjadi satu mesin untuk single elimination, double elimination, dan round robin.
- Seed benar-benar dipakai sebagai urutan awal bracket, bukan hanya disimpan.
- Double elimination memiliki upper bracket, lower bracket, dan final. Pemenang upper masuk final, kalah upper masuk lower.
- Round robin mempertemukan semua peserta dan menghitung klasemen otomatis: menang 3 poin, seri 1 poin, kalah 0 poin.
- Pemenang pertandingan berikutnya diisi otomatis dari hasil babak sebelumnya.
- Jadwal pertandingan tercatat dan bisa dilihat.
- Juara akhir, jumlah hasil, dan status turnamen ditampilkan dalam satu ringkasan.

### Perintah yang dipakai

- `.turnamen2 mesin buat <single|double|roundrobin> <nama>` dengan tag peserta.
- `.turnamen2 mesin lanjut` melihat pertandingan berikutnya.
- `.turnamen2 mesin hasil <a> <b> <pemenang>` mencatat hasil.
- `.turnamen2 mesin klasemen` menampilkan klasemen.
- `.turnamen2 mesin jadwal <a> <b> <waktu>` mencatat jadwal.
- `.turnamen2 mesin lihat` menampilkan ringkasan.

Perintah turnamen lama tetap bekerja.

### Audit

- 8 tes unit baru di `test/v19.test.js`. Total **222 tes lolos**.
- `npm run check` lolos (258 file).
- Coverage: 91,41 persen baris, 75,42 persen cabang, 89,95 persen fungsi.
- Audit router: 1087 case, 812 perintah menu, nol duplikat, nol menu tanpa case.

### Batas

- Tidak menambah kategori perintah, fitur waktu, kesehatan, atau Islami.
- Hasil dan skor adalah data simulasi bot.
- Review independen menemukan sembilan masalah, semuanya diperbaiki sebelum rilis, termasuk double elimination yang tidak bisa mencapai juara, upper dan lower bracket yang dibuang, seri yang menciptakan peserta hantu, seed yang tidak dikirim dari perintah, dan state turnamen yang bocor.
- Tidak menambah dependency berat.

## v18.0.0

## v18.0.0

Rynn v18.0.0 melanjutkan pendalaman fitur yang sudah ada. Fokusnya adalah path aman, log tanpa secret, transaksi poin, dan dokumentasi yang dihasilkan dari registry. Tidak ada kategori perintah baru.

### Perubahan

- `lib/path-aman.js` membatasi restore, sesi, dan pemeriksaan backup ke dalam workspace bot. Traversal dan jalur absolut ditolak.
- `lib/log-terstruktur.js` menulis log berbentuk JSON denganredaksi nilai kunci, token, kata sandi, dan secret. Log dipanggil pada jalur perintah yang berhasil melewati akses.
- `.aksesku` kini menampilkan status akun aman dan status terverifikasi sehingga field tersebut benar-benar dibaca.
- Transfer poin lewat jid memakai `lib/transaksi.js`, sehingga tercatat dan bisa dibatalkan.
- `scripts/gen-docs.js` menghasilkan `docs/COMMANDS.md` dari registry. Dokumen tidak lagi ditulis manual dan tersedia lewat `npm run docs:gen`.

### Audit

- 5 tes unit baru di `test/v18.test.js`. Total **212 tes lolos**.
- `npm run check` lolos (256 file).
- Coverage: 91,31 persen baris, 75,15 persen cabang, 89,72 persen fungsi.
- Audit router: 1087 case, 812 perintah menu, nol duplikat, nol menu tanpa case.

### Batas

- Tidak menambah kategori perintah, fitur waktu, kesehatan, atau Islami.
- Lazy loading modul fitur v12 sampai v17 belum diterapkan karena risiko mengubah router. Ini menjadi catatan untuk rilis berikutnya.

## v17.0.0

## v17.0.0

Rynn v17.0.0 adalah rilis pendalaman dan perapian fitur yang sudah ada. Tidak ada kategori perintah baru. Fokusnya adalah konsistensi, keamanan, dan kinerja.

### Router dan audit

- `scripts/audit-router.js` menggagalkan build bila ada case duplikat atau menu tanpa implementasi. Dua duplikat bawaan, `coba` dan `singkatan`, dipisah menjadi `cobahoki` dan `artisingkatan` agar perintah lama tetap bisa dipakai.
- `scripts/audit-state.js` melaporkan field state yang kemungkinan hanya ditulis tanpa pembaca. Keduanya masuk CI.
- Hasil audit: 1087 case unik, 812 perintah menu, nol duplikat, nol menu tanpa case.

### Transaksi terpusat

- `lib/transaksi.js` menjadi satu jalur untuk semua perubahan uang, limit, dan poin.
- Nominal `NaN`, desimal, negatif, dan di luar batas ditolak sebelum perubahan.
- `pindahSaldo` mencatat mutasi dan melakukan rollback bila langkah berikutnya gagal.
- `.transfer` dan `.transferbatch confirm` kini memakai helper ini.

### Perbaikan fitur yang sudah ada

- Bracket double elimination kini benar-benar dibuat saat mode `double` dipilih, bukan hanya tersimpan sebagai penanda.
- State `tebakUrutanState` masuk sweeper otomatis.
- Satu pemeriksaan jawaban bersama dipakai oleh tebak tokoh, riddle, dan tebak lagu.
- Mode ringkas benar-benar memendekkan balasan menjadi judul dan isi saja.
- Domain blokir kini ditolak oleh `getBuffer`, `getStream`, dan `fetchJson`, bukan hanya `fetchApi`.

### Kinerja dan pengujian

- 7 tes unit baru di `test/v17.test.js`. Total **207 tes lolos**.
- `npm run check` lolos (252 file).
- Coverage: 91,26 persen baris, 75,03 persen cabang, 89,61 persen fungsi.

### Batas

- Tidak menambah kategori perintah, fitur waktu, kesehatan, atau Islami.
- Review independen menemukan delapan masalah, semuanya diperbaiki sebelum rilis, termasuk pemulihan perilaku `.coba` dan `.singkatan`, mode ringkas yang membuang instruksi, bracket double tanpa peserta, dan rollback transferbatch yang tidak membatalkan kredit.
- Review independen menemukan lima masalah, semuanya diperbaiki sebelum rilis, termasuk transfer poin yang belum memakai transaksi, redaksi token Bearer dan secret dalam JSON, tiga baris tabel dokumen yang rusak, log yang mengabaikan opsi privasi, dan klaim path restore yang belum sesuai kode.
- Tidak menambah dependency berat.

## v16.0.0

## v16.0.0

Rynn v16.0.0 menambah 24 perintah baru yang mencakup dua belas kelompok fitur melalui subcommand, tanpa dependency baru dan tanpa mengubah design system v12.

### Fitur baru

- Paket layanan: `.paket`, dengan daftar, pilihan, status, perbandingan, dan riwayat. Semua simulasi, tanpa pembayaran nyata.
- Undangan dan referral: `.undang`, `.referral`.
- Artikel dan seri: `.artikel`, `.seri`, dengan penulisan, pencarian, dan penghapusan.
- Survei: `.survei`, dengan opsi, jawaban, hasil, dan penutupan.
- Koperasi simulasi: `.koperasi`, dengan setoran, pinjaman, dan rekap.
- Inventaris dan avatar: `.inventaris`, `.avatar`.
- Papan peringkat: `.papan`, dengan mode umum, poin, kuis, game, grup, dan kontribusi.
- Portabilitas data: `.pindah`, dengan ekspor, impor, perbandingan, dan penghapusan paket.
- Validasi data: `.datasehat`, dengan pemeriksaan, duplikat, entri kosong, ukuran, laporan, dan perbaikan.
- Mode dan fitur: `.modedebot`, `.fitur`.
- Konstitusi grup: `.konstitusi`, `.tandatangan` dengan hash SHA-256 lokal.
- Owner: `.ownerringkas`, `.aksesmatriks`, `.limitatur`, `.limitlihat`, `.statebersih`, `.memoripeta`, `.eventlog`, `.jadwalkerja`.

### Sistem

- Dua belas modul murni di `lib/v16/`. Review independen menemukan sepuluh masalah, semuanya diperbaiki sebelum rilis, termasuk survei lintas grup, `.pindah banding` yang memanggil fungsi keliru, state tanpa batas, mode dan fitur yang belum dibaca, serta normalisasi kunci inventaris.
- Semua state baru memakai batas ukuran dan masuk sweeper yang ada.
- Tanda tangan memakai hash lokal, bukan sertifikat resmi.

### Audit

- 13 tes unit baru di `test/v16.test.js`, termasuk cabang invalid. Total **200 tes lolos**.
- `npm run check` lolos (246 file). Audit menu: 1085 case, 810 perintah menu unik, semua punya implementasi.
- Coverage: 91,12 persen baris, 75,39 persen cabang, 89,21 persen fungsi.

### Batas

- Tidak menambah fitur waktu, kesehatan, atau Islami.
- Tidak menambah dependency berat.

## v15.0.0

## v15.0.0

Rynn v15.0.0 menambah 38 perintah baru pada dua belas kelompok fitur, tanpa dependency baru dan tanpa mengubah design system v12.

### Fitur baru

- Aturan dan filter: `.aturan`, `.filter`, dengan aturan yang bisa diuji dan dimatikan.
- Poin terpadu: `.poin`, `.hadiahpoin`, dengan papan, riwayat, penukaran, dan transfer poin.
- Toko dan lelang simulasi: `.toko`, `.lelang`.
- Reputasi: `.reputasi`, `.tepercaya`.
- Kursus mini: `.kursus`, `.materi`, dengan langkah berurutan dan sertifikat.
- Keputusan grup: `.keputusan`, `.notulenversi`.
- Proyek bersama: `.proyekgrup`.
- Arsip pribadi: `.arsip`, `.cadangan`.
- Utilitas teks: `.teksrapi`, `.teksbalik`, `.teksulang`, `.tekspotong`, `.teksbersih`, `.teksheksa`, `.teksdariheksa`, `.teksbanding`.
- Keamanan: `.kunci`, `.verifikasi`, `.akunaman`, `.logkeamanan`. PIN disimpan sebagai hash, bukan teks mentah.
- Media: `.stikerpaket`, `.wallpaperteks`, `.kartupos`.
- Owner: `.penggunaaktif`, `.grupaktif`, `.perintahmati`, `.cooldownlist`, `.akseslist`, `.whitelisttambah`, `.blacklistalasan`, `.rollback`.

### Sistem

- Dua belas modul murni di `lib/v15/`. Review independen menemukan sepuluh masalah, semuanya diperbaiki sebelum rilis, termasuk PIN yang belum ditegakkan, hash tanpa salt, aturan dan filter yang belum tersambung, serta kunci toko dan proyek yang bentrok antargrup.
- Harga toko dan lelang adalah angka simulasi dari pengguna, bukan data pasar.
- Semua aksi destruktif memakai konfirmasi dua langkah.

### Audit

- 12 tes unit baru di `test/v15.test.js`, termasuk cabang invalid. Total **187 tes lolos**.
- `npm run check` lolos (233 file). Audit menu: 1061 case, 786 perintah menu unik, semua punya implementasi.
- Coverage: 90,78 persen baris, 75,52 persen cabang, 88,53 persen fungsi.

### Batas

- Tidak menambah fitur waktu, kesehatan, atau Islami.
- Tidak menambah dependency berat.

## v14.0.0

## v14.0.0

Rynn v14.0.0 menambah 65 perintah baru pada sebelas kelompok fitur, tanpa dependency baru dan tanpa mengubah design system v12.

### Fitur baru

- Privasi: `.privasi`, `.auditaku`, dengan ekspor dan penghapusan data pribadi berkonfirmasi.
- Tiket dukungan: `.tiket`, `.faq`, `.faqcari`, `.faqtambah`.
- Aset dan konten: `.aset`, `.konten`, dengan penyimpanan, tag, dan pencarian.
- Siaran: `.siaran` untuk menjadwalkan, mengirim, membatalkan, dan melihat riwayat siaran grup.
- Analitik: `.laporanbulanan`, `.laporantren`, `.laporanbanding`, `.statistikanggota`, `.statistikjam`, `.statistikrespons`, `.trenperintah`, `.ringkasanbot`.
- Sosial: `.apresiasi`, `.apresiasipapan`, `.salam`, `.tanyakomunitas`, `.ceritalanjut`, `.ceritabaca`, `.ceritareset`, `.rekomendasiperintah`.
- Kreatif: `.namamerek`, `.namagrup`, `.caption`, `.hashtag`, `.tagline`, `.judulalternatif`, `.dialogpendek`, `.suratpendek`.
- Edukasi: `.glosarium`, `.peribahasaarti`, `.latihanhitung`, `.teorisingkat`, `.petarumus`, `.soalkategori`, `.hafalancek`, `.rangkumpelajaran`.
- Ekonomi simulasi: `.portofolio`, `.dividen`, `.obligasi`, `.emassimulasi`, `.sahamsimulasi`, `.kurssimulasi`, `.inflasisimulasi`, `.warisansimulasi`.
- Game: `.wordleturnamen`, `.rankinggame`, `.gametim`, `.tebakurutan`, `.kartutaruhan`, `.papanskorharian`.
- Owner: `.bootinfo`, `.stateinfo`, `.cachebersih`, `.backupinkremental`, `.dbekspor`, `.dbimpor`, `.loglevel`, `.debugmode`, `.ketersediaan`.

### Sistem

- Sebelas modul murni di `lib/v14/` memisahkan logika dari router.
- Seluruh nilai ekonomi, saham, emas, dan kurs diberi label simulasi atau contoh. Tidak ada data pasar yang dikarang sebagai fakta.
- Semua balasan baru memakai renderer terpadu v12.

### Audit

- 12 tes unit baru di `test/v14.test.js`, termasuk cabang invalid. Total **175 tes lolos**.
- `npm run check` lolos (220 file). Audit menu: 1023 case, 748 perintah menu unik, semua punya implementasi.
- Coverage: 90,42 persen baris, 75,62 persen cabang, 87,88 persen fungsi.

### Batas

- Tidak menambah fitur waktu, kesehatan, atau Islami.
- Tidak menambah dependency berat.
- Semua aksi destruktif tetap memakai konfirmasi.

## v13.0.0

## v13.0.0

Rynn v13.0.0 menambah 88 perintah baru pada sembilan kelompok fitur, tanpa dependency baru dan tanpa mengubah desain v12.

### Fitur baru

- Akun dan identitas: `.profilkartu`, `.bio`, `.xp`, `.xptop`, `.badge`, `.badgeberi`, `.badgehapus`, `.identitas`.
- Ekonomi simulasi: `.rekening`, `.arisan`, `.kreditskor`, `.asuransiklaim`, `.pajaksimulasi`, `.grafikpengeluaran`, `.pendapatanharian`, `.donasikampanye`.
- Komunitas: `.guild`, `.temanrekomendasi`, `.perkenalan`, `.sapagrup`, `.icekartu`, `.komunitasstatistik`.
- Game: `.sudoku`, `.game2048`, `.kartuingatan`, `.tebaktokoh`, `.tebaklagu`, `.riddleai`, `.gameharian`, `.gamepass`, `.quizturnamen`, `.rekapgame`.
- Edukasi: `.kosakataharian`, `.kosakatacari`, `.ejaan`, `.tatabahasa`, `.terjemahbalik`, `.pantunbuat`, `.puisibuat`, `.resepcari`, `.sejarahharian`, `.rumustantangan`.
- Produktivitas: `.target`, `.proyek`, `.catatcari`, `.cattag`, `.agendaekspor`, `.absenbulanan`.
- Grup: `.admindaftar`, `.admintambah`, `.peraturankategori`, `.peraturansemua`, `.linkaman`, `.spamdeteksi`, `.grupkartu`, `.grupaktivitas`, `.lapordetail`.
- Media: `.stikerteks`, `.stikerkartu`, `.stickergambar`, `.fotoprofil`, `.kartuundangan`, `.posterucapan`, `.diagramlingkaran`, `.tabeldua`.
- AI: `.aimemori`, `.ailupa`, `.aipersona`, `.aidebat`, `.airangkum`, `.aireviewkode`, `.airencana`, `.aibatas`. Memori AI bersifat opt-in dan bisa dihapus user.
- Owner: `.relaystatus`, `.deploystatus`, `.backupverifikasi`, `.restorediff`, `.sesilist`, `.databasemigrasi`, `.databaseinfopenuh`, `.logekspor`, `.ratelimit`, `.domainblokir`, `.maintenancealasan`, `.auditekspor`.

### Sistem

- Modul murni di `lib/v13/` memisahkan logika dari router agar mudah diuji.
- State baru memakai batas ukuran dan tidak menyimpan nilai rahasia.
- Semua balasan baru lewat renderer terpadu dari v12.

### Audit

- 11 tes unit baru di `test/v13.test.js`, termasuk cabang invalid. Total **162 tes lolos**.
- `npm run check` lolos (208 file). Audit menu: 958 case, 683 perintah menu unik, semua punya implementasi.
- Coverage: 89,96 persen baris, 76,45 persen cabang, 86,69 persen fungsi.
- Import handler.js berhasil dengan semua named export tersedia.

### Batas

- Rekening, arisan, kredit, asuransi, dan pajak adalah simulasi bot, bukan produk nyata.
- Tidak menambah fitur waktu, kesehatan, atau Islami.
- Tidak menambah dependency berat.

## v12.0.0

Rynn v12.0.0 adalah update besar besaran yang menambah 68 perintah baru dan memperkenalkan Rynn Design System pada tiga permukaan: percakapan WhatsApp, CLI, dan panel lokal.

### Desain dan UX

- `lib/design-token.js` memusatkan warna dari `assets/rynn-icon.svg`, ukuran, radius, dan batas pesan.
- `lib/respons.js` menjadi renderer balasan tunggal: header, isi, catatan, aksi, dan footer. Daftar memakai 8 entri per halaman dengan penanda halaman.
- `lib/animasi.js` mengatur typing 200-400 ms, progress bar teks tiga tahap, dan stiker animasi. Semua bisa dimatikan lewat `.modehemat on`.
- Panel lokal di `src/dashboard/` memakai HTML, CSS, dan JavaScript murni serta modul `http` bawaan Node. Dibuka lewat `.dashboardbuka`, ditutup lewat `.dashboardtutup`, dan dilindungi token per sesi.
- Alur dibuat jelas untuk first run, harian, maintenance, update, error, dan turnamen.

### Perintah baru

- Bantuan adaptif: `.bantuanku`, `.bantuangrup`, `.carifitur`, `.coba`, `.singkatan`, `.aksesku`, `.riwayatperintah`.
- Kompetisi: `.turnamen2` (buat, daftar, tambah, seed, hasil, juara, arsip, ingat), `.liga2`, `.juaraboards`.
- Kelompok dan tim: `.bagiacak`, `.bagiseimbang`, `.baginama`, `.teamseimbang`, `.teamrotasi`, `.teamlist`, `.teamhapus`, `.kelompokrekap`.
- Ekonomi simulasi: `.investasihari`, `.tabunggrafik`, `.utangjadwal`, `.dompetriwayat`, `.pasarsimulasi`, `.sisaanggaran`, `.topdompet`.
- Belajar: `.flashcardharian`, `.kuisadaptif`, `.kuisskor`, `.materipeta`, `.catattopik`, `.rangkumcatatan`, `.hafalanstreak`.
- Produktivitas dan moderasi: `.agendaminggu`, `.absengrafik`, `.pollhasil`, `.rapatringkas`, `.notulencari`, `.tugastambah`, `.tugasselesai`, `.tugaslist`, `.peraturanversi`, `.peringatan`, `.peringatanlist`, `.moderasiskor`, `.laporstatus`, `.adminlog`.
- Media: `.kartuwarna`, `.posterteks`, `.kartuucapan`, `.komikpendek`, `.galeri`, `.stikeranimasi`.
- AI: `.aigaya`, `.aitopik`, `.aicontoh`, `.aibatalkan`, `.aikuota`, `.aibandingkan`.
- Owner: `.health`, `.metrik`, `.logringkas`, `.auditcari`, `.diagnosapenuh`, `.modehemat`, `.cacheinfo`, `.memori`.
- Panel: `.dashboardbuka`, `.dashboardtutup`.

### Kualitas

- 12 tes unit baru di `test/v12.test.js`, termasuk uji endpoint panel lokal. Total **150 tes lolos**.
- `npm run check` lolos (196 file). Audit menu: 870 case, 595 perintah menu unik, semua punya implementasi.
- Coverage: 89,31 persen baris, 78,10 persen cabang, 84,44 persen fungsi.
- Semua balasan baru memakai renderer terpadu dan Bahasa Indonesia. Tidak ada emoji pada dokumen dan release notes.

### Batas

- Panel lokal berjalan di `127.0.0.1` dan tidak terekspos ke jaringan.
- Nilai ekonomi adalah simulasi bot, bukan produk keuangan nyata.
- Harga pada `.pasarsimulasi` adalah contoh, bukan data pasar.

## v11.2.0

Rynn v11.2.0 adalah rilis audit dan optimalisasi mendalam. Fokusnya adalah membuat fitur yang sudah ada berjalan lebih native, ringan, dan lancar tanpa menambah kategori perintah baru.

### Perbaikan anomali

- Case duplikat `.backup` dan `.menu` disatukan. `.backup jadwal <HH:MM>` dan `.menu <kategori>` kini benar-benar berfungsi.
- Turnamen `.turnamen menang` kini menerima nama dengan tanda @, sesuai format pendaftaran.
- `.transferbatch confirm <token>` akhirnya memproses konfirmasi. Token disimpan per pengirim dan kedaluwarsa dalam lima menit.
- Konflik state `quizState` antara `.quiz` dan `.quizberuntun` dihilangkan. `.quizberuntun`, `.tebak`, dan `.wordle` memakai Map yang dibersihkan otomatis.
- Role `admin` dan `owner` pada `.akses` kini dapat diberikan dan ditegakkan. Alias perintah tidak lagi bisa melewati kontrol akses.
- Efek perintah seperti hit, riwayat, dan quest kini dijalankan setelah penolakan akses, sehingga percobaan gagal tidak mencentang misi.
- Quest harian memakai tanggal lokal, bukan UTC, sehingga berganti tepat tengah malam waktu setempat.
- Samgong seri mengembalikan taruhan seperti yang dijanjikan. Transfer dengan @tag diterima. Luas persegi panjang dua kata diterima. Bagian imajiner akar kuadrat bernilai positif.

### Kinerja dan keringanan

- Antrean per pengirim di `lib/antrian.js` mencegah dua perintah bersamaan menimpa saldo, limit, dan state game.
- Impor berat `jimp`, `undici`, `unzipper`, `fluent-ffmpeg`, `ytdl-core`, dan `yt-search` ditunda sampai dipakai. Muat `lib/function.js` turun dari sekitar 1131 ms menjadi sekitar 677 ms.
- Levenshtein memakai dua baris berulang, bukan matriks penuh. Cache kategori rumus menghilangkan enam kali scan per panggilan statistik.
- Regex URL dan daftar pola di-hoist. Encode JPEG profil tidak dilakukan dua kali. ffmpeg untuk `.bratvideo` kini asinkron dan tidak memblokir pesan lain.
- Set case dan daftar huruf kecil dibentuk sekali. Versi WA Web di-cache antar reconnect. Impor yang tidak dipakai dibersihkan.
- `fs.watchFile` pada `settings.js` memakai `persistent: false`, sehingga proses utilitas bisa keluar bersih.
- Muat data pertama turun dari sekitar 274 ms menjadi sekitar 180 ms berdasarkan `npm run bench`.

### Audit

- 8 tes regresi baru di `test/audit-fixes.test.js`. Total **138 tes lolos**. `npm run check` lolos (180 file).
- Coverage: 88,72 persen baris, 81,15 persen cabang, 82,13 persen fungsi.
- Hook pre-commit lokal menjalankan `npm run check` dan `npm test` sebelum commit.

## v11.1.0

Rynn v11.1.0 menuntaskan utang teknis yang tertunda dari rancangan v11: lazy loading penuh, registry v2, modul handler per kategori, benchmark startup, dan ambang coverage di CI.

### Arsitektur

- `lib/data-state.js` memuat 22 modul data lewat 65 binding live saat pesan pertama. Seluruh 262 pemakaian data di `handler.js` tetap tidak diubah. Startup menghemat sekitar 233 ms berdasarkan `npm run bench`.
- `lib/command-registry.js` kini registry v2. Metadata mencakup nama, alias, kategori, deskripsi, contoh, biaya limit, role, dan flag hidden. `infoCommand` mengutamakan nama persis sebelum alias.
- Modul kategori baru di `lib/handler/`: `state-sweeper.js`, `progres.js`, `teks-lanjut.js`, dan `waktu.js`. Tujuh case di `handler.js` kini mendelegasikan ke modul tersebut, sementara router switch tetap dipertahankan.

### Kualitas

- `npm run bench` membandingkan muat eager dan muat malas dalam proses terpisah.
- `npm run test:coverage` memakai ambang minimal 80 persen baris, 75 persen cabang, dan 75 persen fungsi.
- 8 tes unit baru untuk data state, registry v2, dan modul handler. Total **130 tes lolos**.
- `npm run check` lolos (176 file). Audit menu: 804 case, 529 perintah menu unik, semua punya implementasi.

## v11.0.0

Rynn v11.0.0 menambah 59 perintah baru, penjaga proses, dan penyempurnaan stabilitas. Ini rilis besar besaran kelanjutan v10.0.0.

### Fitur baru

- Grup lanjutan: `.presensi`, `.kuorum`, `.rapat`, `.notulen`, `.laporgrup`, `.moderasi`.
- Koleksi dan progres: `.koleksi`, `.gacha`, `.achievement`, `.level`, `.levelboard`.
- Ekonomi simulasi: `.investasi`, `.deposito`, `.asuransi`, `.keuangannilai`, `.transferterjadwal`. Semua diberi catatan simulasi, bukan produk nyata atau nasihat keuangan.
- Sosial dan otomasi: `.sapaanpribadi`, `.pujian`, `.semangat`, `.ceritapendek`, `.mood`, `.moodrekap`, `.teman`, `.autoreply`, `.autotag`, `.autosalam`. Auto reply dihubungkan ke alur pesan grup.
- Game baru: `.wordle`, `.wordlejawab`, `.scramble`, `.bingo`, `.lotre`, `.tebakwarna`, `.gameskor`.
- Utilitas dan AI: `.markdown`, `.tabel2`, `.diagram`, `.hitungpanjang`, `.indeksdata`, `.contohdata`, `.bantuansaya`, `.code`, `.dialog`, `.brainstorm`, `.kritik`, `.translateid`, `.airiwayat`.
- Owner dan statistik: `.restartnow`, `.updatenow`, `.logunduh`, `.pengguna`, `.daftargroup`, `.databaseinfo`, `.maintenancewhy`, `.laporharian`, `.lapormingguan`, `.statistikgrup`, `.statistikpengguna`, `.statistikperintah`, `.statistikkinerja`.

### Stabilitas

- `lib/process-guard.js` menangkap `unhandledRejection` dan `uncaughtException`, lalu menulis database saat SIGINT atau SIGTERM.
- `index.js` memasang guard setelah koneksi sock siap.
- Perbaikan hak akses `.rapat` dan `.notulen`, perbaikan pemeriksaan jawaban `.tebakwarna`, dan inisialisasi `db.users` pada `.transferterjadwal`.

### Audit

- 1 tes unit guard proses baru; total **120 tes lolos**. `npm run check` lolos (169 file).
- Audit menu: 804 case, 529 perintah menu unik, semua punya implementasi.
- CI hijau sebelum tag `v11.0.0`.

## v10.0.0

Rynn v10.0.0 menambah 22 perintah baru. Fase alpha 2 dan 3 dari rancangan awal tidak dieksekusi, sehingga perintah manajemen waktu dan kesehatan tidak dimasukkan.

### Perintah baru

- Keuangan: `.anggaran`, `.pengeluaran`, `.pemasukan`, `.laporanuang`.
- Belajar: `.flashcard`, `.flashcardjawab`, `.kuisharian`, `.kuisjawab`, `.skorbelajar`, `.modul`.
- Grup: `.absen`, `.acara`, `.acararsvp`.
- Liga: `.liga`, `.klasemen`.
- Utilitas: `.bendera`, `.umurdetail`, `.grafik`, `.pilihberat`, `.acakurutan`.
- Owner: `.aksesgrup`, `.pemeliharaan`.

### Optimalisasi

- `lib/data-facade.js` menyediakan `muat(nama)` untuk pemuatan modul data malas. Impor statis lama masih tetap ada, sehingga ini baru fondasi, bukan penghapusan import lama.
- Cache dan pembersih cache dipakai oleh `.cari` dan `.pemeliharaan`.

### Audit

- 1 tes unit facade data baru; total **119 tes lolos**. `npm run check` lolos (167 file).
- Audit menu: 744 case, 470 perintah menu unik, semua punya implementasi.
- CI hijau sebelum tag `v10.0.0`.

## v9.1.0

Rynn v9.1.0 menuntaskan sisa rancangan v9: lazy loader, fuzz dan property test, serta 20 perintah lanjutan.

### Perintah baru

- Owner: `.diam`, `.ownerlist`, `.sesihapus`, `.akseswarisan`, `.bungapinjam`, `.hadiahevent`.
- Ekonomi: `.tabungtarget`, `.topbulanan`, `.transferbatch` dengan konfirmasi, `.uanglog`.
- Game: `.quizberuntun`, `.quizjawab`, `.tebakjawab`, `.rankmingguan`.
- Statistik: `.statistiklanjut`, `.matriks3`, `.turunan`, `.integral`, `.koordinat`, `.datasetpenuh`.

### Optimalisasi

- `lib/data-loader.js` menyediakan `muatData(nama)` untuk pemuatan modul data malas.
- `lib/cache.js` dipakai `.cari` dengan TTL 60 detik.
- Fuzz dan property test: `fpb x kpk = a x b', pembagian selalu habis, dan bracket selalu cukup.

### Audit

- 5 tes fuzz dan property baru; total **118 tes lolos**. `npm run check` lolos (165 file).
- Audit menu: 722 case, 448 perintah menu unik, semua punya implementasi.
- CI hijau sebelum tag `v9.1.0`.

## v9.0.0

Rynn v9.0.0 menambah pembagian kelompok dan tim game, sistem turnamen lengkap sampai juara, perintah AI teks, kalender, jadwal, cache pencarian, dan coverage di CI.

### Pembagian dan turnamen

- `lib/pembagian.js`: `.bagi` menghitung jumlah per kelompok, sisa, dan distribusi nyata. Contoh 38 anggota dibagi 5 kelompok menghasilkan 8,8,8,7,7.
- `.team` mendukung ukuran game dikenal: Mobile Legend dan Valorant 5, PUBG dan Free Fire 4, Dota dan COD 5. Perintah lama `.team <n>` dengan tag tetap bekerja.
- `lib/turnamen.js`: bracket single elimination dengan bye otomatis. `.turnamen buat`, `daftar`, `peserta`, `mulai`, `bracket`, `menang <babak> <nomor> <nama>`, `juara`, dan `reset`.
- Pemenang babak berikutnya diisi otomatis dari hasil babak sebelumnya sampai juara keluar.

### AI teks dan produktivitas

- `.ringkas`, `.ide`, `.paragraf`, `.judulkan`, dan `.tanya` memakai endpoint AI yang sudah dipakai bot, bukan endpoint baru.
- `.terjemah`, `.teks`, `.kalender`, `.jadwal`, dan `.notifikasi` ditambahkan.

### Optimalisasi

- `lib/cache.js` dipakai pada `.cari` dengan TTL 60 detik.
- `npm run test:coverage` masuk ke workflow CI.
- Benchmark tersedia lewat `npm run bench`.

### Audit

- 5 tes unit baru untuk pembagian, bracket, dan cache. Total **113 tes lolos**.
- `npm run check` lolos (163 file). Audit menu: 702 case, 428 perintah menu unik, semua punya implementasi.

### Batas

- Lazy loading dataset belum diterapkan karena seluruh dataset masih diimpor statis. Ini menjadi catatan untuk rilis lanjutan.
- Data faktual tidak dipaksa dengan entri karangan.

## v8.0.0

Rynn v8.0.0 menambah 25 perintah baru untuk navigasi, catatan, owner, ekonomi, game, dan data, serta menyelesaikan sisa rancangan v7 berupa generator menu penuh, benchmark, dan coverage.

### Perintah baru

- Navigasi: `.jelajah`, `.cmdbaru`, `.peta`, `.aliasglobal`, `.statcmd`.
- Catatan: `.catat`, `.agenda`, `.ceklis`, `.template`.
- Owner: `.audit`, `.backup jadwal`, `.aksesdefault`, `.blacklist`, `.whitelistcmd`, `.system`.
- Ekonomi: `.bank`, `.tabung`, `.tarik`, `.pinjam`, `.lunas`, `.top`, `.dompetgrafik`.
- Game: `.turnamen`, `.tebak riddle`.
- Data: `.data cari`, `.data rekomendasi`.

### Pengamanan

- Blacklist global per perintah kini ditegakkan di handler untuk user non-owner.
- Pesan maintenance bisa dikustomisasi owner lewat `.maintenance pesan <teks>`.
- Log audit mencatat akses default, blacklist, whitelist, jadwal backup, dan maintenance.

### Audit

- `npm run check` lolos (159 file), **108 tes lolos**.
- Audit menu: 692 case, 393 perintah menu unik, semua punya implementasi.
- CI hijau sebelum tag `v8.0.0`.

### Batas target data

- Target angka untuk wisata, resep, kuliner, hewan, tumbuhan, sejarah, tokoh, dan sejenisnya tidak dipaksa dengan entri karangan. Data tetap dibatasi pada yang dapat diverifikasi.

## v7.1.0

Rynn v7.1.0 menyelesaikan sisa rancangan v7: perintah owner dengan konfirmasi, log audit, mode perbaikan, generator menu penuh, benchmark, dan coverage test.

### Owner dan keamanan

- `.broadcast` hanya owner. Perintah tanpa argumen menampilkan peringatan dan token konfirmasi. Eksekusi maksimal 10 grup dengan jeda 10 detik per pesan, berjalan di latar belakang agar handler tidak memblokir.
- `.logaudit` hanya owner. Log tersimpan di database lokal yang tidak di-commit, berisi waktu, pengirim, dan aksi tanpa nilai rahasia. Aksi owner lain juga dicatat otomatis.
- `.restore <berkas> confirm` memakai konfirmasi dua langkah, hanya menerima nama berkas aman di `./database`, lalu menyalin ke database aktif.
- `.maintenance on|off` hanya owner. Saat aktif, semua perintah non-owner mendapat pesan "Bot sedang dalam perbaikan".

### Menu dan alat

- 15 blok submenu digantikan seluruhnya oleh `lib/menu-builder.js`. Registry tetap membaca entri dari `.allmenu`.
- `scripts/bench.js` dan perintah `npm run bench` mengukur waktu muat data dan jumlah entri.
- `npm run test:coverage` menjalankan tes dengan coverage bawaan Node.

### Audit

- 2 tes unit audit baru; total **108 tes lolos**. `npm run check` lolos (160 file).
- Audit menu: 668 case, 393 perintah menu unik, semua punya implementasi. CI hijau sebelum tag `v7.1.0`.

## v7.0.0

Rynn v7.0.0 menutup sisa target data dan menambah 19 perintah baru untuk navigasi, produktivitas, ekonomi, game, dan eksplorasi data.

### Data target akhir

- `lib/data-v7.js`: 900 puisi, 8.228 kata Hangman, 10 negara, dan 20 planet tambahan.
- Dataset inti: PUISI 2.630, Hangman 8.850, NEGARA 195, PLANET 70, FAKTA 9.051, PANTUN 16.873, SOAL 5.312.
- Rumus tetap 11.013 dalam 35 kategori.

### Perintah baru

- Navigasi: `.explore`, `.randomcmd`, `.riwayat`, `.shortcut`, `.pintasan`.
- Produktivitas: `.todo`, `.catatancari`, `.peraturan`, `.icebreak`, `.tabel`.
- Ekonomi: `.dompet`, `.topuang`, `.toplimit`, `.hadiah`.
- Game: `.questmingguan`, `.dailykalender`, `.papanperingkat`, `.trivia`.
- Data: `.dataset`, `.rekomendasi`, `.statistikdata penuh`.
- Riwayat perintah dicatat otomatis per user, maksimal 20 entri.

### Audit

- `npm run check` lolos (156 file), **106 tes lolos**.
- Audit menu terhadap `case`: 665 case, 404 perintah menu unik, semua punya implementasi.
- CI hijau sebelum tag `v7.0.0`.

## v6.3.0

Rynn v6.3.0 melanjutkan pengejaran target data: soal menembus 5.000 dan fakta menembus 9.000.

### Data

- `lib/data-v63.js`: 8.400 fakta hitung, 900 puisi, 1.907 kata Hangman, dan 3.600 soal matematika.
- `lib/data-v63b.js`: 400 puisi tambahan, 1.200 soal tambahan, 8 negara tambahan, dan 10 planet tambahan.
- Dataset inti: FAKTA 9.051, PUISI 1.730, PANTUN 16.873, Hangman 2.517, SOAL 5.312, NEGARA 190, PLANET 51.

### Rumus

- Tetap 11.013 rumus dalam 35 kategori, sudah melewati target 10.000.

### Audit

- `npm run check` lolos (155 file), **106 tes lolos**, tes integritas tetap hijau.
- CI hijau sebelum tag `v6.3.0`.

### Target yang masih tersisa

- Puisi 1.730 dari 2.000, Hangman 2.517 dari 5.000, negara 190 dari 195, planet 51 dari 100.

## v6.2.0

Rynn v6.2.0 menaikkan target data dan rumus secara besar-besaran dan menambah perintah data edukasi baru.

### Data masif

- `lib/data-v62.js`: 4.800 fakta hitung, 400 pantun, 400 puisi, 656 kata Hangman, dan 2.000 soal matematika.
- Dataset inti: FAKTA 5.595, PANTUN 16.873, PUISI 791, Hangman 1.252, SOAL 2.512.
- `lib/data-edukasi.js`: 56 mata uang, 16 negara tambahan, 46 suku tambahan, 22 bahasa tambahan, 10 planet tambahan, serta data danau, gunung, pulau, sungai, dan budaya.
- Dataset terkait: NEGARA 187, PLANET 31, SUKU 83, BAHASA 24.

### Rumus

- `lib/rumus/tambahan5.js` menambah 7.000 rumus dari 35 keluarga rumus standar.
- Total rumus sekarang **11.013** dalam 35 kategori, melewati target revisi 10.000.

### Perintah baru

- `.matauang`, `.budaya`, `.tarian`, `.rumahadat`, `.alatmusik`, `.batik`.
- Semua memakai renderer daftar seragam: entri acak di atas, daftar bernomor per halaman, dan petunjuk cari atau detail.

### Audit

- `npm run check` lolos (153 file), **106 tes lolos**.
- Tes integritas diperbarui mengikuti jumlah dataset baru. CI hijau sebelum tag `v6.2.0`.

## v6.1.0

Rynn v6.1.0 mengejar target data dan rumus: rumus menembus 4.000 entri, fakta menembus 2.000, dan pantun jauh melebihi target.

### Data

- Batch masif `lib/data-v6b.js`: 1.744 fakta hitung, 16.000 pantun hasil rakitan bait aman, 144 puisi, 100 kata Hangman, dan 800 soal matematika.
- Dataset inti sesudah deduplikasi: FAKTA 2.395, PANTUN 16.473, PUISI 391, Hangman 615, SOAL 1.312.

### Rumus

- Ekspansi `lib/rumus/tambahan4.js` menambah 1.400 rumus dari 35 keluarga rumus standar.
- Total rumus sekarang **4.013** dalam **35 kategori**, sesuai target 4.000.

### Audit

- `npm run check` lolos (150 file), **106 tes lolos**, tes integritas data dan rumus tetap hijau.
- CI hijau sebelum tag `v6.1.0`.

### Target yang belum tercapai

- Puisi 391 dari target 700, Hangman 615 dari target 2.000, soal 1.312 dari target 1.500.
- Dataset wisata, kuliner, resep, hewan, tumbuhan, dan lainnya belum diperluas ke target v6.

## v6.0.0

Rynn v6.0.0 menyatukan ekspansi data, rumus, dan format daftar seragam. Entri acak kini ditampilkan di atas daftar pada perintah data.

### Format daftar seragam

- Modul `lib/daftar.js` dipakai `.wisata` dan `.rumus <kategori>`: entri acak muncul lebih dulu, lalu daftar bernomor 12 entri per halaman, lalu petunjuk halaman berikutnya, pencarian, detail, dan acak.
- Pola `.wisata`, `.wisata 2`, `.wisata cari pantai`, `.wisata toba`, dan `.wisata random` menjadi acuan untuk perintah data lain.

### Data

- Batch v6: 400 fakta hitung, 256 pantun, 100 puisi, 211 kata Hangman, dan 150 soal matematika.
- Dataset inti: FAKTA 1.051, PANTUN 473, PUISI 247, Hangman 541, SOAL 507, PERIBAHASA 67.
- Semua data digabung dengan deduplikasi dan diuji oleh tes integritas.

### Rumus

- 15 kategori baru: logika matematika, himpunan, fungsi, bilangan kompleks, matematika diskrit, optimasi, biokimia, kimia fisik, geofisika, meteorologi, astronomi, demografi, statistik bisnis, aktuaria, dan akuntansi.
- Total rumus sekarang **2.613** dalam **35 kategori**.

### Audit

- 3 tes unit baru: renderer daftar, ekspansi data v6, dan kategori rumus baru. Total **106 tes lolos**.
- `npm run check` lolos (148 file). Audit menu terhadap `case` tetap bersih. CI hijau sebelum tag `v6.0.0`.

## v5.0.0

Rynn v5.0.0 menyelesaikan lanjutan rancangan v4: generator menu terpusat, penemuan perintah lanjutan, data pengetahuan Indonesia baru, dan tools owner tambahan.

### Menu dan penemuan

- `lib/menu-builder.js` menjadi satu sumber kebenaran untuk menyusun teks menu dari registry. `.menu <kategori>` sekarang benar-benar menampilkan submenu kategori, bukan sekadar petunjuk.
- Perintah baru: `.help`, `.contoh <cmd>`, `.alias <cmd>`, `.cmdlist [kategori]`, `.saran <kata>`. `.saran` memakai fungsi `similarity` yang sudah ada untuk menyarankan perintah saat salah ketik.
- `.help` menampilkan `global.motd` bila diatur owner.

### Data baru

- Modul `lib/data-v5.js`: 30 peristiwa sejarah, 21 tokoh, 40 cabang olahraga, 100 singkatan, 57 pasangan sinonim, dan 52 pasangan antonim.
- Perintah baru: `.sejarah`, `.tokoh`, `.olahraga`, `.singkatan`, `.sinonim`, `.antonim`, `.kamus`.

### Tools owner

- `.envstatus` menampilkan nama variabel dan status terisi atau kosong tanpa menampilkan nilai.
- `.backuplist`, `.sesi`, dan `.setmotd <teks>` ditambahkan.

### Audit

- 2 tes unit baru untuk generator menu dan data v5; total **103 tes lolos**. `npm run check` lolos (144 file).
- Audit menu terhadap `case`: 639 case, 379 perintah menu unik, semua punya implementasi. CI hijau sebelum tag `v5.0.0`.

## v4.1.0

Rynn v4.1.0 menyelesaikan rancangan akhir v4: ekspansi rumus lanjutan, quest harian, dan batch data final.

### Sistem rumus

- Ekspansi kedua menambah 563 rumus, total sekarang **1.773 rumus** dalam 20 kategori.
- Kategori yang sebelumnya kecil kini jauh lebih besar: fisika 143, komputer 157, musik 136, sistem bilangan 109, biologi 91, teknik 78, ekonomi 76, statistik 72, dan lain-lain.
- Semua entri tetap memakai rumus standar atau bentuk ulangnya, dengan `id` unik dan field lengkap.

### Fitur baru

- `.quest` dengan tiga misi harian: pakai perintah edukasi, main satu game, dan klaim harian. Hadiah +1.000 uang dan +5 limit, diklaim dengan `.quest claim`.
- Progres quest ditandai otomatis dari kategori perintah di registry, tanpa perintah tambahan.

### Data

- Batch final `lib/data-final.js`: 110 fakta, 24 pantun, 20 puisi, 198 kata Hangman, 50 soal matematika, 13 soal lainnya, 15 peribahasa, 15 resep, 15 kuliner, dan 15 wisata.
- Dataset inti sesudah deduplikasi: FAKTA 651, PANTUN 219, HANGMAN 515, RESEP 130, KULINER 140, SOAL 357, PERIBAHASA 67.

### Audit

- 2 tes unit quest baru; total **101 tes lolos**. `npm run check` lolos (140 file).
- Tes integritas data dan rumus tetap lolos; tidak ada duplikat atau entri rusak. CI hijau sebelum tag `v4.1.0`.

## v4.0.0

Rynn v4.0.0 adalah pembaruan mayor: sistem rumus terstruktur dengan 1.210 entri, penemuan perintah, kontrol akses per perintah, dan perbaikan gate API yang selama ini memblokir perintah lokal.

### Sistem rumus baru

- Rumus dipindahkan dari blok hardcoded di `handler.js` ke `lib/rumus/index.js` dan `lib/rumus/tambahan.js`.
- 20 kategori, 1.210 rumus terstruktur: setiap entri punya `id`, kategori, subkategori, nama, rumus, variabel, satuan, syarat, contoh, dan level.
- Kategori terbesar: matematika 145, aljabar 137, kimia 119, geometri 112. Kategori baru: ekonomi, geografi, teknik, komputer, kesehatan, musik, sistem bilangan, dan lain-lain.
- `.rumus` kini menampilkan daftar kategori; `.rumus <kategori> <halaman>` menampilkan 12 rumus per halaman; `.rumus cari`, `.rumus detail <id>`, `.rumus random [kategori]`, `.rumus sub <kategori>`, dan `.rumus statistik` tersedia.
- Semua rumus memakai rumus standar atau bentuk ulangnya, bukan data karangan.

### Penemuan perintah

- Registry perintah dibangun otomatis dari blok menu yang sudah ada (`lib/command-registry.js`), sehingga tidak ada daftar perintah ganda.
- Perintah baru: `.cari`, `.bantuan`, `.kategori`, `.menu <kategori>`, `.statistikbot`, `.topcmd`.

### Kontrol akses dan keamanan

- Perintah baru: `.akses <cmd> <role>`, `.matikan <cmd>`, `.hidupkan <cmd>`, `.cooldown <cmd> <detik>`.
- Role: free, premium, vip, admin, owner. Owner selalu lolos; admin bisa menghidupkan perintah yang dimatikan.
- Gate `NAZE_API_KEY` tidak lagi memblokir semua perintah. Hanya perintah yang benar-benar memakai API yang ditolak saat key kosong; perintah lokal seperti `.rumus` dan `.statistik` tetap jalan.

### Progression

- `.daily` kini mencatat streak dan memberi bonus 5.000 uang pada hari ke-7.
- `.streak` menampilkan streak klaim harian.
- `.rankgame` menampilkan peringkat pemakaian game dari `db.hit`.

### Audit dan pengujian

- 8 tes baru untuk sistem rumus dan registry, 3 tes kontrol akses, 1 tes gate API. Total **99 tes lolos**.
- `npm run check` lolos (137 file).
- Audit menu terhadap `case`: 622 case, 364 perintah menu unik, semua punya implementasi.
- CI hijau sebelum tag `v4.0.0`.

## v3.35.0

Rynn v3.35.0 memperkuat penulisan `.env` dan menambah perintah slug.

### Perbaikan

- `src/env.js`: `writeEnvValue` sekarang memvalidasi nama variabel dan menolak nilai yang mengandung baris baru, sehingga nilai kunci tidak bisa merusak berkas `.env`. Fungsi `parseEnv` dan `serializeEnvLine` diekspor agar bisa diuji tanpa menyentuh `.env` asli.

### Fitur baru

- `.slug <teks>` - membuat slug ramah URL (huruf kecil, spasi jadi tanda hubung, aksen dinormalisasi). Bisa memakai pemisah kustom: `.slug pemisah _ Nama Di Sini`.

### Audit

- 2 tes unit `.env` dan 2 tes unit slug; total sekarang **91 tes lolos**. `npm run check` lolos (130 file).
- Audit menu terhadap `case`: 663 case, 353 perintah menu unik, semua punya implementasi. CI hijau sebelum tag `v3.35.0`.

## v3.34.0

Rynn v3.34.0 menyelesaikan dua anomali game terakhir dan menambah panduan singkat.

### Perbaikan game

- `gameCasinoSolo`: mode `all` yang selama ini ditolak kini berfungsi; jumlah divalidasi sebagai bilangan bulat 1 sampai 9.999.999. Data bot dibuat otomatis bila belum ada.
- `gameSlot`: data bot dibuat otomatis bila belum ada, sehingga limit tidak lagi dipotong sebelum gagal karena `db.set[bot]` undefined.

### Fitur baru

- `.panduan` - langkah mulai pakai Rynn: kunci di `.env`, pairing, prefix aktif, submenu, perintah owner (`.diagnosa`, `.backup`, `.update`), ekonomi, donasi, dan info pembuat.

### Audit

- 2 tes regresi baru: `casino all` diterima dan angka invalid ditolak; `slot` tidak gagal walau data bot belum ada.
- Total tes sekarang **87 lolos**. `npm run check` lolos (127 file).
- Audit menu terhadap `case` tetap bersih. CI hijau sebelum tag `v3.34.0`.

## v3.33.0

Rynn v3.33.0 melanjutkan penutupan anomali ekonomi di game dan menambah perintah info game.

### Perbaikan game

- `gameMerampok`: pemain baru tanpa `lastrampok` kini bisa merampok (sebelumnya perhitungan `NaN` membuat klaim selalu gagal). Limit hanya dipotong setelah target tervalidasi; target tanpa mention tidak lagi melempar error. Cooldown tidak memotong limit.
- `gameBegal`: `lastbegal` yang belum ada tidak lagi menghasilkan `NaN`; limit hanya dipotong saat permainan benar-benar dijalankan, bukan saat masih cooldown.
- Kedua perbaikan dibuktikan dengan tes regresi baru.

### Fitur baru

- `.gameinfo` - ringkasan cooldown dan hadiah: daily 24 jam (+10 limit, +10.000 uang), rampok 1 jam (maks 9.999 uang), begal 1 jam (bisa rugi atau untung), slot (1 limit, 0-9 limit dan 0-4.500 uang), casino, dan samgong (taruhan minimal 5.000). Angka diambil dari kode yang berlaku.

### Audit

- 2 tes regresi game baru; total sekarang **85 tes lolos**. `npm run check` lolos (127 file).
- Audit menu terhadap `case`: 661 case, 351 perintah menu unik, semua punya implementasi. CI hijau sebelum tag `v3.33.0`.

## v3.32.0

Rynn v3.32.0 menutup celah ekonomi yang bisa disalahgunakan dan menambah perintah ringkasan ekonomi.

### Perbaikan keamanan ekonomi

- `lib/game.js` `buy`: jumlah kini harus bilangan bulat 1 sampai 9.999.999. Sebelumnya `.buy limit -100` bisa menambah uang karena jumlah negatif lolos (uang dikurangi nilai negatif).
- `transfer`: kondisi `!args[1].length > 7` yang selalu salah diganti pemeriksaan target yang benar; jumlah divalidasi; `m.mentionedJid` yang tidak ada tidak lagi melempar; pesan kekurangan kini memakai `\n` (sebelumnya tertulis `\Uang` sehingga baris menyatu).
- `addMoney` dan `addLimit`: menolak nilai negatif, bukan bilangan bulat, dan user yang tidak ada. Sebelumnya `parseInt("abc")` bisa menghasilkan `NaN` pada saldo.
- `daily`: user tanpa `lastclaim` kini tetap bisa klaim; sebelumnya perhitungan menghasilkan `NaN` sehingga klaim gagal.

### Fitur baru

- `.ekonomi` - ringkasan harga limit (1 limit = 500 uang), klaim harian (+10 limit dan +10.000 uang), hadiah kuis (+50), soal (+25), hangman (+100), serta saldo dan limit user. Semua angka diambil dari kode yang ada.

### Audit

- 6 tes regresi ekonomi baru membuktikan jumlah negatif, nol, dan `abc` tidak mengubah saldo, transfer gagal aman, serta klaim harian tanpa `lastclaim` berhasil.
- Total tes sekarang **83 lolos**. `npm run check` lolos (127 file).
- Audit menu terhadap `case`: 660 case, 350 perintah menu unik, semua punya implementasi. CI hijau sebelum tag `v3.32.0`.

## v3.31.0

Rynn v3.31.0 adalah ekspansi data terbesar: 465 entri baru ditambahkan dan dideduplikasi otomatis ke dataset inti.

### Data baru (`lib/data-ekspansi.js`)

- 50 fakta umum baru.
- 40 pantun dan 40 puisi karya sendiri.
- 227 kata Hangman baru (semuanya satu kata, tanpa duplikat).
- 8 peribahasa klasik baru.
- 15 resep, 15 kuliner daerah, dan 20 destinasi wisata.
- 50 soal pilihan ganda baru (10 per kategori: matematika, IPA, IPS, Bahasa Indonesia, PPKn) dengan pembahasan.

### Dataset inti sesudah digabung

- FAKTA 498 → **547**
- PUISI 143 → **155**
- PANTUN 161 → **195**
- HANGMAN_KATA 420 → **496**
- PERIBAHASA 57 → **65**
- RESEP 101 → **115**
- KULINER 101 → **136**
- WISATA 114 → **109** (duplikat nama dibuang saat penggabungan)
- SOAL 249 → **294** (matematika 70, IPA 74, IPS 52, Bahasa Indonesia 59, PPKn 39)
- Total entri pada delapan dataset inti di atas: **2.112**.

### Audit

- Validasi pra-gabung menemukan 33 baris pantun yang `\n`-nya tertulis sebagai `\HurufBesar`, 11 kata Hangman berupa dua kata, dan 3 duplikat internal. Semua diperbaiki sebelum penggabungan.
- Lima soal baru ternyata duplikat pertanyaan lama; dibuang otomatis oleh `dedupeArray`, sehingga tidak ada soal ganda.
- Tes integritas data di CI tetap lolos; total tes **77 lolos**, `npm run check` lolos (127 file).

## v3.30.0

Rynn v3.30.0 menambahkan konversi basis bilangan dan format durasi, dengan memakai ulang fungsi yang sudah teruji.

### Fitur baru

- `.basis <nilai> <dari> <ke>` - konversi bilangan antarbasis 2 sampai 36, lengkap dengan nilai desimal.
- `.durasi <detik>` - format durasi (hari/jam/menit/detik) memakai `formatUptime` dari modul diagnosa yang sudah teruji.
- Keduanya tampil di `.allmenu` dan `.edukasimenu`.

### Audit

- Modul baru `lib/basis.js` dengan 3 tes unit (konversi ke basis, dari basis, dan antarbasis). Validasi digit dan batas 16 karakter mencegah hasil di luar bilangan aman.
- `formatUptime` kini dipakai ulang oleh `.durasi` dan `.diagnosa`, sehingga satu implementasi yang diuji dipakai dua tempat.
- Total tes sekarang **77 lolos**. `npm run check` lolos (125 file).
- Audit menu terhadap `case`: 659 case, 349 perintah menu unik, semua punya implementasi. CI hijau sebelum tag `v3.30.0`.

## v3.29.0

Rynn v3.29.0 menambahkan perintah diagnosa runtime untuk owner dan memperkuat jaminan bahwa balasan perintah tidak menampilkan nilai kunci API.

### Fitur baru

- `.diagnosa` (alias `.healthcheck`, khusus owner) - laporan Node.js, platform, uptime, keberadaan ffmpeg, status `NAZE_API_KEY` dan `NEOSANTARA_API_KEY` (hanya "terisi"/"kosong"), tipe database, mode bot, prefix, zona waktu, dan jumlah entri data. Nilai kunci tidak pernah dicetak.
- Tampil di `.allmenu` dan submenu terkait.

### Audit

- Audit statis terhadap balasan perintah: tiga kecocokan aturan ternyata hanya menyebut **nama** variabel key (`NAZE_API_KEY`, `NEOSANTARA_API_KEY`) dalam pesan "belum di-set", bukan nilai; tidak ada kebocoran.
- Modul baru `lib/diagnosa.js` dengan 3 tes unit, termasuk tes bahwa laporan tidak mengandung awalan kunci `nz-`.
- Total tes sekarang **74 lolos**. `npm run check` lolos (123 file).
- Audit menu terhadap `case` tetap bersih.

## v3.28.0

Rynn v3.28.0 menambahkan data fauna/flora Indonesia dan tes integritas data permanen di CI.

### Fitur baru

- `.hewan` - 16 fauna khas Indonesia (Komodo, orangutan, gajah Sumatera, harimau Sumatera, badak Jawa, cendrawasih, kasuari, arwana, duyung, anoa, babirusa, tarsius, penyu hijau, elang Jawa, loris, ikan todak). Mode: daftar, cari nama, `random`, `list`.
- `.tumbuhan` - 16 flora khas Indonesia (Rafflesia, bunga bangkai, anggrek bulan, kantong semar, jati, meranti, rotan, bambu, padi, kopi Gayo, teh, cengkeh, pala, lada, vanili, melati). Mode sama seperti `.hewan`.
- Keduanya tampil di `.allmenu` dan `.edukasimenu`.

### Data dan audit

- Berkas baru `lib/data-fauna-flora.js` berisi 32 entri; semua fakta bersifat umum dan tidak memakai angka populasi terkini.
- Tes baru `test/data-integrity.test.js` berjalan di CI: memeriksa tidak ada entri `undefined`/null atau duplikat persis pada 12 array data, pantun tepat 4 baris, 249 soal valid, resep/peribahasa lengkap, serta jumlah provinsi/negara/unsur/planet. Tes ini mencegah kambuhnya anomali entri `undefined` yang ditemukan pada v3.18.0.
- Total tes sekarang **71 lolos**. `npm run check` lolos (121 file).
- Audit menu terhadap `case`: 655 case, 346 perintah menu unik, semua punya implementasi. CI hijau sebelum tag `v3.28.0`.

## v3.27.0

Rynn v3.27.0 menambahkan perintah vektor dan bilangan kompleks setelah audit integritas import seluruh modul.

### Fitur baru

- `.vektor dot|cross|panjang <bilangan...>` - dot product 2D/3D, cross product 3D, dan panjang vektor.
- `.kompleks tambah|kurang|kali|bagi|konjugat|modulus <a bi> [c di]` - operasi bilangan kompleks; pembagian oleh nol ditolak.
- Keduanya tampil di `.allmenu` dan `.edukasimenu`.

### Audit

- Script audit import lintas modul: **343** named import diverifikasi terhadap export asalnya; nol export hilang dan nol berkas tujuan hilang. (Parser audit diperbaiki untuk mengenali `export async function`, yang awalnya menghasilkan 7 false positive.)
- Modul baru `lib/vektor-kompleks.js` dengan 4 tes unit; total sekarang **66 tes lolos**.
- Audit menu terhadap `case`: 653 case, 344 perintah menu unik, semua punya implementasi.
- `npm run check` lolos (120 file). CI hijau sebelum tag `v3.27.0`.

## v3.26.0

Rynn v3.26.0 menambahkan operasi matriks 2x2 dan memperbaiki pengelolaan kedua API key di CLI.

### Fitur baru

- `.matriks det|invers|transpose|kali <a b c d> [e f g h]` - operasi matriks 2x2; input baris demi baris. Invers menolak determinan nol.
- Perintah tampil di `.allmenu` dan `.edukasimenu`.

### Perbaikan

- CLI (`src/cli/settings-parser.js`, `src/cli/settings-menu.js`) sekarang bisa membaca dan menulis **NEOSANTARA_API_KEY** lewat menu API Keys, sama seperti `NAZE_API_KEY`. Sebelumnya hanya Naze yang bisa diatur dari CLI, sehingga kunci Neosantara harus disunting manual di `.env`.

### Audit

- Meninjau seluruh `FIELD_MAP` di parser pengaturan: field `tempatStore` sudah usang (settings.js memakai `global.database`), tetapi dibiarkan agar tidak mengubah perilaku; tidak dipakai lagi oleh alur aktif.
- Modul baru `lib/matriks.js` dengan 4 tes unit; total sekarang **62 tes lolos**.
- Audit menu terhadap `case`: 651 case, 342 perintah menu unik, semua punya implementasi.
- `npm run check` lolos (118 file). CI hijau sebelum tag `v3.26.0`.

## v3.25.0

Rynn v3.25.0 menambahkan empat perintah aljabar/deret setelah audit roundtrip terhadap fungsi encoding.

### Fitur baru

- `.deret aritmetika|geometri <a> <b> <n>` - suku ke-n dan jumlah n suku; alias `ar` dan `geo`.
- `.linear <a> <b> <c>` - penyelesai `ax + b = c`, termasuk kasus identitas dan inkonsisten.
- `.persen <bagian> <total>` - persentase suatu bagian dari total.
- `.persen naik <dari> <ke>` - persentase perubahan (positif berarti naik, negatif berarti turun).
- Keempat mode tampil di `.allmenu` dan `.edukasimenu` lewat tiga perintah baru.

### Audit

- Menulis tes roundtrip untuk `morseEncode`/`morseDecode`, `binaryEncode`/`binaryDecode`, `hexEncode`/`hexDecode`, `rot13`, `toRoman`/`fromRoman`, dan `zodiacFor` di `lib/util-lokal.js`: 6 tes lolos, tidak ada anomali.
- Modul baru `lib/deret.js` dengan 4 tes unit; total sekarang **58 tes lolos**.
- Audit menu terhadap `case`: 650 case, 341 perintah menu unik, semua punya implementasi.
- `npm run check` lolos (115 file). CI hijau sebelum tag `v3.25.0`.

## v3.24.0

Rynn v3.24.0 menambahkan tiga perintah geometri/aljabar dan memperbaiki satu anomali numerik yang tertangkap oleh tes unit.

### Fitur baru

- `.luas <jenis> <ukuran...>` - luas 8 bangun datar (persegi, persegi panjang, segitiga, lingkaran, jajargenjang, trapesium, layang-layang, belah ketupat).
- `.volume <jenis> <ukuran...>` - volume 7 bangun ruang (kubus, balok, prisma, silinder/tabung, kerucut, bola, limas).
- `.kuadrat <a> <b> <c>` - akar persamaan kuadrat `ax^2 + bx + c = 0`, termasuk akar kembar dan akar kompleks.
- Ketiga perintah tampil di `.allmenu` dan `.edukasimenu`.

### Audit

- Menguji 12 konversi satuan di `convertUnit` (`lib/util-lokal.js`): 11 sesuai harapan. Kasus `1 gb -> mb = 1000` ternyata benar karena repo memakai satuan desimal SI (`kb=1e3`, `mb=1e6`), bukan bug; tidak diubah.
- Modul baru `lib/geometri.js` dengan 3 tes unit. Tes menemukan akar kompleks mengembalikan `-0` ketika `b=0`; dinormalisasi menjadi `0`.
- Audit menu terhadap `case`: 647 case, 338 perintah menu unik, semua punya implementasi.
- Total tes sekarang **48 lolos**. `npm run check` lolos (112 file). CI hijau sebelum tag `v3.24.0`.

## v3.23.0

Rynn v3.23.0 menambahkan tiga utilitas pengembang dan memperbaiki log reconnect yang menyesatkan.

### Fitur baru

- `.hash [algoritma] <teks>` - hash lokal md5, sha1, sha256 (default), atau sha512; tanpa jaringan dan tanpa penyimpanan input.
- `.urlcode encode|decode <teks>` - encode/decode URL lokal.
- `.json <json>` (alias `.cekjson`) - validasi JSON; `.json rapi <json>` menampilkan hasil format indentation.
- Ketiga perintah tampil di `.allmenu` dan `.edukasimenu`.

### Perbaikan

- `index.js` - log saat `badSession` tidak lagi mengatakan "Hapus sesi dan scan lagi" (kode hanya melakukan reconnect otomatis). Perilaku reconnect tidak diubah untuk menghindari penghapusan sesi yang berisiko.

### Audit

- Meninjau jalur startup dan reconnect di `index.js`: DNS kustom, cleanup temp, state DB/store, pairing code, reconnect dengan backoff, pengingat, dan GC. Tidak ditemukan perubahan yang diperlukan selain pesan log di atas.
- Modul baru `lib/devutils.js` dengan 3 tes unit (total 45 tes lolos).
- Audit menu terhadap `case`: 644 case, 335 perintah menu unik, semua punya implementasi.
- `npm run check` lolos (110 file). CI hijau sebelum tag `v3.23.0`.

## v3.22.0

Rynn v3.22.0 menambahkan modul utilitas teks dan tiga perintah baru, setelah audit lanjutan atas string dan format data.

### Fitur baru

- `.format` (alias `.formattanggal`) - format tanggal dan waktu untuk zona tertentu (`Asia/Tokyo`, `UTC`, dan lain-lain), memakai `global.timezone` sebagai default.
- `.potong` (alias `.potongteks`) - memotong teks sampai panjang tertentu dengan elipsis.
- `.hitungteks` - statistik kata, karakter dengan/tanpa spasi, dan kalimat.
- Ketiga perintah tampil di `.allmenu` dan `.edukasimenu`.

### Audit

- Memindai seluruh file `.js` untuk placeholder dan artefak teks: semua kecocokan `undefined` adalah kode JavaScript yang sah (pengecekan nilai), bukan error.
- Modul baru `lib/teks.js` dengan 5 tes unit: saat pengembangan satu expectation test diperbaiki setelah hasil aktual terbukti benar (karakter tanpa spasi).
- Audit menu terhadap `case`: 640 case, 332 perintah menu unik, semua punya implementasi.
- Total tes sekarang **42 lolos**. `npm run check` lolos (109 file). CI hijau sebelum tag `v3.22.0`.

## v3.21.0

Rynn v3.21.0 menambahkan modul bilangan Bahasa Indonesia dan tiga perintah baru, setelah audit data lanjutan.

### Fitur baru

- `.terbilang2` (alias `.katabilangan`) - mengubah bilangan 0 sampai 999.999.999.999 menjadi kata Bahasa Indonesia, termasuk "seribu" dan "seratus satu".
- `.hurufke` - konversi dua arah antara nomor 1-26 dan huruf A-Z.
- `.sapaan [jam]` - ucapan waktu (Selamat pagi/siang/sore/malam); tanpa argumen memakai jam lokal.
- Ketiga perintah tampil di `.allmenu` dan `.edukasimenu`.

### Audit

- Memeriksa 181 negara di `data-dunia.js`: semua punya ibukota; nama Tiongkok memakai kunci `tiongkok` (bukan `china`), tidak ada yang hilang.
- Memeriksa 38 provinsi: semua field terisi.
- Menemukan dan memperbaiki dua bug pada modul `lib/bilangan.js` saat pengembangan: ejaan "seratus satu"/"seribu" dan offset konversi huruf; keduanya tertangkap oleh tes unit sebelum rilis.
- 4 tes unit baru; total sekarang **37 tes lolos**. `npm run check` lolos (106 file). CI hijau sebelum tag `v3.21.0`.

## v3.20.0

Rynn v3.20.0 menambahkan tiga perintah hitung baru, memperbaiki path thumbnail saat bot dijalankan dari direktori lain, dan menyelesaikan audit lanjutan.

### Fitur baru

- `.statistik <bilangan...>` - statistik dasar: jumlah, total, rata-rata, median, minimum, maksimum (maksimal 1000 bilangan).
- `.pecahan` (alias `.sederhanakan`) - menyederhanakan pecahan lewat FPB, menampilkan bentuk sederhana dan desimal.
- `.progress` (alias `.progres`) - bilah progres 20 karakter dan persentase dari pasangan selesai/total.
- Ketiga perintah tampil di `.allmenu` dan `.edukasimenu`.

### Perbaikan

- `settings.js` - path `src/media/rynn.png` sekarang relatif terhadap direktori proyek (`__dirname`), bukan terhadap cwd. Sebelumnya thumbnail gagal dimuat bila bot dijalankan dari folder lain.

### Audit

- Validasi seluruh 249 soal: struktur 4 opsi, indeks jawaban 0-3, pembahasan, dan jawaban tidak kosong. Semua lolos.
- Meninjau jalur berkas relatif di handler.js dan settings.js; perbaikan path thumbnail diterapkan.
- Audit menu terhadap `case`: semua perintah di menu punya implementasi (631 case, 326 perintah menu unik).
- 3 tes unit baru: total sekarang 33 tes, semua lolos. `npm run check` lolos (105 file).

## v3.19.0

Rynn v3.19.0 menambahkan optimisasi memori untuk sesi game dan tiga perintah matematika/tanggal baru.

### Fitur baru

- `.selisihhari YYYY-MM-DD YYYY-MM-DD` - selisih hari kalender antara dua tanggal (memakai UTC agar tidak terpengaruh waktu musim panas).
- `.fibonacci [n]` - deret Fibonacci pertama dengan BigInt (1 sampai 100 suku, default 10).
- `.primaantara <a> <b>` - bilangan prima dalam rentang tertutup, dibatasi 10.000 bilangan untuk menjaga respons.
- Ketiga perintah tampil di `.allmenu` dan `.edukasimenu`.

### Optimisasi

- State sesi `quizState`, `mbtiState`, `hangmanState`, dan `soalState` sekarang dibersihkan otomatis setiap 5 menit oleh pembersih berbasis interval dengan `unref()`. Sebelumnya entri yang ditinggalkan user bertahan di memori selamanya pada bot publik.
- Pembersih hanya menghapus entri yang sudah lebih tua dari 15 menit (sesuai masa berlaku sesi di handler).

### Audit

- Meninjau semua jalur state global di handler.js; menemukan empat Map sesi tanpa pembersih otomatis (diperbaiki di rilis ini).
- Audit menu terhadap `case`: semua perintah di menu punya implementasi.
- 3 tes unit baru untuk selisih hari, Fibonacci, dan rentang prima (total 30 tes).
- `npm run check` lolos, 30 tes lolos, CI hijau sebelum tag `v3.19.0`.

## v3.18.0

Rynn v3.18.0 adalah pembaruan data terbesar: lebih dari 400 entri baru ditambahkan, dataset lama dibersihkan dari entri `undefined`, dan perintah `.statistikdata` ditambahkan.

### Data baru

- `lib/data-tambahan.js` (baru): 34 fakta umum terverifikasi, 150 kata Hangman, 20 pantun, 20 puisi, 21 resep, 13 peribahasa, dan 40 soal pilihan ganda (20 matematika, 10 IPA, 10 Bahasa Indonesia) dengan jawaban dan pembahasan terverifikasi.
- `lib/data-kreatif.js` (baru): 40 pantun dan 30 puisi karya sendiri.
- Gabungan ke dataset utama:
  - FAKTA: 464 menjadi 498 (semua unik).
  - PUISI: 94 menjadi 143.
  - PANTUN: 102 menjadi 161.
  - HANGMAN_KATA: 375 menjadi 420.
  - RESEP: 85 menjadi 101.
  - PERIBAHASA: 44 menjadi 57.
  - SOAL: 209 menjadi 249 soal (matematika 60, IPA 68, IPS 42, Bahasa Indonesia 50, PPKn 29).
  - Total entri pada dataset inti: 1.629.
- Semua penggabungan memakai `dedupeArray` agar duplikat persis tidak masuk.

### Fitur baru

- `.statistikdata` - menampilkan jumlah entri semua dataset Rynn secara langsung dari data yang dimuat (selalu akurat setelah data berubah). Tampil di EDUKASI.

### Audit dan perbaikan anomali

- Ditemukan dan dihapus dua entri literal `undefined` pada data PUISI dan PANTUN bawaan (penyebab `.puisi` atau `.pantun` bisa menampilkan teks "undefined"). `dedupeArray` sekarang juga membuang entri null/undefined.
- Validasi seluruh soal baru: 4 opsi, indeks jawaban 0-3, pembahasan ada, tidak ada pertanyaan duplikat.
- Validasi pantun baru: tepat 4 baris, tanpa artefak teks.
- Audit menu terhadap `case`: semua perintah menu punya implementasi.
- `npm run check` lolos (107 file), 27 tes unit lolos, CI hijau sebelum tag `v3.18.0`.

## v3.17.0

Rynn v3.17.0 menambahkan 5 perintah baru, 5 berkas data baru, dan menyelesaikan audit menyeluruh atas CI, dependensi, export, dan menu.

### Fitur baru

- `.pulau` - 10 pulau terkenal di Indonesia (Sumatera, Jawa, Kalimantan, Sulawesi, Papua, Bali, Madura, Nusa Tenggara, Maluku, Bangka Belitung).
- `.sungai` - 10 sungai terkenal di Indonesia (Kapuas, Batanghari, Bengawan Solo, Musi, Mahakam, Citarum, Brantas, Siak, Barito, Ciliwung).
- `.haribersejarah` - 13 tanggal peringatan bersejarah yang umum di Indonesia; tanpa argumen menampilkan peringatan hari ini, `.haribersejarah list` menampilkan semua.
- `.waktu` - waktu terkini di 12 kota memakai zona IANA; tanpa argumen menampilkan WIB/WITA/WIT.
- `.surat` - 5 templat surat Bahasa Indonesia (lamaran kerja, izin, undangan rapat, kuasa, surat resmi) dengan placeholder.
- Perintah baru tampil di `.allmenu`, submenu terkait, dan README.

### Audit dan optimalisasi

- CI workflow ditinjau: `npm ci` + `npm run check` + `npm test` + `npm audit` (advisory-only), Node 22, sesuai dengan lingkungan lokal Node 24.
- 93 berkas terlacak: tidak ada berkas cadangan/log/sementara yang ikut tercommit.
- 27 dependency runtime dicek: semuanya dipakai (import/require/dynamic import). Tidak ada dependency menganggur.
- Audit export library: 15 symbol hanya dipakai internally; dibiarkan (bukan bug, penghapusan berisiko).
- Audit menu terhadap `case`: semua perintah menu memiliki implementasi (tidak ada yang menggantung).
- `npm run check` lolos (105 file), 27 tes unit lolos, CI hijau sebelum tag `v3.17.0`.
- `npm audit --omit=dev`: tetap 30 advisory high dari `zod` lewat `@jimp/*` (sudah didokumentasikan dan tidak bisa diperbaiki tanpa merusak API jimp).

## v3.16.0

Rynn v3.16.0 menambahkan 8 perintah baru dengan 3 berkas data baru, dan memperketat audit menu.

### Fitur baru

- `.bahasa` - bahasa daerah Nusantara (7 bahasa: Jawa, Sunda, Minang, Batak Toba, Bali, Betawi, Manado). Kosakata umum yang diverifikasi.
- `.danau` - 12 danau terkenal di Indonesia (Danau Toba, Singkarak, Maninjau, Sentani, Poso, Tempe, Kelimutu, Limboto, Tondano, Lindu, Paniai, Laut Tawar).
- `.gunung` - 12 gunung terkenal di Indonesia (Puncak Jaya, Kerinci, Rinjani, Semeru, Slamet, Tambora, Merapi, Agung, Bromo, Galunggung, Anak Krakatau, Ijen).
- `.akar` - akar kuadrat (akar tepat ditampilkan tanpa desimal).
- `.faktorial` - faktorial dengan BigInt (sampai 200!).
- `.hariini` - tanggal, waktu, dan nomor minggu (zona `global.timezone`, default Asia/Jakarta).
- `.koin` - lempar koin (Angka/Gambar, hingga 10 koin).
- `.acakkata` - mengacak huruf setiap kata.
- Semua perintah baru tampil di `.allmenu`, submenu terkait, dan README.

### Menu

- `.kickall` dan `.update` yang selama ini tersembunyi kini tampil di `.ownermenu` dan `.allmenu` (bagian OWNER).
- `.hariini` tampil di BOT, `.akar`/`.faktorial`/`.bahasa`/`.danau`/`.gunung` di EDUKASI, `.koin`/`.acakkata` di FUN.

### Audit

- Skrip audit menu dijalankan: semua perintah yang tampil di menu memiliki `case` yang sesuai (tidak ada yang menggantung).
- 5 `case` dengan indentasi tidak konsisten diperbaiki (`team`, `fakta`, `ibukota`, `soal`, `kuliner`); inner switch tetap 6 tab.
- `lib/kalkulator.js` ditambah `akar`, `faktorial` (BigInt), `formatBigInt`, `isoWeek`; 5 tes unit baru.
- `npm run check` lolos, 27 tes unit lolos.

## v3.15.0

Rynn v3.15.0 menambahkan submenu per kategori yang tertaut di `.allmenu` dan menu author, serta membersihkan data duplikat.

### Fitur baru

- `.authormenu` - menu author (sama seperti `.edukasimenu`): `.author`, `.owner`, `.donasi`, `.repo`, `.channel`, `.versi`.
- `.grupmenu` - alias Bahasa Indonesia untuk `.groupmenu`.
- `.author` - info pembuat Rynn (nama, repositori, lisensi MIT, dukungan, channel WhatsApp).
- `.repo` - tautan repositori dan halaman rilis Rynn.
- `.channel` - tautan channel WhatsApp resmi Rynn.

### Menu

- `.allmenu` sekarang diakhiri bagian `SUBMENU` yang mendaftar semua menu kategori: `.botmenu`, `.groupmenu` (`.grupmenu`), `.searchmenu`, `.downloadmenu`, `.quotesmenu`, `.toolsmenu`, `.aimenu`, `.randommenu`, `.stalkermenu`, `.animemenu`, `.gamemenu`, `.funmenu`, `.edukasimenu`, `.ownermenu`, `.authormenu`.

### Data

- `FAKTA` diperluas dan dibersihkan: 464 entri tanpa duplikat, termasuk 18 fakta baru yang diverifikasi.
- `PANTUN` dibersihkan dari duplikat: 125 menjadi 102.
- `PUISI` dibersihkan dari duplikat: 100 menjadi 94.
- `WISATA` - satu duplikat (Gunung Rinjani) dihapus, 114 destinasi.
- `namabayi` (NAMA_BAYI_CEWE) - satu duplikat (Intan) dihapus, 60 nama.
- `BANK SOAL` diperiksa, semua 209 soal unik.

### Audit

- Meninjau seluruh `case` di handler.js (624 total, termasuk alias); duplikat tersisa hanya sub-command game internal yang memang disengaja.
- `npm run check` lolos, 23 tes unit lolos, CI hijau sebelum tag `v3.15.0`.

## v3.14.0

Rynn v3.14.0 mengganti logo sementara dari v3.13.0 dengan desain final dan menambahkan 11 perintah baru.

### Brand / identitas visual

- **Logo final** (diberikan pengguna, `assets/rynn-icon.svg`): ikon kepala kucing dengan bentuk membulat, gradasi ungu (`#5B47E0` ke `#2A1B4D`), muka krem (`#FFF7EE`) dengan chevron mata, hidung oranye (`#FF9F1C`), telinga dalam peach (`#FFC9A3`), dan ekor speech bubble.
- Semua PNG dibuat ulang dari SVG dengan `sharp`: `assets/icon-1024.png`, `assets/icon-512.png`, `assets/icon-192.png`, `assets/icon-128.png` (baru), `assets/icon-64.png`, `assets/favicon-32.png`, `assets/rynn-mascot.png`, `src/media/rynn.png`, dan `assets/rynn-lockup.png` (sumber `assets/rynn-lockup.svg`, horizontal untuk README).
- Varian `assets/icon-light-512.png` dan `assets/icon-accent-512.png` dihapus (tidak dipakai).

### Fitur baru

- `.kpk` / `.fpb` - kelipatan persekutuan terkecil dan faktor persekutuan terbesar (hingga 8 bilangan).
- `.faktor` (alias `.faktorisasi`) - faktorisasi prima.
- `.prima` - cek bilangan prima dengan pembagi terkecil.
- `.palindrom` - cek palindrom (spasi dan tanda baca diabaikan).
- `.anagram` - cek anagram dua teks (pisahkan dengan garis tegak).
- `.diskon` - harga setelah diskon, dengan hitung hemat.
- `.cicilan` - simulasi cicilan anuitas (pokok, bunga-tahunan, tenor).
- `.bmi` - kalkulator BMI standar WHO (bukan diagnosis medis).
- `.jamtidur` - prediksi waktu bangun ideal (3 opsi, siklus 90 menit, +15 menit tertidur).
- `.uuid` - UUID v4 acak (hingga 5 per perintah).
- `.base64` dan `.password` yang sudah ada ikut ditampilkan di menu TOOLS; `.password` sekarang memilih karakter tanpa bias modulo.
- Perintah baru tampil di `.allmenu`, `.edukasimenu`, `.gamemenu`, `.toolsmenu`, dan README.
- `lib/kalkulator.js` - modul matematika murni baru, tercakup 12 tes unit di `test/kalkulator.test.js`.

### Peningkatan

- `.peribahasa` - dari 24 menjadi 44 entri pepatah klasik Indonesia.
- `src/database.js` - kalau berkas database utama dan cadangan `.bak` sama-sama rusak, bot tetap boot dengan database kosong dan error dicatat di log (sebelumnya crash saat startup).
- `lib/function.js` - cek pembaruan tidak lagi melempar kalau `package.json` tidak bisa dibaca.
- `src/message.js` - `buttonParamsJson` yang rusak tidak lagi menggagalkan pengiriman tombol/kartu.

### Audit

- Meninjau alur baca/tulis database, dashboard relay, clone bot, dan parsing JSON di jalur kritis; ditemukan dan diperbaiki empat titik parse tanpa pengaman. Tidak ada kerentanan baru.

## v3.13.0

Rynn v3.13.0 memperkenalkan identitas visual baru dan perbaikan beberapa aspek kode.

### Brand / identitas visual

- **Logo baru** (menggantikan mascot lama sejak rilis ini): ikon kepala kucing bergaya speech bubble krem pada kartu navy gelap. Revisi aset programmatic, semua varian konsisten: `assets/icon-1024.png`, `assets/icon-512.png`, `assets/icon-192.png`, `assets/icon-64.png`, `assets/favicon-32.png`, `assets/icon-light-512.png`, `assets/icon-accent-512.png`, `assets/rynn-lockup.png`.
- `assets/rynn-mascot.png` dan `src/media/rynn.png` diperbarui dengan desain baru (tidak lagi transparan). README menampilkan lockup horizontal.
- `AGENTS.md` diperbarui sesuai aset baru.

### Peningkatan

- `src/auth.js` - penanganan data sesi rusak/korup sekarang kembali `null` daripada menyebabkan crash. Tidak ada perubahan perilaku perintah.
- Audit umum: `npm run check`, `npm test`, CI hijau.

## v3.12.0

Rynn v3.12.0 menambahkan `.peribahasa` (24 pepatah/peribahasa Indonesia) dan memperkaya respons audit.

### Fitur baru

- **`.peribahasa`** - pepatah dan peribahasa Indonesia. Ketik `.peribahasa` untuk acak, `.peribahasa <kata kunci>` untuk cari, `.peribahasa list` untuk lihat daftar.

### Peningkatan data besar-besaran

- Fakta: 440 ke 487 (47 fakta baru)
- Puisi: 85 ke 100 (15 puisi baru)
- Pantun: 110 ke 125 (15 pantun baru)

### Peningkatan

- `.auth` (proses baca tulis data sesi) sekarang menolak data rusak/korup dengan aman (tidak crash, hanya skip). Audit mendeteksi potensi crash saat data sesi tersimpan rusak di database.

## v3.11.0

Rynn v3.11.0 memperkaya data lebih banyak lagi di hampir semua fitur.

### Peningkatan data besar-besaran

- Fakta: 400 ke 440 (40 fakta baru).
- Puisi: 75 ke 85 (10 puisi baru).
- Pantun: 100 ke 110 (10 pantun baru).
- Kuliner: 124 ke 130 (6 entri baru).
- Berjumlah sekitar 1.800 entri data di semua kumpulan.

### Peningkatan

- Daftar yang muncul pada perintah `.suku`, `.kuliner`, `.lagu`, `.wisata`, `.resep` juga bertambah karena data-data baru di atas.

## v3.10.0

Rynn v3.10.0 menambahkan bundle belajar SMA, nama bayi Indonesia, dan memperkaya data di hampir semua fitur.

### Fitur baru

- **`.soal`** - bank soal SMA campuran. Jawaban dengan `.soal a` sampai `.soal d`. Hadiah +25 uang per jawaban benar. `.soal skor` untuk melihat skor.
- **`.soalmtk`**, **`.soalipa`**, **`.soalips`**, **`.soalbindon`**, **`.soalppkn`** - bank soal per mata pelajaran (matematika, IPA, IPS, Bahasa Indonesia, PPKn).
- **`.namabayi`** - nama bayi Indonesia beserta asal dan arti. `.namabayi cowo`, `.namabayi cewe`, `.namabayi cowo artinya rama`.

### Peningkatan data besar-besaran

- Fakta: 330 ke 400, puisi: 65 ke 75, pantun: 62 ke 100.
- Kuliner: 4 item baru (sotokudus, wingkobabad, lumpia, ayamlodho).
- WISATA: 22 destinasi baru.
- WAYANG: 4 tokoh baru.
- HANGMAN: 30 kosakata baru.

### Catatan

- Bank soal berisi jawaban yang disesuaikan dengan kurikulum nasional SMA/sederajat.
- Semua data nama bayi dan asalnya diambil dari referensi umum.

## v3.9.0

Rynn v3.9.0 memperluas konverter mata uang, rumus, konversi, dan memperkaya data besar-besaran.

### Perubahan besar

- **`.kurs`** diperluas menjadi konverter mata uang penuh:
  - Konversi dua arah dengan alias: `.kurs 100 USD IDR`, `.kurs USD IDR 100`, `.kurs 25000 IDR USD` (alias: rupiah, dolar, euro, yen, ringgit, baht, yuan, won, rupee, poundsterling).
  - `.kurs` menampilkan kurs 49 mata uang utama (base USD).
  - `.kurs list` menampilkan semua kode mata uang (~160).
  - Setiap konversi menampilkan kurs satuan dan waktu pembaruan dari server.
- **`.rumus`** diperluas menjadi 15 kategori (tambahan: basis/sistem bilangan, biologi, termodinamika), total sekitar 130+ rumus.
- **`.konversi`** diperluas: daya (watt, kw, hp, pk), frekuensi (hz, khz, mhz, ghz), sudut (derajat, rad, grad). Total 13 kelompok satuan.
- **`.hangman`** diperluas dari 200 ke 300 kosakata.
- **Data** diperluas: fakta 330 ke 359, puisi 55 ke 65, pantun 62 ke 82, kuliner 111 ke 124, resep 71 ke 83, wisata 93 ke 100 (total lebih dari 1.500 entri data).
- **Audit**: semua fitur `.kurs`, `.konversi`, `.rumus` diverifikasi berjalan; `npm run check`, `npm test`, CI hijau.

### Catatan

- Kurs mata uang memakai open.er-api.com (diperbarui harian, tanpa API key). Angka kurs bisa berbeda dengan kurs bank.

## v3.8.0

Rynn v3.8.0 menambahkan opsi `random`, perintah `.lagudaerah` (ganti dari `.lagu`), rumus dan konversi yang jauh lebih lengkap, planet diperluas (planet kerdil dan exoplanet), serta menu EDUKASI yang lebih ringkas.

### Yang ditambah

- **`.lagudaerah`** (alias `.lagu`) - nama perintah diganti supaya lebih spesifik.
- **Opsi `random`** untuk .suku, .kuliner, .resep, .wayang, .wisata, .lagudaerah, .negara, .ibukota, .unsur, .planet, .provinsi, .rumus (contoh: `.suku random`, `.planet random`).
- **`.rumus`** diperluas menjadi 12 kategori (tambahan: peluang, matriks, vektor, kalkulus), total sekitar 110+ rumus.
- **`.konversi`** diperluas: kecepatan (mps, kmh, mph, knot), energi (j, kj, kalori, kkal, kwh), tekanan (pa, kpa, bar, atm, mmhg, psi), data digital (b, kb, mb, gb, tb, bit), waktu (s, detik, menit, jam, hari, minggu, bulan, tahun).
- **`.planet`** diperluas menjadi 21 entri: 8 planet tata surya, 5 planet kerdil (pluto, ceres, eris, makemake, haumea), 8 exoplanet terkenal (proxima, trappist-1e, kepler-186f, kepler-452b, 51 pegasi b, HD 209458 b, K2-18 b, TOI-700 d).
- **Data** diperluas: fakta 277 ke 330, kuliner 89 ke 111, resep 53 ke 71, wisata 81 ke 93, wayang 43 ke 48, (total lebih dari 1.300 entri data).

### Peningkatan

- **Menu EDUKASI**: keterangan dalam kurung dihilangkan (sesuai permintaan), footer GAME-EDUKASI dirapikan di kedua menu.
- **`.rumus`** dan **`.konversi`** kini mencantumkan daftar satuan/kategori yang lengkap di pesan bantuan.
- **README** diperbarui.

### Catatan

- Exoplanet: jarak adalah perkiraan tahun cahaya, diameter perkiraan. Momen penemuan: 1995 untuk 51 Pegasi b (exoplanet pertama yang ditemukan mengelilingi bintang mirip Matahari).

## v3.7.0

Rynn v3.7.0 fokus pada memperkaya data (lebih dari 1.300 entri data Indonesia dan dunia) dan memudahkan update di Termux lewat perintah `.update`.

### Peningkatan besar

- **Data diperluas masif**: fakta 277, puisi 55, pantun 62, suku 61, kuliner 89, resep 53, lagu daerah 28, wisata 81, tokoh wayang 43, provinsi 38 (ditambah field `Kota besar`), negara 181 (146 + 35), unsur 118 (tabel periodik lengkap), kata hangman 200.
- **`.provinsi`** kini menampilkan `Kota besar` selain ibukota, gubernur, penduduk, suku, bahasa, lagu daerah, rumah adat, kuliner, wisata, dan khas provinsi.

### Perbaikan perintah `.update`

- Termux sekarang memakai `npm install --omit=dev` (bukan yarn yang sering tidak terpasang). Dependensi hanya dipasang ulang jika memang berubah.
- `.update` menunggu update selesai, lalu membalas hasilnya, dan **bot memulai ulang otomatis** jika dijalankan lewat `npm start` (start.js), tanpa perlu instalasi ulang. Backup otomatis dibuat sebelum update dengan rollback jika gagal.

### Catatan

- Angka populasi negara dibulatkan (estimasi Bank Dunia 2023) dan diberi tanda ±.
- Data provinsi: penduduk dibulatkan (Sensus 2020); gubernur hanya diisi untuk yang diyakini menang Pilkada 2024.

## v3.6.0

Rynn v3.6.0 menambahkan perintah dunia & sains, teks, dan game hangman. Semua berjalan lokal tanpa API eksternal.

### Fitur baru

- **`.ibukota`** - ibukota sekitar 150 negara (`.ibukota jepang`).
- **`.negara`** - info negara: ibukota, mata uang, benua, penduduk (dibulatkan, estimasi Bank Dunia 2023) (`.negara jepang`).
- **`.unsur`** - tabel periodik mini, sekitar 80 unsur (nama atau simbol: `.unsur emas` atau `.unsur au`).
- **`.planet`** - info 8 planet tata surya (`.planet mars`).
- **`.balik`** - teks dibalik (`.balik halo`).
- **`.hitungkata`** - statistik teks: jumlah kata, karakter (dengan/tanpa spasi), kalimat (`.hitungkata halo dunia`).
- **`.warna`** - warna acak dalam HEX, RGB, dan HSL.
- **`.hangman`** - tebak kata Indonesia, 6 nyawa, hadiah 100 uang (alias `.gantung`).
- **`.rumus`** diperluas: kategori statistika, trigonometri, aljabar, dan geometri lanjutan.

### Peningkatan

- Kategori **EDUKASI** berisi perintah dunia & sains; `.warna` masuk FUN, `.hangman` masuk GAME.
- `.edukasimenu` diperluas mencakup semua perintah edukasi.
- **README** mencatat perintah-perintah baru di tabel fitur dan perintah populer.

### Catatan

- Populasi negara dibulatkan dari estimasi Bank Dunia 2023 dan diberi tanda ±. Angka bisa berubah seiring waktu.
- Data tabel periodik dan planet adalah data textbook umum.

## v3.5.0

Rynn v3.5.0 menambahkan lebih dari 20 perintah baru, mayoritas edukasi, budaya Indonesia, konversi, dan MBTI. Mayoritas berjalan lokal tanpa API eksternal.

### Fitur baru

- **`.provinsi`** - info 38 provinsi Indonesia: ibukota, gubernur (Pilkada 2024, hanya yang diyakini), penduduk (Sensus 2020, dibulatkan), suku, bahasa, lagu daerah, rumah adat, kuliner khas, wisata.
- **`.mbti`** - tes kepribadian MBTI, 16 pertanyaan (4 per sumbu). Deskripsi 16 tipe. Hasil tersimpan di db user.
- **`.wayang`** - info tokoh wayang Indonesia.
- **`.lagu`** - daftar lagu daerah + daerah asal.
- **`.wisata`** - 40 destinasi wisata Indonesia.
- **`.resep`** - 22 resep sederhana masakan Indonesia.
- **`.fakta`** - sekitar 100 fakta menarik.
- **`.puisi`** - puisi pendek orisinal.
- **`.pantun`** - diperluas dari 5 menjadi 20.
- **`.suku`** - diperluas dari 15 menjadi lebih dari 30 suku.
- **`.kuliner`** - diperluas dari 12 menjadi lebih dari 40 kuliner.
- **`.umur`** - kalkulator umur + hitung mundur ulang tahun berikutnya.
- **`.terbilang`** - angka ke kata Indonesia (sampai triliun).
- **`.roman`** - konversi angka Arab dan Romawi dua arah.
- **`.konversi`** - konversi panjang, berat, suhu, luas, volume.
- **`.morse`** - encode/decode kode Morse.
- **`.binary`** - encode/decode binary.
- **`.hex`** - encode/decode hex.
- **`.rot13`** - cipher ROT13.
- **`.angkaacak`** - angka acak dalam rentang (`.angkaacak 1-100`).
- **`.pilih`** - random choice picker (`.pilih kopi | teh | susu`).
- **`.zodiak`** - zodiak + elemen dan rentang tanggal.
- **`.lirik`** - lirik lagu lewat Naze API (`.lirik Pamungkas - To The Bone`).

### Peningkatan

- Kategori **EDUKASI** di menu berisi semua perintah edukasi baru; perintah `.pilih` dan `.angkaacak` masuk kategori FUN.
- `.suku`, `.kuliner`, `.pantun` memakai data terpusat yang lebih besar (`lib/data-indonesia.js`, `lib/data-umum.js`).
- **README** mencatat perintah-perintah baru di tabel fitur dan perintah populer.

### Catatan

- Data provinsi: penduduk dibulatkan dari Sensus Penduduk 2020; gubernur hanya diisi untuk provinsi yang diyakini menang Pilkada 2024, sisanya diisi jujur "data belum tersedia".
- Endpoint Naze `/ai/sunora` (lagu AI) dan `/tools/ocr` (ocr) tidak dirilis karena tidak berfungsi dengan key yang dipakai. `/ai/zonerai/txt2img` (gambar) tidak dirilis karena menuntut akses VIP. Lirik lagu (`/music/lyrics`) sudah diverifikasi dan disertakan.

## v3.4.0

Rynn v3.4.0 menambahkan perintah edukasi dan permainan, semuanya bisa dipakai tanpa API eksternal, kecuali `.hitung` yang memakai Naze API.

### Fitur baru

- **`.quiz`** - kuis pengetahuan umum pilihan ganda. Hadiah 50 uang per jawaban benar. `.quiz` untuk soal baru, `.quiz a` (sampai `d`) untuk menjawab, `.quiz skor` untuk melihat skor.
- **`.team <n>`** (alias `.tim`) - bagi anggota grup menjadi 2-8 tim secara acak.
- **`.pair`** (alias `.pasangan`) - pasangan acak dua anggota grup, cocok untuk games.
- **`.rumus`** - rumus matematika, fisika, kimia, dan Bahasa Indonesia (`.rumus matematika`).
- **`.hitung`** - evaluasi soal matematika lewat Naze API (contoh: `.hitung (2+3)*4`).
- **`.hitungmundur`** (alias `.countdown`) - hitung mundur N hari ke depan atau menuju tanggal tertentu (contoh: `.hitungmundur 30`, `.hitungmundur 2026-12-25`).
- **`.suku`** - info singkat 15 suku Nusantara (`.suku jawa`).
- **`.kuliner`** - info 12 kuliner khas Indonesia (`.kuliner rendang`).
- **`.edukasimenu`** - menu perintah edukasi.

### Peningkatan

- **Menu utama**: kategori `EDUKASI` baru berisi `.rumus`, `.hitung`, `.suku`, `.kuliner`, `.hitungmundur`. Perintah `.quiz`, `.team`, `.pair` masuk kategori GAME.
- **README** mencatat perintah-perintah baru di tabel fitur dan perintah populer.

### Catatan

- Naze menyediakan endpoint `ocr`, `zonerai txt2img`, dan `sunora`, tetapi ketiganya tidak disertakan di rilis ini: ocr mengembalikan error 500 di sisi penyedia, txt2img menuntut akses VIP, dan sunora gagal menghasilkan lagu dengan key yang dipakai.

## v3.3.0

Rynn v3.3.0 menambahkan perintah utility dan hiburan tanpa API eksternal, memperketat ownership command, dan memperbaiki bug kecil.

### Fitur baru

- **`.cal`** - tampilkan kalender bulan berjalan (atau `.cal 12 2026`).
- **`.password`** - generate password acak (`.password 16`).
- **`.b64`** - encode/decode base64 (`.b64 encode teks`, `.b64 decode aGFsbw==`).
- **`.pantun`** - pantun acak.
- **`.admins`** - daftar admin grup.
- **`.saldo`** - cek saldo limit, uang, dan status (free/premium).
- **`.kickall confirm`** - keluarkan semua anggota non-admin dalam grup (owner, dengan konfirmasi eksplisit).

### Perbaikan bug

- **`totalfitur`** dihitung dari `case "` (sebelumnya `case '` yang tidak pernah cocok).
- **`setbio`** memperbaiki referensi variabel yang salah.
- **Menu**: hapus `txt2img` dari semua menu karena command tidak tersedia.
- **`donasi`** menampilkan opsi dukungan: GitHub Sponsors, Saweria, Sociabuzz, dan Bagibagi.

### Peningkatan

- **Menu yang lebih jelas**: daftar perintah baru `.remind`, `.note`, `.poll`, `.gempa`, `.kurs`, `.stats` sekarang muncul di menu utama.
- **README** mencatat perintah-perintah baru di tabel fitur dan perintah populer.

## v3.2.0

Rynn v3.2.0 menambahkan pengingat, catatan pribadi, polling, dan perintah informasi.

### Fitur baru

- **`.remind`** - pengingat pribadi: `.remind 30m teks`, `.remind 07:30 teks`, `.remind besok 07:00 teks`, `.remind 2026-12-01 07:00 teks`, `.remind setiap 07:00 teks`. Lihat daftar dengan `.remind`, hapus dengan `.reminddel <nomor>`. Bot mengirim pesan reminder di waktu yang dijadwalkan; reminder `setiap` berjalan harian.
- **`.note`** - catatan pribadi per pengguna: `.note teks`, `.notes`, `.notedel <nomor>`.
- **`.poll`** - polling native WhatsApp (grup): `.poll "Judul" opsi1 | opsi2 | opsi3`.
- **`.stats`** - statistik bot untuk owner: versi, uptime, memori, pengguna/grup/premium/sewa, total perintah dipakai, top 5 perintah.
- **`.gempa`** - gempa terkini BMKG (tanggal, magnitudo, wilayah, kedalaman, potensi tsunami).
- **`.kurs`** - kurs mata uang: tanpa argumen (menu ringkas), atau `.kurs USD IDR 1`.

### Peningkatan

- **Persistensi data baru.** `global.db` kini menyimpan `reminders` dan `notes` (ikut tersimpan ke database lokal/remote).
- **Checker reminder setiap menit** di `index.js` yang mengirim pesan saat waktunya tiba.

## v3.1.1

Rynn v3.1.1 stabil mencakup perbaikan bug fungsi inti, pengetatan privilege command, dan redaksi key di log/error.

### Perbaikan bug

- **KuisMath tidak pernah berakhir.** Timer dan penghapusan sesi diperbaiki; soal kausal dihentikan dengan benar.
- **Family 100.** Jawaban salah sekarang ditolak ("Jawaban Salah!"), bukan diam-diam diterima.
- **tebakbom.** Regex tebakan angka dibatasi 1-10 dengan benar.
- **Backup database dan sesi rusak total** saat memakai `global.tempatDB` yang tidak ada; sekarang memakai `global.database.path` dan mendukung database remote.
- **Board/Chess image tidak pernah muncul.** URL eksternal di-fetch langsung, bukan dirutekan lewat Naze API (di mana URL jadi `naze.dev/api/v1/https://...`).
- **fetchApi tanpa timeout** bisa menggantung selamanya. Sekarang 60 detik.
- **`getsession`/`deletesession`/`backup session`** mengikuti folder sesi yang dikonfigurasi (`global.database.path`), bukan hardcoded `./rynn-session`.

### Perbaikan keamanan

- **Privilege escape.** `delmsg`/`deletemsg` sekarang owner-only; `delcmd` hanya bisa dihapus oleh pembuat atau owner; `listblock` dan `.speedtest` diberi gate owner.
- **API key tidak lagi bocor** ke owner lewat pesan error dan tidak di-log mentah (redaksi `apikey`, `nz-` dan `nsk_`).

### Peningkatan

- **Cakupan test.** 11 unit test awal untuk `lib/function.js` (URL, anti-spam, similarity, compress/decompress); `npm test` hijau dan dijalankan CI.
- **CI** sekarang menjalankan `npm test` setelah `npm run check`.

## v3.1.0

Rynn v3.1.0 menambahkan wizard setup pertama langsung di WhatsApp, ikon mascot baru, dan dokumentasi lengkap dari instalasi sampai operasi.

### Fitur baru

- **Wizard setup pertama.** Saat pairing baru, owner menerima panduan setup langsung di WhatsApp: nama author, nama bot, nama paket stiker, nomor owner, Naze API key (wajib), dan Neosantara AI key (opsional). Semua langkah bisa di-`skip` memakai bawaan kecuali Naze API key. Setelah selesai, bot siap dipakai dan wizard bisa diulang kapan pun dengan `.setupbot`.
- **Ikon mascot Rynn.** Logo mascot transparan (`assets/rynn-mascot.png`) dipakai di README dan thumbnail bot.

### Peningkatan

- **Dokumentasi lengkap.** README dari instalasi (termasuk Termux) sampai operasi harian, daftar perintah populer, tabel pemecahan masalah, dan bagian Author yang center.
- **Bahasa Indonesia menyeluruh.** Seluruh project (kode, pesan UI, dokumen, release notes, metadata repo) hanya berbahasa Indonesia.
- **Dockerfile non-root.** Container berjalan sebagai user `node`, dengan direktori runtime (`database/`, `backup/`, `rynn-session/`) yang dimiliki user node.
- **Pesan gagal download lebih jelas** untuk ytmp3/ytmp4, Instagram, TikTok (termasuk audio), dan Facebook, plus tag `[ytmp3]`, `[instagram]`, `[tiktok]`, `[facebook]` di console.

### Perbaikan bug

- **install.sh tidak berhenti lagi di lingkungan tanpa root.** Deteksi sudo diuji dulu (`sudo -v`); bila tidak tersedia, script tetap jalan tanpa hak admin, PM2 dan pendaftaran command `rynn` bersifat opsional, dan pemasangan dependensi sistem dilewati dengan petunjuk yang jelas bila tidak ada hak superuser.
- **Bot tidak bisa menulis `database/` di image.** Direktori runtime (`database/`, `rynn-session/`, `backup/`) di dalam image kini dimiliki user node, sehingga bot berjalan normal sebagai user non-root.

## v3.0.1

Rynn v3.0.1 membuat bot bisa di-install dan dijalankan di Termux (Android) dan memperbaiki banner CLI.

### Peningkatan

- **Dukungan Termux.** `@napi-rs/canvas` kini menjadi optional dependency, sehingga `npm install` tidak lagi gagal di perangkat tanpa prebuilt binary atau system library; render gambar otomatis fallback ke PureImage. Jalur installer Termux memakai `pkg` + `npm install`, README memuat panduan setup Termux (Android), dan installer tetap berjalan di Termux.

### Perbaikan bug

- **Banner art CLI.** Memperbaiki banner art yang rusak dan karakter nyasar yang tampil di banner startup CLI.

## v3.0.0

RynnBot v3.0.0 dibangun ulang di atas codebase upstream terbaru dan dirancang ulang sebagai proyek Rynn: identitas dipindahkan sepenuhnya ke Rynn/Nekonaruu, secret dipindahkan ke `.env`, dan dokumentasi kini berbahasa Indonesia.

### Perubahan besar

- **Nama file command handler berubah.** `naze.js` kini `handler.js`, mengikuti tata letak upstream. Fork yang membawa perubahan custom harus rebase manual.
- **API key hanya hidup di `.env`.** `settings.js` tidak lagi menyimpan key literal maupun fallback hardcoded. Pindahkan `NAZE_API_KEY` dan `NEOSANTARA_API_KEY` ke `.env` (copy `.env.example`). `rynn setup` dan `.setapikey` menulis ke `.env`, bukan `settings.js`.
- **Self-update menunjuk repo ini.** Perintah `.update` bawaan kini mengunduh `nekonaru/rynnbot` (branch main), bukan repositori upstream Hitori.
- **Dashboard dan remote exec mati secara default.** Set `DASHBOARD_ENABLED=true` untuk connect ke relay dashboard dan `ALLOW_REMOTE_EXEC=true` untuk mengaktifkan endpoint remote exec. Admin key tidak lagi memakai fallback konstan yang lemah.

### Peningkatan

- **Sejalan dengan upstream.** Sinkron dengan upstream terbaru: parser/serializer pesan yang ditulis ulang, CloneBot sub-bot, interactive messages, lid-to-pn mapping, bounded LID cache, penanganan SSL yang lebih aman.
- **Verifikasi TLS aktif secara default.** Pipeline fetch tidak lagi mematikan verifikasi sertifikat; set `ALLOW_INSECURE_TLS=true` untuk opt-out dengan peringatan keras.
- **Penanganan key diperketat.** Tidak ada key di `settings.js`, `.env.example`, atau jalur CLI; `.setapikey` men-mask key di reply-nya; wizard setup tidak lagi menulis key placeholder ke `.env`.
- **Checks dan CI.** Baru: `npm run check` (syntax check setiap `.js` + scan key bocor), workflow GitHub Actions (`npm ci`, `npm run check`, `npm audit` advisory), dan `package-lock.json` yang ter-commit; Dockerfile dan Procfile kini memakai `npm ci`.
- **Dokumen dibangun ulang.** README dan CHANGELOG kini satu bahasa (Indonesia); `SECURITY.md` (kebijakan pelaporan) dan `AGENTS.md` (panduan project) baru.

### Perbaikan bug

- **URL update di-pin.** Auto-update mengarah ke repositori upstream, yang akan diam-diam mengganti identitas dan menimpa kode Rynn; kini mengarah ke `nekonaru/rynnbot`.
- **Jalur update tidak aman.** Download update tidak lagi melewati verifikasi TLS.
- **Kebocoran placeholder.** `.env.example` tidak lagi memuat key yang ter-commit di rilis sebelumnya; perilaku memperlakukan key yang terekspos sebagai bocor kini didokumentasikan.
