// Kuis hitung cepat v41. Satu soal aktif per chat dengan batas 60 detik.
import { beriHadiah } from "../v40/hadiah.js";

const TTL = 60 * 1000;
const MAKS_ROOM = 20;

function soalBaru() {
	const a = 2 + Math.floor(Math.random() * 48);
	const b = 2 + Math.floor(Math.random() * 48);
	const jenis = Math.floor(Math.random() * 4);
	if (jenis === 0) return { tanya: `${a} + ${b}`, jawaban: a + b };
	if (jenis === 1) {
		const [x, y] = a >= b ? [a, b] : [b, a];
		return { tanya: `${x} - ${y}`, jawaban: x - y };
	}
	if (jenis === 2) {
		const x = 2 + Math.floor(Math.random() * 11);
		const y = 2 + Math.floor(Math.random() * 11);
		return { tanya: `${x} x ${y}`, jawaban: x * y };
	}
	const y = 2 + Math.floor(Math.random() * 9);
	const h = 2 + Math.floor(Math.random() * 9);
	return { tanya: `${y * h} : ${y}`, jawaban: h };
}

function ruang(db, chat) {
	if (!db.kuiscepatV41 || typeof db.kuiscepatV41 !== "object") db.kuiscepatV41 = {};
	const peta = db.kuiscepatV41;
	const kunci = Object.keys(peta);
	if (kunci.length > MAKS_ROOM) for (const k of kunci.slice(0, kunci.length - MAKS_ROOM)) delete peta[k];
	const s = peta[chat];
	if (s && (!Number.isFinite(s.at) || s.at < Date.now() - TTL)) {
		delete peta[chat];
		return null;
	}
	return s || null;
}

function papan(db) {
	return Object.entries(db?.users || {})
		.map(([jid, u]) => ({ jid, skor: u?.skorKuiscepatV41 || 0 }))
		.filter((x) => x.skor > 0)
		.sort((a, b) => b.skor - a.skor)
		.slice(0, 10);
}

export function daftarKuiscepat() {
	return ["mulai", "jawab", "skor", "papan"];
}

export function jalankan(command, text, { db, chat, sender } = {}) {
	const aksi = String(command || "").toLowerCase().replace(/^kuiscepat/, "");
	const t = String(text || "").trim();
	if (!aksi || aksi === "mulai") {
		const s = soalBaru();
		ruang(db, chat);
		db.kuiscepatV41[chat] = { ...s, at: Date.now() };
		return `*Kuis Cepat* (60 detik)\n\n${s.tanya} = ?\nJawab: .kuiscepat jawab <angka>`;
	}
	if (aksi === "skor") {
		const u = db?.users?.[sender];
		return `Skor kuis cepat kamu: ${u?.skorKuiscepatV41 || 0} benar.`;
	}
	if (aksi === "papan") {
		const p = papan(db);
		if (!p.length) return "Papan masih kosong. Mainkan .kuiscepat mulai";
		return `*Papan Kuis Cepat*\n\n${p.map((x, i) => `${i + 1}. ${x.jid.split("@")[0]}: ${x.skor}`).join("\n")}`;
	}
	if (aksi === "jawab") {
		const s = ruang(db, chat);
		if (!s) return "Belum ada soal. Mulai dengan .kuiscepat mulai";
		const n = Number(t);
		if (!Number.isFinite(n)) return "Format: .kuiscepat jawab <angka>";
		if (n !== s.jawaban) return `Salah. Soal masih ${s.tanya} = ?\nCoba lagi: .kuiscepat jawab <angka>`;
		delete db.kuiscepatV41[chat];
		const u = db?.users?.[sender];
		if (u) u.skorKuiscepatV41 = (u.skorKuiscepatV41 || 0) + 1;
		const hadiah = beriHadiah(db, sender, { poin: 2, uang: 50, sumber: "kuiscepat" });
		return `Benar. ${s.tanya} = ${s.jawaban}${hadiah ? `\nHadiah +${hadiah.poin} poin, +${hadiah.uang} uang.` : ""}\nSoal baru: .kuiscepat mulai`;
	}
	return "Aksi kuiscepat tidak dikenal. Pilihan: mulai, jawab, skor, papan";
}
