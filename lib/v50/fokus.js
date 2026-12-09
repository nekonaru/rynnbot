// Sesi fokus v50. State per pengguna dengan batas ruang.

const AKSI = ["mulai", "jeda", "lanjut", "status", "selesai"];
const MAKS_ROOM = 20;
const BAWAAN_MENIT = 25;

function peta(db) {
	if (!db.fokusV50 || typeof db.fokusV50 !== "object") db.fokusV50 = {};
	const p = db.fokusV50;
	const kunci = Object.keys(p);
	if (kunci.length > MAKS_ROOM) for (const k of kunci.slice(0, kunci.length - MAKS_ROOM)) delete p[k];
	return p;
}

function sisa(s) {
	const sekarang = s.jedaAt ? s.jedaAt : Date.now();
	const berjalan = s.berjalan ? sekarang - s.mulai : 0;
	const dipakai = (s.dipakai || 0) + berjalan;
	return Math.max(0, s.total - dipakai);
}

function menit(ms) {
	const m = Math.floor(ms / 60000);
	const d = Math.floor((ms % 60000) / 1000);
	return `${m} menit ${d} detik`;
}

export function daftarFokus() {
	return AKSI;
}

export function jalankan(command, text, { db, sender } = {}) {
	const aksi = String(command || "").toLowerCase().replace(/^fokus/, "");
	if (!aksi) return `*Fokus*\n\nAksi: ${AKSI.join(", ")}\n\nContoh: .fokus mulai 25\n.fokus status\n.fokus jeda\n.fokus lanjut\n.fokus selesai`;
	const p = peta(db);
	if (aksi === "mulai") {
		const n = Number(String(text || "").trim().split(/\s+/)[0]);
		const menitN = Number.isInteger(n) && n >= 1 && n <= 120 ? n : BAWAAN_MENIT;
		p[sender] = { total: menitN * 60000, mulai: Date.now(), dipakai: 0, berjalan: true, jedaAt: null };
		return `Sesi fokus ${menitN} menit dimulai. Ketik .fokus status secara berkala.`;
	}
	const s = p[sender];
	if (!s) return "Belum ada sesi fokus. Mulai dengan .fokus mulai [menit].";
	if (aksi === "status") return `Sisa waktu: ${menit(sisa(s))}\nStatus: ${s.berjalan ? "berjalan" : "dijeda"}`;
	if (aksi === "jeda") {
		if (!s.berjalan) return "Sesi sudah dijeda.";
		s.dipakai = (s.dipakai || 0) + (Date.now() - s.mulai);
		s.berjalan = false;
		s.jedaAt = Date.now();
		return `Dijeda. Sisa ${menit(sisa(s))}.`;
	}
	if (aksi === "lanjut") {
		if (s.berjalan) return "Sesi masih berjalan.";
		s.mulai = Date.now();
		s.berjalan = true;
		s.jedaAt = null;
		return "Dilanjutkan.";
	}
	if (aksi === "selesai") {
		const sisaMs = sisa(s);
		delete p[sender];
		return `Sesi selesai. Sisa ${menit(sisaMs)}. Istirahat 5 menit.`;
	}
	return `Aksi fokus tidak dikenal. Pilihan: ${AKSI.join(", ")}`;
}
