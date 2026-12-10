// Galang dana v47. Catatan donasi per grup, bukan pemindahan uang otomatis.
import { kunciAman } from "../kunci-aman.js";

const AKSI = ["buka", "catat", "target", "rekap", "tutup"];
const MAKS_ROOM = 50;
const MAKS_DONATUR = 100;

function angka(n) {
	return Math.round(Number(n) || 0).toLocaleString("id-ID");
}

function peta(db) {
	if (!db.galangV47 || typeof db.galangV47 !== "object") db.galangV47 = {};
	const p = db.galangV47;
	const kunci = Object.keys(p);
	if (kunci.length > MAKS_ROOM) for (const k of kunci.slice(0, kunci.length - MAKS_ROOM)) delete p[k];
	return p;
}

export function daftarGalang() {
	return AKSI;
}

export function jalankan(command, text, { db, chat, sender } = {}) {
	const aksi = String(command || "").toLowerCase().replace(/^galang/, "");
	if (!aksi) return `*Galang Dana*\n\nAksi: ${AKSI.join(", ")}\n\nContoh: .galang buka Renovasi 500000\n.galang catat 50000`;
	if (!AKSI.includes(aksi)) return `Aksi galang tidak dikenal. Pilihan: ${AKSI.join(", ")}`;
	const p = peta(db);
	const g = p[chat];
	const b = String(text || "").trim().split(/\s+/).filter(Boolean);
	if (aksi === "buka") {
		const target = Number(b[b.length - 1]);
		const judul = b.slice(0, -1).join(" ");
		if (!judul || !(target > 0)) return "Format: .galang buka <judul> <target>";
		if (g && g.aktif) return "Masih ada galang dana aktif di grup ini. Tutup dulu.";
		p[chat] = { judul: judul.slice(0, 60), target: Math.round(target), terkumpul: 0, donatur: {}, aktif: true, at: Date.now() };
		return `Galang dana *${p[chat].judul}* dibuka. Target ${angka(target)}.\nDonasi: .galang catat <jumlah>`;
	}
	if (!g) return "Belum ada galang dana. Mulai dengan .galang buka <judul> <target>";
	if (aksi === "catat") {
		if (!g.aktif) return "Galang dana sudah ditutup.";
		const jumlah = Number(b[0]);
		if (!Number.isInteger(jumlah) || jumlah < 1) return "Format: .galang catat <jumlah>";
		g.terkumpul += jumlah;
		const nama = kunciAman(String(b.slice(1).join(" ") || sender), 40);
		if (!nama) return "Nama donatur tidak valid.";
		g.donatur[nama] = (g.donatur[nama] || 0) + jumlah;
		if (Object.keys(g.donatur).length > MAKS_DONATUR) delete g.donatur[Object.keys(g.donatur)[0]];
		g.at = Date.now();
		return `Donasi ${angka(jumlah)} dicatat. Terkumpul ${angka(g.terkumpul)} dari ${angka(g.target)}.`;
	}
	if (aksi === "target") {
		const persen = g.target ? Math.min(100, Math.round((g.terkumpul / g.target) * 100)) : 0;
		return `*${g.judul}*\nTerkumpul: ${angka(g.terkumpul)}\nTarget: ${angka(g.target)}\nProgres: ${persen} persen`;
	}
	if (aksi === "rekap") {
		const d = Object.entries(g.donatur).sort((a, b2) => b2[1] - a[1]).slice(0, 10);
		return `*Rekap ${g.judul}*\n\n${d.length ? d.map(([n, v], i) => `${i + 1}. ${n}: ${angka(v)}`).join("\n") : "Belum ada donatur."}`;
	}
	if (aksi === "tutup") {
		g.aktif = false;
		return `Galang dana *${g.judul}* ditutup. Terkumpul ${angka(g.terkumpul)}.`;
	}
	return `Aksi galang tidak dikenal. Pilihan: ${AKSI.join(", ")}`;
}
