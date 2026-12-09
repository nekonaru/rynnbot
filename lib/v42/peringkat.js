// Peringkat terpadu v42. Membaca data dari banyak modul tanpa menduplikasi rumus.
import { hitungKekayaan, nilaiSaham, nilaiPasar } from "../kekayaan.js";
import { nilaiAset } from "../v48/properti.js";

const AKSI = ["poin", "uang", "kekayaan", "properti", "kuis", "tebak", "klub", "saham", "pasar", "tantangan", "warung", "hadiah", "aktivitas"];

function angka(n) {
	return Number(n || 0).toLocaleString("id-ID");
}

function pengguna(db) {
	return Object.entries(db?.users || {});
}

function urutkan(judul, daftar, satuan = "") {
	const isi = daftar.filter((x) => x.nilai > 0).sort((a, b) => b.nilai - a.nilai).slice(0, 10);
	if (!isi.length) return `*${judul}*\n\nBelum ada data.`;
	return `*${judul}*\n\n${isi.map((x, i) => `${i + 1}. ${x.nama}: ${angka(x.nilai)}${satuan ? " " + satuan : ""}`).join("\n")}`;
}

function nama(jid) {
	return String(jid || "").split("@")[0];
}

export function daftarPeringkat() {
	return AKSI;
}

export function jalankan(command, text) {
	const aksi = String(command || "").toLowerCase().replace(/^peringkat/, "");
	if (!aksi) return `*Peringkat*\n\nAksi: ${AKSI.join(", ")}\n\nContoh: .peringkat poin\n.peringkat kuis`;
	if (!AKSI.includes(aksi)) return `Aksi peringkat tidak dikenal. Pilihan: ${AKSI.join(", ")}`;
	const db = global.db || {};
	if (aksi === "poin") return urutkan("Peringkat Poin", pengguna(db).map(([jid, u]) => ({ nama: nama(jid), nilai: u.poin || 0 })), "poin");
	if (aksi === "uang") return urutkan("Peringkat Uang", pengguna(db).map(([jid, u]) => ({ nama: nama(jid), nilai: u.money || 0 })), "uang");
	if (aksi === "kekayaan") return urutkan("Peringkat Kekayaan", pengguna(db).map(([jid, u]) => ({ nama: nama(jid), nilai: hitungKekayaan(u) })), "uang");
	if (aksi === "properti") return urutkan("Peringkat Properti", pengguna(db).map(([jid, u]) => ({ nama: nama(jid), nilai: nilaiAset(u.propertiV48 || {}) })), "uang");
	if (aksi === "kuis") {
		return urutkan(
			"Peringkat Kuis",
			pengguna(db).map(([jid, u]) => ({ nama: nama(jid), nilai: (u.skorTebakV40 || 0) + (u.skorKuiscepatV41 || 0) + (u.skorCarikataV41 || 0) })),
			"benar",
		);
	}
	if (aksi === "tebak") return urutkan("Peringkat Tebak", pengguna(db).map(([jid, u]) => ({ nama: nama(jid), nilai: u.skorTebakV40 || 0 })), "benar");
	if (aksi === "klub") {
		return urutkan("Peringkat Klub", Object.entries(db.klubV40 || {}).map(([k, v]) => ({ nama: v?.nama || k, nilai: Array.isArray(v?.anggota) ? v.anggota.length : 0 })), "anggota");
	}
	if (aksi === "saham") return urutkan("Peringkat Saham", pengguna(db).map(([jid, u]) => ({ nama: nama(jid), nilai: nilaiSaham(u) })), "uang");
	if (aksi === "pasar") return urutkan("Peringkat Pasar", pengguna(db).map(([jid, u]) => ({ nama: nama(jid), nilai: nilaiPasar(u) })), "uang");
	if (aksi === "tantangan") {
		const hitung = new Map();
		for (const t of Object.values(db.tantanganV41 || {})) {
			for (const jid of t?.selesai || []) hitung.set(jid, (hitung.get(jid) || 0) + 1);
		}
		return urutkan("Peringkat Tantangan", [...hitung].map(([jid, n]) => ({ nama: nama(jid), nilai: n })), "selesai");
	}
	if (aksi === "warung") {
		return urutkan("Peringkat Warung", Object.entries(db.warungV40 || {}).map(([chat, w]) => ({ nama: `${w?.nama || "Warung"} (${nama(chat)})`, nilai: w?.uang || 0 })), "uang");
	}
	if (aksi === "hadiah") {
		const hari = new Date().toISOString().slice(0, 10);
		return urutkan(
			"Peringkat Hadiah Hari Ini",
			pengguna(db).map(([jid, u]) => ({ nama: nama(jid), nilai: u.hadiahV40?.hari === hari ? u.hadiahV40.poin : 0 })),
			"poin",
		);
	}
	if (aksi === "aktivitas") {
		return urutkan(
			"Peringkat Aktivitas",
			pengguna(db).map(([jid, u]) => ({ nama: nama(jid), nilai: Array.isArray(u.aktivitasV43) ? u.aktivitasV43.length : 0 })),
			"aktivitas",
		);
	}
	return `Aksi peringkat tidak dikenal. Pilihan: ${AKSI.join(", ")}`;
}
