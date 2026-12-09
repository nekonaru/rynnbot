// Pelacak kebiasaan v47. Streak per pengguna dengan batas.

const AKSI = ["buat", "catat", "streak", "papan", "hapus"];
const MAKS = 10;
const MAKS_RIWAYAT = 30;

function hariIni() {
	return new Date().toISOString().slice(0, 10);
}

function kemarin() {
	const d = new Date();
	d.setDate(d.getDate() - 1);
	return d.toISOString().slice(0, 10);
}

function daftar(u) {
	if (!u) return null;
	u.kebiasaanV47 ||= [];
	return u.kebiasaanV47;
}

export function daftarKebiasaan() {
	return AKSI;
}

export function jalankan(command, text, { db, sender } = {}) {
	const aksi = String(command || "").toLowerCase().replace(/^kebiasaan/, "");
	if (!aksi) return `*Kebiasaan*\n\nAksi: ${AKSI.join(", ")}\n\nContoh: .kebiasaan buat minum air\n.kebiasaan catat 1\n.kebiasaan streak 1`;
	if (!AKSI.includes(aksi)) return `Aksi kebiasaan tidak dikenal. Pilihan: ${AKSI.join(", ")}`;
	const u = db?.users?.[sender];
	const list = daftar(u);
	if (!list) return "Data pengguna belum ada.";
	const t = String(text || "").trim();
	if (aksi === "buat") {
		if (!t) return "Format: .kebiasaan buat <nama>";
		if (list.length >= MAKS) return `Kebiasaan maksimal ${MAKS}.`;
		if (list.some((x) => x.nama.toLowerCase() === t.toLowerCase())) return "Kebiasaan itu sudah ada.";
		list.push({ nama: t.slice(0, 40), streak: 0, terakhir: "", riwayat: [] });
		return `Kebiasaan *${t}* ditambahkan (nomor ${list.length}).`;
	}
	if (!list.length) return "Belum ada kebiasaan. Buat dengan .kebiasaan buat <nama>";
	if (aksi === "papan") {
		const papan = Object.entries(db?.users || {})
			.map(([jid, x]) => ({ jid, total: (x.kebiasaanV47 || []).reduce((s, k) => s + k.streak, 0) }))
			.filter((x) => x.total > 0)
			.sort((a, b) => b.total - a.total)
			.slice(0, 10);
		if (!papan.length) return "Papan kebiasaan masih kosong.";
		return `*Papan Kebiasaan*\n\n${papan.map((x, i) => `${i + 1}. ${x.jid.split("@")[0]}: ${x.total}`).join("\n")}`;
	}
	const i = Number(t) - 1;
	if (!Number.isInteger(i) || i < 0 || i >= list.length) return `Nomor tidak valid. Ada ${list.length} kebiasaan.`;
	const k = list[i];
	if (aksi === "hapus") {
		list.splice(i, 1);
		return `Kebiasaan *${k.nama}* dihapus.`;
	}
	if (aksi === "streak") return `*${k.nama}*\nStreak: ${k.streak}\nTerakhir: ${k.terakhir || "-"}`;
	if (aksi === "catat") {
		const hari = hariIni();
		if (k.terakhir === hari) return `Sudah dicatat hari ini untuk *${k.nama}*. Streak ${k.streak}.`;
		k.streak = k.terakhir === kemarin() ? k.streak + 1 : 1;
		k.terakhir = hari;
		k.riwayat = [...k.riwayat, hari].slice(-MAKS_RIWAYAT);
		return `Dicatat *${k.nama}*. Streak ${k.streak} hari.`;
	}
	return `Aksi kebiasaan tidak dikenal. Pilihan: ${AKSI.join(", ")}`;
}
