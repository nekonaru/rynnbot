// Klub komunitas v40. Data persisten dengan batas ukuran.
import { kunciAman } from "../kunci-aman.js";

const AKSI = ["buat", "gabung", "keluar", "papan", "acara", "catatan", "anggota", "bubarkan"];
const MAKS_KLUB = 20;
const MAKS_ANGGOTA = 50;
const MAKS_CATATAN = 20;

function kunci(nama) {
	return String(nama || "").toLowerCase().trim().replace(/\s+/g, "-").slice(0, 24);
}

function peta(db) {
	if (!db.klubV40 || typeof db.klubV40 !== "object") db.klubV40 = {};
	return db.klubV40;
}

function cari(db, nama) {
	return peta(db)[kunci(nama)] || null;
}

export function daftarKlub() {
	return AKSI;
}

export function jalankan(command, text, { db, sender } = {}) {
	const aksi = String(command || "").toLowerCase().replace(/^klub/, "");
	if (!aksi) return `*Klub*\n\nAksi: ${AKSI.join(", ")}\n\nKetik .klub <aksi> <nama>\nContoh: .klub buat pecinta kopi`;
	if (!AKSI.includes(aksi)) return `Aksi klub tidak dikenal. Pilihan: ${AKSI.join(", ")}`;
	const b = String(text || "").trim().split(/\s+/).filter(Boolean);
	const nama = b[0];
	const isi = b.slice(1).join(" ");
	const semua = peta(db);
	if (aksi === "buat") {
		if (!nama) return "Format: .klub buat <nama klub>";
		const k = kunciAman(kunci(nama), 24);
		if (!k) return "Nama klub tidak valid.";
		if (semua[k]) return `Klub ${k} sudah ada.`;
		if (Object.keys(semua).length >= MAKS_KLUB) return `Klub maksimal ${MAKS_KLUB}.`;
		semua[k] = { nama: nama.slice(0, 30), pemilik: sender, anggota: [sender], acara: [], catatan: [], at: Date.now() };
		return `Klub *${semua[k].nama}* dibuat. Kamu pemiliknya.`;
	}
	if (aksi === "papan") {
		const isi2 = Object.entries(semua).filter(([, v]) => v && Array.isArray(v.anggota));
		if (!isi2.length) return "Belum ada klub. Buat dengan .klub buat <nama>.";
		return `*Papan Klub*\n\n${isi2.slice(0, 10).map(([k, v], i) => `${i + 1}. ${v.nama || k}: ${v.anggota.length} anggota`).join("\n")}`;
	}
	const klub = cari(db, nama);
	if (!klub) return `Klub ${nama || "-"} tidak ditemukan. Cek .klub papan.`;
	if (aksi === "gabung") {
		if (klub.anggota.includes(sender)) return "Kamu sudah anggota.";
		if (klub.anggota.length >= MAKS_ANGGOTA) return `Klub penuh (${MAKS_ANGGOTA}).`;
		klub.anggota.push(sender);
		return `Kamu bergabung ke *${klub.nama}*. Anggota: ${klub.anggota.length}`;
	}
	if (aksi === "keluar") {
		if (klub.pemilik === sender) return "Pemilik tidak bisa keluar. Bubarkan klub atau pindahkan kepemilikan.";
		const i = klub.anggota.indexOf(sender);
		if (i < 0) return "Kamu bukan anggota.";
		klub.anggota.splice(i, 1);
		return `Kamu keluar dari *${klub.nama}*.`;
	}
	if (aksi === "anggota") {
		return `*${klub.nama}* (${klub.anggota.length} anggota)\n\n${klub.anggota.slice(0, 20).map((x, i) => `${i + 1}. ${x.split("@")[0]}`).join("\n")}`;
	}
	if (aksi === "acara" || aksi === "catatan") {
		if (!isi) return `Format: .klub ${aksi} ${nama} <teks>`;
		if (!klub.anggota.includes(sender)) return "Khusus anggota klub.";
		const daftar = aksi === "acara" ? klub.acara : klub.catatan;
		daftar.push({ teks: isi.slice(0, 200), oleh: sender, at: Date.now() });
		if (daftar.length > MAKS_CATATAN) daftar.splice(0, daftar.length - MAKS_CATATAN);
		return `${aksi === "acara" ? "Acara" : "Catatan"} ditambahkan ke *${klub.nama}*. Total: ${daftar.length}`;
	}
	if (aksi === "bubarkan") {
		if (klub.pemilik !== sender) return "Hanya pemilik yang bisa membubarkan.";
		delete semua[kunci(nama)];
		return `Klub *${klub.nama}* dibubarkan.`;
	}
	return `Aksi klub tidak dikenal. Pilihan: ${AKSI.join(", ")}`;
}
