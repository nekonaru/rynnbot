// Metrik perintah v55. Mencatat hasil tiap perintah tanpa isi pesan atau kunci.
// Dipakai pembungkus switch di handler.js dan diringkas pada .sistemawal.

const MAKS_PERINTAH = 500;
const MAKS_NAMA = 40;

const perPerintah = new Map();
let total = 0;
let sukses = 0;
let gagal = 0;
let totalDurasiMs = 0;
let durasiMaksMs = 0;

export function namaPerintahBersih(teks) {
	const nama = String(teks || "")
		.toLowerCase()
		.trim()
		.replace(/^\./, "")
		.replace(/[^a-z0-9_]/g, "")
		.slice(0, MAKS_NAMA);
	return nama || null;
}

export function catatHasilPerintah(namaRaw, { ok = true, durasiMs = 0, galat = "" } = {}) {
	const nama = namaPerintahBersih(namaRaw);
	if (!nama) return null;
	const durasi = Number.isFinite(durasiMs) && durasiMs > 0 ? Math.round(durasiMs) : 0;
	let entri = perPerintah.get(nama);
	if (!entri) {
		if (perPerintah.size >= MAKS_PERINTAH) perPerintah.delete(perPerintah.keys().next().value);
		entri = { sukses: 0, gagal: 0, durasiTotalMs: 0, durasiMaksMs: 0, galatTerakhir: "" };
		perPerintah.set(nama, entri);
	}
	if (ok) entri.sukses++;
	else {
		entri.gagal++;
		entri.galatTerakhir = String(galat || "").slice(0, 120);
	}
	entri.durasiTotalMs += durasi;
	entri.durasiMaksMs = Math.max(entri.durasiMaksMs, durasi);
	total++;
	if (ok) sukses++;
	else gagal++;
	totalDurasiMs += durasi;
	durasiMaksMs = Math.max(durasiMaksMs, durasi);
	return entri;
}

export function ringkasMetrikPerintah(maksTampil = 5) {
	const semua = [...perPerintah.entries()];
	const terbanyakGagal = semua
		.filter(([, e]) => e.gagal > 0)
		.sort((a, b) => b[1].gagal - a[1].gagal)
		.slice(0, maksTampil)
		.map(([nama, e]) => ({ nama, gagal: e.gagal, galatTerakhir: e.galatTerakhir }));
	return {
		total,
		sukses,
		gagal,
		perintahTerpantau: perPerintah.size,
		durasiRataMs: total ? Math.round(totalDurasiMs / total) : 0,
		durasiMaksMs,
		terbanyakGagal,
	};
}

export function resetMetrikPerintah() {
	perPerintah.clear();
	total = 0;
	sukses = 0;
	gagal = 0;
	totalDurasiMs = 0;
	durasiMaksMs = 0;
}

// Pesan balasan singkat saat perintah gagal. Tanpa stack trace dan tanpa isi pesan.
export function pesanGagalPerintah(namaRaw) {
	const nama = namaPerintahBersih(namaRaw);
	return nama ? `Perintah .${nama} gagal dijalankan. Silakan coba lagi nanti.` : "Perintah gagal dijalankan. Silakan coba lagi nanti.";
}
