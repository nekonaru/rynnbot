// Audit v51. Menjaga perbaikan bug tidak kembali.

import fs from "fs";

const masalah = [];
const baca = (f) => fs.readFileSync(f, "utf8");
const harus = (berkas, pola, pesan) => {
	if (!pola.test(baca(berkas))) masalah.push(`${berkas}: ${pesan}`);
};

harus("lib/v50/dev.js", /maksimal 400 baris per sisi/, "diff tidak dibatasi");
harus("lib/v50/zip.js", /uncompressedSize.*1000000/s, "ekstrak zip tanpa batas ukuran");
harus("lib/v50/kompresi.js", /maxOutputLength: 1000000/, "gunzip tanpa batas keluaran");
harus("lib/command-registry.js", /RYNN_DEV !== "1" \|\| sekarang - _versiCek < 1000/, "statSync registry tidak di-throttle");
harus("lib/v35/cache.js", /RYNN_DEV !== "1" \|\| sekarang - _versiCek < 1000/, "statSync cache tidak di-throttle");
harus("lib/v40/warung.js", /bonusIklan.*iklanSampai/s, "iklan warung tidak berpengaruh");
harus("lib/v48/perluasan.js", /function eksekusiOrder/, "order saham tidak dieksekusi");
harus("lib/v40/kuis-data.js", /Nasigoreng|judul = ambilNama/, "jawaban resep tidak memakai judul");
harus("lib/v40/kuis-data.js", /Negara apa yang memakai mata uang \$\{v\.matauang\}\?`/, "kuis mata uang masih membocorkan contoh");
harus("lib/v40/kuis-data.js", /!normalisasi\(v\.ibukota\)\.includes\(normalisasi\(n\)\)/, "kuis negara bisa membocorkan nama");
harus("lib/v48/perluasan.js", /k\.catatan\.slice\(-200\)/, "impor kas tidak dibatasi");
harus("lib/v47/perluasan.js", /Opsi poll maksimal 10/, "opsi poll klub tidak dibatasi");
harus("src/setup-wizard.js", /export function setupState/, "helper state setup tidak ada");
harus("handler.js", /setupState\(sender\)/, "handler belum memakai helper state setup");
harus("lib/v48/pdf.js", /\\xA0-\\xFF/, "PDF tidak menyaring karakter non-Latin1");
harus("lib/v50/astronomi.js", /juta.*1000000/s, "astronomi tidak memahami juta");
harus("lib/v50/perjalanan.js", /if \(!t\) return "Format: \.perjalanan anggaran/, "anggaran kosong tidak divalidasi");
harus("lib/v48/gambar.js", /Posisi crop di luar gambar/, "crop tidak divalidasi");
if (/metadata-case\.json tidak konsisten/.test(baca("lib/command-registry.js"))) masalah.push("peringatan metadata mati masih ada");

console.log(JSON.stringify({ masalah }, null, 2));
if (masalah.length) process.exit(1);
