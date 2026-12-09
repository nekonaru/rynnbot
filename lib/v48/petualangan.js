// Petualangan teks v48. Peta kecil dengan state per chat.
import { beriHadiah } from "../v40/hadiah.js";

const AKSI = ["mulai", "pilih", "status", "peta", "akhir"];
const MAKS_ROOM = 20;

const RUANGAN = {
	hutan: {
		teks: "Kamu berdiri di hutan lebat. Ada jalan ke gua dan sungai.",
		pilihan: [
			{ teks: "Masuk gua", ke: "gua", nyawa: -10 },
			{ teks: "Ikuti sungai", ke: "sungai", nyawa: -5 },
		],
	},
	gua: {
		teks: "Gua gelap. Di sudut ada peti tua dan jalan balik ke hutan.",
		pilihan: [
			{ teks: "Buka peti", ke: "harta", nyawa: -10 },
			{ teks: "Kembali", ke: "hutan", nyawa: 0 },
		],
	},
	sungai: {
		teks: "Sungai jernih. Arus menuju desa, atau kembali ke hutan.",
		pilihan: [
			{ teks: "Ikuti arus ke desa", ke: "desa", nyawa: -5 },
			{ teks: "Kembali", ke: "hutan", nyawa: 0 },
		],
	},
	desa: {
		teks: "Desa ramah. Kamu bisa beristirahat atau menyelesaikan perjalanan.",
		pilihan: [
			{ teks: "Istirahat", ke: "desa", nyawa: 20 },
			{ teks: "Selesai", ke: "selesai", nyawa: 0 },
		],
	},
	harta: {
		teks: "Peti berisi harta. Perjalanan berhasil.",
		pilihan: [{ teks: "Selesai", ke: "selesai", nyawa: 0 }],
	},
	selesai: { teks: "Perjalanan selesai.", pilihan: [] },
};

function peta(db, chat) {
	if (!db.petualanganV48 || typeof db.petualanganV48 !== "object") db.petualanganV48 = {};
	const p = db.petualanganV48;
	const kunci = Object.keys(p);
	if (kunci.length > MAKS_ROOM) for (const k of kunci.slice(0, kunci.length - MAKS_ROOM)) delete p[k];
	return p;
}

function tampil(s) {
	const r = RUANGAN[s.pos];
	const pilihan = r.pilihan.map((x, i) => `${i + 1}. ${x.teks}`).join("\n");
	return `*${s.pos.toUpperCase()}*\n\n${r.teks}\n\nNyawa: ${s.nyawa} | Langkah: ${s.langkah}\n${pilihan || "Tidak ada pilihan. Ketik .petualangan akhir"}`;
}

export function daftarPetualangan() {
	return AKSI;
}

export function jalankan(command, text, { db, chat, sender } = {}) {
	const aksi = String(command || "").toLowerCase().replace(/^petualangan/, "");
	const p = peta(db, chat);
	const s = p[chat];
	if (!aksi || aksi === "mulai") {
		p[chat] = { pos: "hutan", nyawa: 100, langkah: 0, at: Date.now() };
		return `*Petualangan dimulai*\n\n${tampil(p[chat])}`;
	}
	if (aksi === "peta") {
		return `*Peta*\n\n${Object.keys(RUANGAN).map((k) => `- ${k}: ${RUANGAN[k].pilihan.map((x) => x.ke).join(", ") || "akhir"}`).join("\n")}`;
	}
	if (!s) return "Belum ada permainan. Mulai dengan .petualangan mulai";
	if (aksi === "status") return tampil(s);
	if (aksi === "akhir") {
		const ringkas = `Perjalanan diakhiri di ${s.pos}. Nyawa ${s.nyawa}, ${s.langkah} langkah.`;
		delete p[chat];
		return ringkas;
	}
	if (aksi === "pilih") {
		const i = Number(String(text || "").trim()) - 1;
		const r = RUANGAN[s.pos];
		if (!Number.isInteger(i) || i < 0 || i >= r.pilihan.length) return `Pilihan tidak valid. Ada ${r.pilihan.length} pilihan.`;
		const x = r.pilihan[i];
		s.nyawa = Math.max(0, Math.min(150, s.nyawa + x.nyawa));
		s.pos = x.ke;
		s.langkah++;
		s.at = Date.now();
		if (s.nyawa <= 0) {
			delete p[chat];
			return `Nyawa habis di ${s.pos}. Perjalanan gagal setelah ${s.langkah} langkah.`;
		}
		if (s.pos === "harta") {
			const h = beriHadiah(db, sender, { poin: 5, uang: 100, sumber: "petualangan" });
			return `${tampil(s)}${h ? `\n\nHadiah: +${h.poin} poin, +${h.uang} uang.` : ""}`;
		}
		return tampil(s);
	}
	return `Aksi petualangan tidak dikenal. Pilihan: ${AKSI.join(", ")}`;
}
