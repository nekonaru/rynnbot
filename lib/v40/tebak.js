// Kuis tebak v40 dari dataset existing. State per chat dengan TTL.
import { buatSoal, cocokJawaban, JENIS_KUIS } from "./kuis-data.js";
import { beriHadiah } from "./hadiah.js";

const TTL = 15 * 60 * 1000;
const KUNCI = "tebakV40";

function ruang(db) {
	if (!db.tebakV40 || typeof db.tebakV40 !== "object") db.tebakV40 = {};
	const peta = db.tebakV40;
	const kunci = Object.keys(peta);
	if (kunci.length > 20) {
		for (const k of kunci.slice(0, kunci.length - 20)) delete peta[k];
	}
	return peta;
}

function soalAktif(db, chat) {
	const peta = ruang(db);
	const s = peta[chat];
	if (!s) return null;
	if (!Number.isFinite(s.at) || s.at < Date.now() - TTL) {
		delete peta[chat];
		return null;
	}
	return s;
}

function papan(db) {
	return Object.entries(db.users || {})
		.map(([jid, u]) => ({ jid, skor: u?.skorTebakV40 || 0 }))
		.filter((x) => x.skor > 0)
		.sort((a, b) => b.skor - a.skor)
		.slice(0, 10);
}

export async function jalankan(command, text, { db, sender, chat } = {}) {
	const aksi = String(command || "").toLowerCase().replace(/^(kuisdata|tebak)/, "");
	const arg = String(text || "").trim();
	if (!aksi || aksi === "mulai") {
		const jenis = arg.toLowerCase();
		if (!jenis) return `*Tebak*\n\nJenis: ${JENIS_KUIS.join(", ")}\n\nKetik .tebak <jenis> atau .tebak mulai <jenis>\nContoh: .tebak planet\n\nCek skor: .tebak skor\nPapan: .tebak papan`;
	}
	if (aksi === "skor") {
		const u = db?.users?.[sender];
		return `Skor tebak kamu: ${u?.skorTebakV40 || 0} benar.`;
	}
	if (aksi === "papan") {
		const p = papan(db);
		if (!p.length) return "Papan masih kosong. Mainkan .tebak planet untuk mulai.";
		return `*Papan Tebak*\n\n${p.map((x, i) => `${i + 1}. ${x.jid.split("@")[0]}: ${x.skor}`).join("\n")}`;
	}
	if (aksi === "jawab") {
		const s = soalAktif(db, chat);
		if (!s) return "Belum ada soal. Mulai dengan .tebak planet atau .tebak unsur.";
		if (!arg) return `Soal: ${s.tanya}`;
		if (cocokJawaban(s, arg)) {
			delete ruang(db)[chat];
			const u = db?.users?.[sender];
			if (u) u.skorTebakV40 = (u.skorTebakV40 || 0) + 1;
			const h = beriHadiah(db, sender, { poin: 5, uang: 100, sumber: "tebak" });
			return `Benar. Jawabannya ${s.nama}.\nHadiah: ${h ? `+${h.poin} poin, +${h.uang} uang` : "sudah mencapai batas harian"}`;
		}
		return `Belum tepat. Soal: ${s.tanya}\nCoba lagi: .tebak jawab <jawaban>`;
	}
	const jenis = aksi === "mulai" ? String(arg).toLowerCase() : aksi;
	if (!JENIS_KUIS.includes(jenis)) return `Jenis tidak dikenal. Pilihan: ${JENIS_KUIS.join(", ")}`;
	const soal = await buatSoal(jenis);
	if (!soal) return `Soal ${jenis} belum bisa dibuat dari dataset yang ada.`;
	ruang(db)[chat] = { jenis, tanya: soal.tanya, jawaban: soal.jawaban, nama: soal.nama, at: Date.now() };
	return `*Tebak ${jenis}*\n\n${soal.tanya}\n\nJawab: .tebak jawab <jawaban>`;
}
