// Kerangka tulisan v47. Templat lokal, bukan hasil AI.

const KERANGKA = {
	esai: ["Judul dan tesis", "Latar belakang singkat", "Argumen 1 dengan bukti", "Argumen 2 dengan bukti", "Bantahan dan jawaban", "Kesimpulan yang menguatkan tesis"],
	berita: ["Kepala berita", "Terasha: siapa, apa, kapan, di mana", "Detail dan konteks", "Kutipan sumber", "Data pendukung", "Penutup atau tindak lanjut"],
	cerpen: ["Pembuka dan suasana", "Tokoh dan keinginan", "Konflik muncul", "Puncak masalah", "Penyelesaian", "Penutup dengan citra"],
	pidato: ["Salam dan sapaan", "Pernyataan tujuan", "Poin utama 1", "Poin utama 2", "Ajakan", "Penutup dan terima kasih"],
	proposal: ["Ringkasan", "Latar belakang", "Tujuan dan manfaat", "Metode", "Anggaran", "Jadwal", "Penutup"],
	skripsi: ["Judul", "Latar belakang", "Rumusan masalah", "Tujuan", "Tinjauan pustaka", "Metode", "Hasil dan pembahasan", "Kesimpulan"],
	caption: ["Kait 1 baris", "Nilai atau manfaat", "Detail singkat", "Ajakan bertindak", "Tagar relevan"],
	email: ["Subjek jelas", "Sapaan", "Maksud dalam 1 kalimat", "Detail atau lampiran", "Permintaan atau tindakan", "Penutup dan tandatangan"],
};

export function daftarKerangka() {
	return Object.keys(KERANGKA);
}

export function jalankan(command, text) {
	const aksi = String(command || "").toLowerCase().replace(/^kerangka/, "");
	if (!aksi) return `*Kerangka*\n\nAksi: ${daftarKerangka().join(", ")}\n\nContoh: .kerangka esai\ntopik`;
	if (!KERANGKA[aksi]) return `Aksi kerangka tidak dikenal. Pilihan: ${daftarKerangka().join(", ")}`;
	const topik = String(text || "").trim();
	return `*Kerangka ${aksi}*${topik ? `: ${topik.slice(0, 80)}` : ""}\n\n${KERANGKA[aksi].map((x, i) => `${i + 1}. ${x}`).join("\n")}\n\nTips: satu bagian satu ide utama. Isi bukti dan angka sebelum menulis kesimpulan.`;
}
