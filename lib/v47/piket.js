// Piket grup v47. Jadwal tugas per grup dengan batas ruang dan entri.

const AKSI = ["buat", "daftar", "tukar", "selesai", "papan"];
const MAKS_ROOM = 50;
const MAKS_ENTRI = 20;

function ruang(db, chat, buat = false) {
	if (!db.piketV47 || typeof db.piketV47 !== "object") db.piketV47 = {};
	const p = db.piketV47;
	if (!p[chat] && buat) {
		const kunci = Object.keys(p);
		if (kunci.length >= MAKS_ROOM) delete p[kunci[0]];
		p[chat] = { jadwal: [], at: Date.now() };
	}
	if (p[chat]) p[chat].at = Date.now();
	return p[chat] || null;
}

export function daftarPiket() {
	return AKSI;
}

export function jalankan(command, text, { db, chat, sender } = {}) {
	const aksi = String(command || "").toLowerCase().replace(/^piket/, "");
	if (!aksi) return `*Piket*\n\nAksi: ${AKSI.join(", ")}\n\nContoh: .piket buat senin Budi\n.piket daftar\n.piket tukar senin selasa\n.piket selesai senin`;
	if (!AKSI.includes(aksi)) return `Aksi piket tidak dikenal. Pilihan: ${AKSI.join(", ")}`;
	const b = String(text || "").trim().split(/\s+/).filter(Boolean);
	if (aksi === "buat") {
		const hari = String(b[0] || "").toLowerCase().slice(0, 12);
		const nama = b.slice(1).join(" ").slice(0, 30);
		if (!hari || !nama) return "Format: .piket buat <hari> <nama>";
		const r = ruang(db, chat, true);
		if (r.jadwal.length >= MAKS_ENTRI) return `Jadwal penuh (${MAKS_ENTRI}).`;
		if (r.jadwal.some((x) => x.hari === hari)) return `Piket ${hari} sudah ada. Tukar atau selesai dulu.`;
		r.jadwal.push({ hari, nama, selesai: false, oleh: sender, at: Date.now() });
		return `Piket ${hari}: ${nama}.`;
	}
	const r = ruang(db, chat);
	if (!r) return "Belum ada piket. Mulai dengan .piket buat <hari> <nama>";
	if (aksi === "daftar" || aksi === "papan") {
		if (!r.jadwal.length) return "Jadwal piket kosong.";
		return `*Jadwal Piket*\n\n${r.jadwal.map((x, i) => `${i + 1}. ${x.hari}: ${x.nama} ${x.selesai ? "[selesai]" : ""}`).join("\n")}`;
	}
	if (aksi === "tukar") {
		const [a, c] = b.map((x) => String(x || "").toLowerCase());
		const ea = r.jadwal.find((x) => x.hari === a);
		const ec = r.jadwal.find((x) => x.hari === c);
		if (!ea || !ec) return "Format: .piket tukar <hari> <hari>. Keduanya harus ada.";
		[ea.nama, ec.nama] = [ec.nama, ea.nama];
		return `Piket ${a} dan ${c} ditukar.`;
	}
	if (aksi === "selesai") {
		const hari = String(b[0] || "").toLowerCase();
		const e = r.jadwal.find((x) => x.hari === hari);
		if (!e) return "Hari piket tidak ditemukan.";
		e.selesai = true;
		return `Piket ${hari} (${e.nama}) ditandai selesai.`;
	}
	return `Aksi piket tidak dikenal. Pilihan: ${AKSI.join(", ")}`;
}
