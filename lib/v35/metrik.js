// Metrik ringan v35. Menyimpan hitungan dan durasi tanpa isi pesan atau kunci.
// Buffer dibatasi agar tidak tumbuh tanpa henti pada bot jangka panjang.

const BATAS = 200;

let deretan = [];

export function catatMetrik(nama = "respons", durasiMs = 0) {
	const label = String(nama || "respons").slice(0, 32).toLowerCase();
	const durasi = Number.isFinite(durasiMs) && durasiMs >= 0 ? durasiMs : 0;
	deretan.push({ nama: label, durasi, at: Date.now() });
	if (deretan.length > BATAS) deretan = deretan.slice(-BATAS);
	return deretan.length;
}

export function ringkasMetrik() {
	if (!deretan.length) return { total: 0, perNama: {}, durasiRataMs: 0, batas: BATAS };
	const perNama = {};
	let totalDurasi = 0;
	for (const entri of deretan) {
		perNama[entri.nama] = (perNama[entri.nama] || 0) + 1;
		totalDurasi += entri.durasi;
	}
	return {
		total: deretan.length,
		perNama,
		durasiRataMs: Math.round((totalDurasi / deretan.length) * 1000) / 1000,
		batas: BATAS,
	};
}

export function bersihkanMetrik() {
	deretan = [];
	return 0;
}
