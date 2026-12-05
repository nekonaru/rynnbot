// Utilitas tanggal v40. Semua hitungan memakai UTC agar tidak bergeser oleh zona waktu.

const HARI = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
const BULAN = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];

function parseTanggal(teks) {
	const s = String(teks || "").trim();
	let y, m, d;
	let cocok = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
	if (cocok) [y, m, d] = [Number(cocok[1]), Number(cocok[2]), Number(cocok[3])];
	else {
		cocok = s.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/);
		if (!cocok) return null;
		[d, m, y] = [Number(cocok[1]), Number(cocok[2]), Number(cocok[3])];
	}
	const t = new Date(Date.UTC(y, m - 1, d));
	if (t.getUTCFullYear() !== y || t.getUTCMonth() !== m - 1 || t.getUTCDate() !== d) return null;
	return t;
}

function format(t) {
	return `${String(t.getUTCDate()).padStart(2, "0")}/${String(t.getUTCMonth() + 1).padStart(2, "0")}/${t.getUTCFullYear()}`;
}

function pekanIso(t) {
	const d = new Date(Date.UTC(t.getUTCFullYear(), t.getUTCMonth(), t.getUTCDate()));
	const hari = d.getUTCDay() || 7;
	d.setUTCDate(d.getUTCDate() + 4 - hari);
	const awal = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
	return Math.ceil(((d - awal) / 86400000 + 1) / 7);
}

const CONTOH = {
	pekan: "tanggal pekan 2026-01-01",
	harikerja: "tanggal harikerja 2026-01-01",
	ultah: "tanggal ultah 1995-08-17",
	hari: "tanggal hari 2026-01-01",
	bulan: "tanggal bulan 2026-02-10",
	cuti: "tanggal cuti 2026-01-01 5",
};

export function daftarTanggal() {
	return Object.keys(CONTOH);
}

export function jalankan(command, text) {
	const aksi = String(command || "").toLowerCase().replace(/^tanggal/, "");
	if (!aksi) return `*Tanggal*\n\nAksi: ${daftarTanggal().join(", ")}\n\nKetik .tanggal <aksi> <tanggal>\nFormat tanggal: YYYY-MM-DD atau DD-MM-YYYY\nContoh: .${CONTOH.hari}`;
	const bagian = String(text || "").trim().split(/\s+/).filter(Boolean);
	const t = parseTanggal(bagian[0]);
	if (!CONTOH[aksi]) return `Aksi tanggal tidak dikenal. Pilihan: ${daftarTanggal().join(", ")}`;
	if (!t) return `Tanggal tidak valid. Contoh: .${CONTOH[aksi] || CONTOH.hari}`;
	if (aksi === "pekan") return `${format(t)} adalah pekan ke-${pekanIso(t)} (ISO).`;
	if (aksi === "harikerja") {
		const h = t.getUTCDay();
		const kerja = h !== 0 && h !== 6;
		return `${format(t)} adalah hari ${HARI[h]} (${kerja ? "hari kerja" : "akhir pekan"}).`;
	}
	if (aksi === "hari") return `${format(t)} adalah hari ${HARI[t.getUTCDay()]}.`;
	if (aksi === "bulan") {
		const jumlah = new Date(Date.UTC(t.getUTCFullYear(), t.getUTCMonth() + 1, 0)).getUTCDate();
		return `${format(t)} berada di bulan ${BULAN[t.getUTCMonth()]} ${t.getUTCFullYear()} (${jumlah} hari).`;
	}
	if (aksi === "ultah") {
		const sekarang = new Date();
		const hariIni = new Date(Date.UTC(sekarang.getUTCFullYear(), sekarang.getUTCMonth(), sekarang.getUTCDate()));
		let umur = hariIni.getUTCFullYear() - t.getUTCFullYear();
		let berikut = new Date(Date.UTC(hariIni.getUTCFullYear(), t.getUTCMonth(), t.getUTCDate()));
		if (berikut < hariIni) {
			berikut = new Date(Date.UTC(hariIni.getUTCFullYear() + 1, t.getUTCMonth(), t.getUTCDate()));
		} else if (berikut.getUTCFullYear() === hariIni.getUTCFullYear() && hariIni.getUTCFullYear() === t.getUTCFullYear()) {
			umur = 0;
		}
		if (new Date(Date.UTC(hariIni.getUTCFullYear(), t.getUTCMonth(), t.getUTCDate())) > hariIni) umur--;
		const sisa = Math.ceil((berikut - hariIni) / 86400000);
		return `Lahir ${format(t)}. Umur ${umur} tahun. Ulang tahun berikutnya ${format(berikut)} (${sisa} hari lagi).`;
	}
	if (aksi === "cuti") {
		const jumlah = Number(bagian[1]);
		if (!Number.isInteger(jumlah) || jumlah < 1 || jumlah > 365) return `Format: .${CONTOH.cuti}`;
		const d = new Date(t);
		let sisa = jumlah;
		while (sisa > 0) {
			d.setUTCDate(d.getUTCDate() + 1);
			const h = d.getUTCDay();
			if (h !== 0 && h !== 6) sisa--;
		}
		return `Mulai ${format(t)}, ${jumlah} hari kerja berakhir ${format(d)} (hari ${HARI[d.getUTCDay()]}).`;
	}
	return `Aksi tanggal tidak dikenal. Pilihan: ${daftarTanggal().join(", ")}`;
}
