// Statistik pribadi v40. Hanya membaca data yang sudah ada.

import { hitungKekayaan, nilaiSaham, nilaiPasar } from "../kekayaan.js";
import { nilaiAset } from "../v48/properti.js";

const AKSI = ["ringkas", "perintah", "game", "waktu", "banding", "grafik", "ekonomi"];

function angka(n) {
	return Number(n || 0).toLocaleString("id-ID");
}

function frekuensi(riwayat) {
	const peta = new Map();
	for (const x of Array.isArray(riwayat) ? riwayat : []) peta.set(x, (peta.get(x) || 0) + 1);
	return [...peta].sort((a, b) => b[1] - a[1]);
}

export function daftarStatistikku() {
	return AKSI;
}

export function jalankan(command, text, { db, sender, chat } = {}) {
	const aksi = String(command || "").toLowerCase().replace(/^statistikku/, "");
	if (!aksi) return `*Statistikku*\n\nAksi: ${AKSI.join(", ")}\n\nKetik .statistikku <aksi>`;
	if (!AKSI.includes(aksi)) return `Aksi statistikku tidak dikenal. Pilihan: ${AKSI.join(", ")}`;
	const u = db?.users?.[sender];
	if (!u) return "Data pengguna belum ada. Kirim satu perintah dulu.";
	if (aksi === "ringkas") {
		const klub = Object.values(db.klubV40 || {}).filter((k) => Array.isArray(k?.anggota) && k.anggota.includes(sender)).length;
		const saham = Object.keys(u.sahamV41 || {}).length;
		const catatan = Array.isArray(db.catatanV40?.[sender]) ? db.catatanV40[sender].length : 0;
		const properti = nilaiAset(u.propertiV48 || {});
		const silsilah = Array.isArray(u.silsilahV48) ? u.silsilahV48.length : 0;
		const wishlist = Array.isArray(u.wishlistV48) ? u.wishlistV48.length : 0;
		const pet = db.petualanganV48?.[chat];
		return `*Ringkasan ${sender.split("@")[0]}*\n\nPoin: ${angka(u.poin)}\nUang: ${angka(u.money)}\nLimit: ${angka(u.limit)}\nLevel: ${angka(u.level)}\nXP: ${angka(u.xp)}\nSkor tebak: ${angka(u.skorTebakV40)}\nKlub: ${angka(klub)}\nJenis saham: ${angka(saham)}\nCatatan: ${angka(catatan)}\nProperti: ${angka(properti)}\nSilsilah: ${angka(silsilah)}\nWishlist: ${angka(wishlist)}\nPetualangan: ${pet ? pet.pos + " (" + pet.nyawa + " nyawa)" : "-"}\nAktivitas hadiah: ${angka((u.aktivitasV43 || []).length)}\nSisa kredit: ${angka(u.kreditV41?.sisa)}\nKekayaan: ${angka(hitungKekayaan(u))}`;
	}
	if (aksi === "perintah") {
		const f = frekuensi(u.riwayat);
		if (!f.length) return "Riwayat perintah masih kosong.";
		return `*Perintah Terakhir*\n\n${f.slice(0, 10).map(([k, v], i) => `${i + 1}. ${k}: ${v}x`).join("\n")}`;
	}
	if (aksi === "game") {
		return `*Statistik Game*\n\nSkor tebak: ${angka(u.skorTebakV40)}\nKuis cepat: ${angka(u.skorKuiscepatV41)}\nCari kata: ${angka(u.skorCarikataV41)}\nHadiah hari ini: ${angka(u.hadiahV40?.poin)} poin, ${angka(u.hadiahV40?.uang)} uang`;
	}
	if (aksi === "waktu") {
		const fmt = (n) => (Number.isFinite(n) && n > 0 ? new Date(n).toLocaleString("id-ID") : "-");
		return `*Waktu Akun*\n\nKlaim terakhir: ${fmt(u.lastclaim)}\nBegal terakhir: ${fmt(u.lastbegal)}\nRampok terakhir: ${fmt(u.lastrampok)}`;
	}
	if (aksi === "ekonomi") {
		const sahamNilai = nilaiSaham(u);
		const pasarNilai = nilaiPasar(u);
		return `*Ekonomi ${sender.split("@")[0]}*\n\nUang: ${angka(u.money)}\nTabungan: ${angka(u.tabungan)}\nSaham: ${angka(sahamNilai)}\nBarang pasar: ${angka(pasarNilai)}\nSisa kredit: ${angka(u.kreditV41?.sisa)}\nKekayaan: ${angka(hitungKekayaan(u))}`;
	}
	if (aksi === "banding") {
		const semua = Object.values(db.users || {});
		const rataPoin = semua.reduce((s, x) => s + (x.poin || 0), 0) / Math.max(1, semua.length);
		const rataUang = semua.reduce((s, x) => s + (x.money || 0), 0) / Math.max(1, semua.length);
		const poin = u.poin || 0;
		const uang = u.money || 0;
		return `*Banding Server*\n\nPoin kamu: ${angka(poin)} (rata-rata ${angka(Math.round(rataPoin))})\nUang kamu: ${angka(uang)} (rata-rata ${angka(Math.round(rataUang))})\nPengguna: ${semua.length}`;
	}
	if (aksi === "grafik") {
		const f = frekuensi(u.riwayat).slice(0, 8);
		if (!f.length) return "Riwayat perintah masih kosong.";
		const maks = Math.max(...f.map(([, v]) => v));
		return `*Grafik Perintah*\n\n${f.map(([k, v]) => `${k.padEnd(12).slice(0, 12)} ${"#".repeat(Math.max(1, Math.round((v / maks) * 10)))} ${v}`).join("\n")}`;
	}
	return `Aksi statistikku tidak dikenal. Pilihan: ${AKSI.join(", ")}`;
}
