// Panduan gaya bahasa v47. Saran lokal, bukan data faktual.

const GAYA = {
	formal: { ciri: "Kalimat lengkap, sapaan baku, tanpa singkatan santai.", contoh: "Mohon berkenan meninjau dokumen berikut.", hindari: "kata slang, emoji berlebihan, singkatan tidak baku" },
	santai: { ciri: "Kalimat pendek, sapaan akrab, boleh singkat.", contoh: "Nih dokumennya, tolong dicek ya.", hindari: "istilah teknis tanpa penjelasan" },
	jurnalistik: { ciri: "Kalimat aktif, siapa dan apa di depan, sumber jelas.", contoh: "Pemerintah menetapkan aturan baru pada Senin.", hindari: "opini tanpa label, kalimat pasif berlebihan" },
	iklan: { ciri: "Manfaat dulu, lalu bukti, lalu ajakan.", contoh: "Hemat satu jam sehari. Coba fiturnya sekarang.", hindari: "klaim tanpa bukti, janji berlebihan" },
	akademik: { ciri: "Istilah tepat, argumen bertahap, rujukan jelas.", contoh: "Data ini menunjukkan kenaikan yang signifikan.", hindari: "klaim tanpa rujukan, bahasa emosional" },
	naratif: { ciri: "Adegan, detail indra, alur sebab akibat.", contoh: "Hujan turun saat ia membuka pintu.", hindari: "ringkasan yang mematikan adegan" },
	humor: { ciri: "Kejutan, kontras, dan timing.", contoh: "Rapat jam 8 pagi: ide terbaik adalah tidur.", hindari: "lelucon yang menyerang orang" },
	teknis: { ciri: "Langkah bernomor, perintah pasti, contoh input dan output.", contoh: "Jalankan npm test, lalu baca kode keluar.", hindari: "istilah tanpa definisi" },
};

export function daftarGaya() {
	return Object.keys(GAYA);
}

export function jalankan(command, text) {
	const aksi = String(command || "").toLowerCase().replace(/^gaya/, "");
	if (!aksi) return `*Gaya Bahasa*\n\nAksi: ${daftarGaya().join(", ")}\n\nContoh: .gaya formal\nTeks yang ingin diperiksa.`;
	if (!GAYA[aksi]) return `Aksi gaya tidak dikenal. Pilihan: ${daftarGaya().join(", ")}`;
	const g = GAYA[aksi];
	const contoh = String(text || "").trim();
	return `*Gaya ${aksi}*\n\nCiri: ${g.ciri}\nContoh: "${g.contoh}"\nHindari: ${g.hindari}${contoh ? `\n\nTeksmu (${contoh.split(/\s+/).length} kata): ${contoh.slice(0, 300)}` : ""}`;
}
