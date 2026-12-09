// Jurnal pribadi v47. Entri dengan mood dan batas 100 per pengguna.

const AKSI = ["tulis", "lihat", "mood", "rekap", "hapus", "ekspor"];
const MAKS = 100;
const NAMA_MOOD = { 1: "sangat buruk", 2: "buruk", 3: "netral", 4: "baik", 5: "sangat baik" };

function daftar(u) {
	if (!u) return null;
	u.jurnalV47 ||= [];
	return u.jurnalV47;
}

function simpan(list, teks, mood) {
	list.push({ teks: teks.slice(0, 300), mood, at: Date.now() });
	if (list.length > MAKS) list.splice(0, list.length - MAKS);
}

export function daftarJurnal() {
	return AKSI;
}

export function jalankan(command, text, { db, sender } = {}) {
	const aksi = String(command || "").toLowerCase().replace(/^jurnal/, "");
	if (!aksi) return `*Jurnal*\n\nAksi: ${AKSI.join(", ")}\n\nContoh: .jurnal tulis hari ini tenang\n.jurnal mood 4 produktif\n.jurnal lihat\n.jurnal rekap`;
	if (!AKSI.includes(aksi)) return `Aksi jurnal tidak dikenal. Pilihan: ${AKSI.join(", ")}`;
	const list = daftar(db?.users?.[sender]);
	if (!list) return "Data pengguna belum ada.";
	const t = String(text || "").trim();
	if (aksi === "tulis" || aksi === "mood") {
		if (!t) return `Format: .jurnal ${aksi} <teks>`;
		let mood = null;
		let isi = t;
		if (aksi === "mood") {
			const m = t.match(/^([1-5])\s+(.+)$/);
			if (!m) return "Format: .jurnal mood <1-5> <teks>";
			mood = Number(m[1]);
			isi = m[2];
		}
		simpan(list, isi, mood);
		return `Jurnal disimpan (${list.length} entri).${mood ? ` Mood: ${NAMA_MOOD[mood]}.` : ""}`;
	}
	if (aksi === "lihat") {
		if (!list.length) return "Jurnal masih kosong.";
		return `*Jurnal* (${list.length})\n\n${list.slice(-5).map((x, i) => `${list.length - Math.min(5, list.length) + i + 1}. ${new Date(x.at).toLocaleDateString("id-ID")} ${x.mood ? `[${NAMA_MOOD[x.mood]}] ` : ""}${x.teks}`).join("\n")}`;
	}
	if (aksi === "rekap") {
		if (!list.length) return "Jurnal masih kosong.";
		const hitung = {};
		for (const x of list) {
			const k = x.mood ? NAMA_MOOD[x.mood] : "tanpa mood";
			hitung[k] = (hitung[k] || 0) + 1;
		}
		return `*Rekap Jurnal*\n\nTotal: ${list.length}\n${Object.entries(hitung).map(([k, v]) => `- ${k}: ${v}`).join("\n")}`;
	}
	if (aksi === "hapus") {
		const i = Number(t) - 1;
		if (!Number.isInteger(i) || i < 0 || i >= list.length) return `Format: .jurnal hapus <nomor 1-${list.length}>`;
		list.splice(i, 1);
		return "Entri jurnal dihapus.";
	}
	if (aksi === "ekspor") {
		if (!list.length) return "Jurnal masih kosong.";
		return `*Ekspor Jurnal*\n\n${list.map((x, i) => `${i + 1}. ${new Date(x.at).toISOString().slice(0, 10)} ${x.mood ? `[${x.mood}] ` : ""}${x.teks}`).join("\n").slice(0, 3500)}`;
	}
	return `Aksi jurnal tidak dikenal. Pilihan: ${AKSI.join(", ")}`;
}
