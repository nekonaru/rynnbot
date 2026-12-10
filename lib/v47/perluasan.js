// Perluasan v47 untuk keluarga yang sudah ada. Satu dispatcher per keluarga.
import { kunciAman } from "../kunci-aman.js";

import { infoPaket } from "../info-paket.js";

const MAKS_KUNCI = 50;
import { Jimp, JimpMime } from "jimp";
import {
	heksKeRgb, rgbKeHeks, rgbKeHsl, hslKeRgb,
} from "../v41/kodewarna.js";
import { enkripsiTeks, dekripsiTeks } from "../v41/enkripsi.js";
import { kodeTotp } from "../v41/totp.js";
import { hargaSaham } from "../v41/saham.js";
import { cariCommand, daftarCommandV2, statistikRegistry, infoCommand } from "../command-registry.js";
import { siapkanData } from "../data-state.js";
import * as data from "../data-state.js";

function angka(n, desimal = 4) {
	if (!Number.isFinite(n)) return "-";
	return n.toLocaleString("id-ID", { maximumFractionDigits: desimal });
}

function numList(teks) {
	return String(teks || "")
		.split(/[\s,;]+/)
		.filter((x) => x.trim() !== "")
		.map(Number)
		.filter((x) => Number.isFinite(x));
}

// ================= EDUKASI: geometri =================
export function geometri(command, text) {
	const aksi = String(command || "").toLowerCase().replace(/^geometri/, "");
	const b = numList(text);
	if (!aksi) return "Aksi: kubus, balok, bola, tabung, kerucut, prisma, limas. Contoh .geometri kubus 5";
	if (aksi === "kubus") {
		const s = b[0];
		if (!(s > 0)) return "Format: .geometri kubus <sisi>";
		return `Volume: ${angka(s ** 3)}\nLuas permukaan: ${angka(6 * s * s)}\nDiagonal ruang: ${angka(s * Math.sqrt(3))}`;
	}
	if (aksi === "balok") {
		const [p, l, t] = b;
		if (!(p > 0 && l > 0 && t > 0)) return "Format: .geometri balok <panjang> <lebar> <tinggi>";
		return `Volume: ${angka(p * l * t)}\nLuas permukaan: ${angka(2 * (p * l + p * t + l * t))}\nDiagonal ruang: ${angka(Math.sqrt(p * p + l * l + t * t))}`;
	}
	if (aksi === "bola") {
		const r = b[0];
		if (!(r > 0)) return "Format: .geometri bola <jari-jari>";
		return `Volume: ${angka((4 / 3) * Math.PI * r ** 3)}\nLuas permukaan: ${angka(4 * Math.PI * r * r)}`;
	}
	if (aksi === "tabung") {
		const [r, t] = b;
		if (!(r > 0 && t > 0)) return "Format: .geometri tabung <jari-jari> <tinggi>";
		return `Volume: ${angka(Math.PI * r * r * t)}\nLuas permukaan: ${angka(2 * Math.PI * r * (r + t))}`;
	}
	if (aksi === "kerucut") {
		const [r, t] = b;
		if (!(r > 0 && t > 0)) return "Format: .geometri kerucut <jari-jari> <tinggi>";
		const s = Math.sqrt(r * r + t * t);
		return `Volume: ${angka((1 / 3) * Math.PI * r * r * t)}\nLuas permukaan: ${angka(Math.PI * r * (r + s))}\nGaris pelukis: ${angka(s)}`;
	}
	if (aksi === "prisma" || aksi === "limas") {
		const [luas, t] = b;
		if (!(luas > 0 && t > 0)) return `Format: .geometri ${aksi} <luas alas> <tinggi>`;
		return `Volume: ${angka((aksi === "prisma" ? 1 : 1 / 3) * luas * t)}`;
	}
	return `Aksi geometri tidak dikenal. Pilihan: kubus, balok, bola, tabung, kerucut, prisma, limas`;
}

// ================= GAME: dadu, tebak =================
function lempar(n = 5) {
	return Array.from({ length: n }, () => 1 + Math.floor(Math.random() * 6));
}

function nilaiPoker(d) {
	const hitung = new Map();
	for (const x of d) hitung.set(x, (hitung.get(x) || 0) + 1);
	const n = [...hitung.values()].sort((a, b) => b - a);
	if (n[0] === 5) return "Lima sama";
	if (n[0] === 4) return "Empat sama";
	if (n[0] === 3 && n[1] === 2) return "Full house";
	if (n[0] === 3) return "Tiga sama";
	if (n[0] === 2 && n[1] === 2) return "Dua pasang";
	if (n[0] === 2) return "Satu pasang";
	return "Tidak ada pasangan";
}

export function dadu(command, text, { db, sender } = {}) {
	const aksi = String(command || "").toLowerCase().replace(/^dadu/, "");
	if (!aksi) return "Aksi: poker, yahtzee, papan, ulang. Contoh .dadu poker";
	const u = db?.users?.[sender];
	if (aksi === "poker" || aksi === "ulang") {
		const d = lempar();
		if (db) {
			db.daduV47 ||= {};
			db.daduV47[sender] = { d, at: Date.now() };
			if (u) u.skorDaduV47 = (u.skorDaduV47 || 0) + (nilaiPoker(d) !== "Tidak ada pasangan" ? 1 : 0);
		}
		return `Dadu: ${d.join(" ")}\nHasil: ${nilaiPoker(d)}`;
	}
	if (aksi === "yahtzee") {
		const d = lempar();
		const total = d.reduce((s, x) => s + x, 0);
		return `Dadu: ${d.join(" ")}\nJumlah: ${total}\nNilai poker: ${nilaiPoker(d)}`;
	}
	if (aksi === "papan") {
		const papan = Object.entries(db?.users || {})
			.map(([jid, x]) => ({ jid, skor: x.skorDaduV47 || 0 }))
			.filter((x) => x.skor > 0)
			.sort((a, b) => b.skor - a.skor)
			.slice(0, 10);
		if (!papan.length) return "Papan dadu masih kosong.";
		return `*Papan Dadu*\n\n${papan.map((x, i) => `${i + 1}. ${x.jid.split("@")[0]}: ${x.skor}`).join("\n")}`;
	}
	return "Aksi dadu tidak dikenal. Pilihan: poker, yahtzee, papan, ulang";
}

export async function tebak(command, text) {
	await siapkanData();
	const aksi = String(command || "").toLowerCase().replace(/^tebak/, "");
	if (aksi === "soal") {
		const soal = Object.values(data.SOAL || {}).flat();
		if (!soal.length) return "Soal belum tersedia.";
		const x = soal[Math.floor(Math.random() * soal.length)];
		const teks = typeof x === "string" ? x : x.soal || x.pertanyaan || JSON.stringify(x);
		const jawab = typeof x === "object" ? x.jawaban : null;
		return `*Soal*\n\n${teks}${jawab ? `\n\nJawaban: ${jawab}` : ""}`;
	}
	if (aksi === "mbti") {
		const x = Array.isArray(data.MBTI_PERTANYAAN) ? data.MBTI_PERTANYAAN[Math.floor(Math.random() * data.MBTI_PERTANYAAN.length)] : null;
		return x ? `*MBTI*\n\n${typeof x === "string" ? x : x.pertanyaan || x.tanya || JSON.stringify(x)}` : "Pertanyaan MBTI belum tersedia.";
	}
	if (aksi === "haribersejarah") {
		const x = data.HARI_BERSEJARAH?.[Math.floor(Math.random() * data.HARI_BERSEJARAH.length)];
		return x ? `*${x.tanggal}*\n\n${x.info}` : "Data sejarah belum tersedia.";
	}
	if (aksi === "surat") {
		const x = data.SURAT?.[Math.floor(Math.random() * data.SURAT.length)];
		return x ? `*${x.nama}*\n\n${String(x.isi).slice(0, 600)}` : "Templat surat belum tersedia.";
	}
	return "Aksi tebak tidak dikenal. Pilihan: soal, mbti, haribersejarah, surat";
}

// ================= EKONOMI: pasar, saham, kredit =================
export function pasar(command, text, { db, chat } = {}) {
	const aksi = String(command || "").toLowerCase().replace(/^pasar/, "");
	const p = db?.pasarV47 || (db.pasarV47 = {});
	if (!aksi) return "Aksi: buka, upgrade, laporan. Contoh .pasar buka";
	const s = p[chat];
	if (aksi === "buka") {
		if (s) return `Kios sudah dibuka (level ${s.level}). Cek .pasar laporan`;
		const kunci = Object.keys(p);
		if (kunci.length > MAKS_KUNCI) delete p[kunci[0]];
		p[chat] = { level: 1, modal: 1000, omzet: 0, at: Date.now() };
		return "Kios pasar dibuka dengan modal 1.000. Jual barang lewat .pasar jual untuk menambah omzet.";
	}
	if (!s) return "Kios belum dibuka. Mulai dengan .pasar buka";
	if (aksi === "upgrade") {
		const biaya = 500 * s.level;
		if (s.modal < biaya) return `Modal tidak cukup. Butuh ${angka(biaya)}, ada ${angka(s.modal)}.`;
		s.modal -= biaya;
		s.level++;
		return `Kios naik ke level ${s.level}. Sisa modal ${angka(s.modal)}.`;
	}
	if (aksi === "laporan") return `*Kios Pasar*\n\nLevel: ${s.level}\nModal: ${angka(s.modal)}\nOmzet: ${angka(s.omzet)}`;
	return "Aksi pasar tidak dikenal. Pilihan: buka, upgrade, laporan";
}

export function saham(command, text, { db, sender } = {}) {
	const aksi = String(command || "").toLowerCase().replace(/^saham/, "");
	const u = db?.users?.[sender];
	if (!u) return "Data pengguna belum ada.";
	if (aksi === "dividen") {
		const isi = Object.entries(u.sahamV41 || {});
		if (!isi.length) return "Portofolio kosong.";
		const total = isi.reduce((s, [kode, v]) => s + (v.lot || 0) * 100 * 50, 0);
		return `Perkiraan dividen (simulasi, 50 per lembar): ${angka(total)}\nDari ${isi.length} jenis saham.`;
	}
	if (aksi === "analis") {
		const kode = String(text || "BBCA").trim().toUpperCase();
		const harga = [0, 1, 2, 3, 4].map((h) => hargaSaham(kode, h));
		const naik = harga[4] >= harga[0];
		return `*Analis ${kode}*\n\n${harga.map((x, i) => `H+${i}: ${angka(x)}`).join("\n")}\nTren: ${naik ? "naik" : "turun"}\n\nSimulasi, bukan prediksi pasar.`;
	}
	if (aksi === "watch") {
		const kode = String(text || "").trim().toUpperCase();
		u.sahamWatchV47 ||= [];
		if (!kode) return `Watchlist: ${u.sahamWatchV47.join(", ") || "(kosong)"}\nTambah: .saham watch BBCA`;
		if (u.sahamWatchV47.includes(kode)) return `${kode} sudah di watchlist.`;
		u.sahamWatchV47 = [...u.sahamWatchV47, kode].slice(-8);
		return `${kode} ditambahkan ke watchlist.`;
	}
	return "Aksi saham tidak dikenal. Pilihan: dividen, analis, watch";
}

export function kredit(command, text, { db, sender } = {}) {
	const aksi = String(command || "").toLowerCase().replace(/^kredit/, "");
	const u = db?.users?.[sender];
	if (!u) return "Data pengguna belum ada.";
	const k = u.kreditV41;
	if (!k || k.sisa <= 0) return "Tidak ada kredit aktif. Ajukan lewat .kredit ajukan <pokok> <tenor>.";
	if (aksi === "tagihan") return `*Tagihan Kredit*\n\nSisa: ${angka(k.sisa)}\nCicilan: ${angka(k.cicilan)}\nTerbayar: ${angka(k.dibayar)}\nUang: ${angka(u.money)}`;
	if (aksi === "jadwal") {
		const baris = [];
		let sisa = k.sisa;
		let n = 1;
		while (sisa > 0 && n <= Math.min(k.tenor, 24)) {
			const bayar = Math.min(k.cicilan, sisa);
			baris.push(`Bulan ${n}: ${angka(bayar)} (sisa ${angka(sisa - bayar)})`);
			sisa -= bayar;
			n++;
		}
		return `*Jadwal Cicilan*\n\n${baris.join("\n")}`;
	}
	return "Aksi kredit tidak dikenal. Pilihan: tagihan, jadwal";
}

// ================= MEDIA: efek, palet =================
export async function efek(command, text, buffer) {
	const aksi = String(command || "").toLowerCase().replace(/^efek/, "");
	const b = numList(text);
	if (!buffer) return { teks: "Kirim atau reply gambar." };
	try {
		const img = await Jimp.read(buffer);
		if (aksi === "circle") img.circle();
		else if (aksi === "contain") img.contain({ w: 300, h: 300 });
		else if (aksi === "cover") img.cover({ w: 300, h: 300 });
		else if (aksi === "autocrop") img.autocrop();
		else if (aksi === "threshold") img.threshold({ max: Math.min(255, Math.max(1, b[0] || 128)) });
		else if (aksi === "quantize") img.quantize({ colors: Math.min(16, Math.max(2, b[0] || 8)) });
		else if (aksi === "dither") img.dither();
		else if (aksi === "scale") img.scale(Math.min(4, Math.max(0.1, b[0] || 0.5)));
		const hasil = await img.getBuffer(JimpMime.png);
		return { buffer: hasil, teks: `Efek ${aksi} diterapkan.` };
	} catch {
		return { teks: "Gagal memproses gambar." };
	}
}

export function palet(command, text) {
	const aksi = String(command || "").toLowerCase().replace(/^palet/, "");
	const rgb = heksKeRgb(String(text || "").trim().split(/\s+/)[0]);
	if (!rgb) return "Format: .palet " + aksi + " #ff0000";
	const [h, s, l] = rgbKeHsl(...rgb);
	if (aksi === "gelap") return `Gelap:\n${[0.15, 0.25, 0.35, 0.45].map((x) => rgbKeHeks(...hslKeRgb(h, s / 100, x))).join("\n")}`;
	if (aksi === "terang") return `Terang:\n${[0.55, 0.65, 0.75, 0.85].map((x) => rgbKeHeks(...hslKeRgb(h, s / 100, x))).join("\n")}`;
	if (aksi === "komplementer") return `Komplementer: ${rgbKeHeks(...hslKeRgb((h + 180) % 360, s / 100, l / 100))}`;
	if (aksi === "tetradik") return `Tetradik:\n${[0, 90, 180, 270].map((x) => rgbKeHeks(...hslKeRgb((h + x) % 360, s / 100, l / 100))).join("\n")}`;
	return "Aksi palet tidak dikenal. Pilihan: gelap, terang, komplementer, tetradik";
}

// ================= KEAMANAN: enkripsi, totp =================
export function enkripsi(command, text, buffer) {
	const aksi = String(command || "").toLowerCase().replace(/^enkripsi/, "");
	const t = String(text || "").trim();
	if (aksi === "file" || aksi === "dekripsifile") {
		if (!buffer) return { teks: "Reply berkas yang ingin diproses." };
		if (!t) return { teks: `Format: .enkripsi ${aksi} <sandi>` };
		if (aksi === "file") {
			const isi = enkripsiTeks(buffer.toString("base64"), t);
			return { teks: "Berkas terenkripsi. Kirim balik berkas ini dengan sandi yang sama untuk membuka.", buffer: Buffer.from(isi, "utf8"), nama: "terenkripsi.rynn.txt" };
		}
		const buka = dekripsiTeks(buffer.toString("utf8"), t);
		if (buka === null) return { teks: "Gagal membuka. Sandi salah atau teks rusak." };
		return { teks: "Berkas berhasil dibuka.", buffer: Buffer.from(buka, "base64"), nama: "terbuka.bin" };
	}
	if (aksi === "uri") {
		if (!t) return "Format: .enkripsi uri <teks> | <sandi>";
		const [pesan, sandi] = t.split("|").map((x) => x.trim());
		if (!pesan || !sandi) return "Format: .enkripsi uri <teks> | <sandi>";
		return `data:text/plain;base64,${Buffer.from(enkripsiTeks(pesan, sandi)).toString("base64")}`;
	}
	return "Aksi enkripsi tidak dikenal. Pilihan: file, dekripsifile, uri";
}

export function totp(command, text) {
	const aksi = String(command || "").toLowerCase().replace(/^totp/, "");
	if (aksi !== "uri") return "Aksi totp tidak dikenal. Pilihan: uri";
	const [rahasia, nama] = String(text || "").trim().split(/\s+/);
	if (!rahasia) return "Format: .totp uri <rahasia base32> [nama]";
	const kode = kodeTotp(rahasia);
	if (!kode) return "Rahasia base32 tidak valid.";
	const label = encodeURIComponent(`Rynn:${nama || "akun"}`);
	return `otpauth://totp/${label}?secret=${rahasia.toUpperCase()}&issuer=Rynn&period=30&digits=6\n\nKode saat ini: ${kode}`;
}

// ================= KOMUNITAS: forum, tantangan, klub =================
export function forum(command, text, { db, sender } = {}) {
	const aksi = String(command || "").toLowerCase().replace(/^forum/, "");
	const p = db?.forumV41 || {};
	const [nama, isi] = String(text || "").split("|").map((x) => x.trim());
	const k = String(nama || "").toLowerCase().trim().replace(/\s+/g, "-").slice(0, 24);
	const topik = p[k];
	if (aksi === "statistik") {
		const daftar = Object.values(p);
		return `*Statistik Forum*\n\nTopik: ${daftar.length}\nJawaban: ${daftar.reduce((s, x) => s + x.jawaban.length, 0)}\nDitutup: ${daftar.filter((x) => x.tutup).length}`;
	}
	if (!topik) return `Topik ${nama || "-"} tidak ditemukan.`;
	if (aksi === "pin") {
		if (!isi) return "Format: .forum pin <judul> | <teks pin>";
		topik.pin = isi.slice(0, 200);
		return "Pin disimpan.";
	}
	if (aksi === "tag") {
		if (!isi) return "Format: .forum tag <judul> | <tag>";
		topik.tag = isi.slice(0, 30);
		return `Tag: ${topik.tag}`;
	}
	if (aksi === "edit") {
		if (topik.pembuat !== sender) return "Hanya pembuat yang bisa mengedit.";
		if (!isi) return "Format: .forum edit <judul> | <isi baru>";
		topik.isi = isi.slice(0, 300);
		return "Isi topik diperbarui.";
	}
	if (aksi === "hapus") {
		if (topik.pembuat !== sender) return "Hanya pembuat yang bisa menghapus.";
		delete p[k];
		return "Topik dihapus.";
	}
	return "Aksi forum tidak dikenal. Pilihan: pin, tag, edit, hapus, statistik";
}

export function tantangan(command, text, { db, sender } = {}) {
	const aksi = String(command || "").toLowerCase().replace(/^tantangan/, "");
	const p = db?.tantanganV41 || {};
	const k = String(text || "").toLowerCase().trim().replace(/\s+/g, "-").slice(0, 24);
	const t = p[k];
	if (aksi === "statistik") {
		const daftar = Object.values(p);
		return `*Statistik Tantangan*\n\nTantangan: ${daftar.length}\nPeserta: ${daftar.reduce((s, x) => s + x.peserta.length, 0)}\nSelesai: ${daftar.reduce((s, x) => s + x.selesai.length, 0)}`;
	}
	if (!t) return `Tantangan ${text || "-"} tidak ditemukan.`;
	if (aksi === "progres") return `*${t.nama}*\n\nPeserta: ${t.peserta.length}\nSelesai: ${t.selesai.length}\nStatus: ${t.tutup ? "ditutup" : "aktif"}`;
	if (aksi === "klaim") {
		if (!t.selesai.includes(sender)) return "Selesaikan dulu tantangannya.";
		t.klaim ||= [];
		if (t.klaim.includes(sender)) return "Hadiah sudah diklaim.";
		t.klaim.push(sender);
		const u = db?.users?.[sender];
		// Hadiah mengikuti setelan pembuat tantangan, bawaan 5.
		const hadiah = Math.max(1, Math.min(50, Number(t.hadiah) || 5));
		if (u) u.poin = (u.poin || 0) + hadiah;
		return `Klaim berhasil: +${hadiah} poin.`;
	}
	return "Aksi tantangan tidak dikenal. Pilihan: progres, klaim, statistik";
}

export function klub(command, text, { db, sender } = {}) {
	const aksi = String(command || "").toLowerCase().replace(/^klub/, "");
	const b = String(text || "").trim().split(/\s+/).filter(Boolean);
	const k = String(b[0] || "").toLowerCase().slice(0, 24);
	const klub = db?.klubV40?.[k];
	if (aksi === "peringkat") {
		const isi = Object.values(db?.klubV40 || {}).map((x) => ({ nama: x.nama, kas: x.kas || 0 })).filter((x) => x.kas > 0).sort((a, c) => c.kas - a.kas).slice(0, 10);
		if (!isi.length) return "Belum ada kas klub.";
		return `*Peringkat Klub*\n\n${isi.map((x, i) => `${i + 1}. ${x.nama}: ${angka(x.kas)}`).join("\n")}`;
	}
	if (!klub) return `Klub ${b[0] || "-"} tidak ditemukan.`;
	if (!klub.anggota.includes(sender)) return "Khusus anggota klub.";
	const sisa = b.slice(1).join(" ");
	if (aksi === "kas") {
		if (!sisa) return `Kas klub: ${angka(klub.kas || 0)}\nIsi: .klub kas <nama> <jumlah>`;
		const n = Number(b[1]);
		if (!Number.isInteger(n) || n === 0) return "Format: .klub kas <nama> <jumlah>";
		klub.kas = Math.max(0, (klub.kas || 0) + n);
		return `Kas klub: ${angka(klub.kas)}`;
	}
	if (aksi === "tugas") {
		klub.tugas ||= [];
		if (!sisa) return `Tugas: ${klub.tugas.length}\n${klub.tugas.map((x, i) => `${i + 1}. ${x.selesai ? "[v]" : "[ ]"} ${x.teks}`).join("\n")}`;
		if (klub.tugas.length >= 20) return "Tugas klub penuh.";
		klub.tugas.push({ teks: sisa.slice(0, 120), selesai: false });
		return `Tugas ditambah. Total ${klub.tugas.length}.`;
	}
	if (aksi === "poll") {
		klub.poll ||= { opsi: {}, suara: {} };
		if (!sisa) {
			const hitung = {};
			for (const x of Object.values(klub.poll.suara)) hitung[x] = (hitung[x] || 0) + 1;
			return `*Poll Klub*\n\n${Object.keys(klub.poll.opsi).map((x) => `${x}: ${hitung[x] || 0}`).join("\n") || "(belum ada opsi)"}\nBuat opsi: .klub poll <nama> <opsi>`;
		}
		const opsi = kunciAman(b.slice(1).join(" "), 30);
		if (!opsi) return "Format: .klub poll <nama> <opsi>";
		if (klub.poll.opsi[opsi]) {
			klub.poll.suara[sender] = opsi;
			return `Suara kamu untuk ${opsi} dicatat.`;
		}
		if (Object.keys(klub.poll.opsi).length >= 10) return "Opsi poll maksimal 10.";
		klub.poll.opsi[opsi] = true;
		return `Opsi ${opsi} ditambah.`;
	}
	return "Aksi klub tidak dikenal. Pilihan: kas, tugas, poll, peringkat";
}

// ================= GRUP: kas, absen, tugas =================
export function kas(command, text, { db, chat } = {}) {
	const aksi = String(command || "").toLowerCase().replace(/^kas/, "");
	const k = db?.kasV41?.[chat];
	if (!k) return "Kas grup belum dibuka.";
	if (aksi === "anggota") {
		const isi = Object.entries(k.utang || {});
		if (!isi.length) return "Belum ada anggota berutang.";
		return `*Anggota Kas*\n\n${isi.map(([n, v], i) => `${i + 1}. ${n}: ${angka(v)}`).join("\n")}`;
	}
	if (aksi === "laporan") {
		const masuk = k.catatan.filter((x) => x.jenis === "masuk").reduce((s, x) => s + x.jumlah, 0);
		const keluar = k.catatan.filter((x) => x.jenis === "keluar").reduce((s, x) => s + x.jumlah, 0);
		return `*Laporan Kas*\n\nSaldo: ${angka(k.saldo)}\nMasuk: ${angka(masuk)}\nKeluar: ${angka(keluar)}\nTransaksi: ${k.catatan.length}`;
	}
	if (aksi === "grafik") {
		const terakhir = k.catatan.slice(-8);
		if (!terakhir.length) return "Belum ada transaksi.";
		const maks = Math.max(...terakhir.map((x) => x.jumlah));
		return `*Grafik Kas*\n\n${terakhir.map((x) => `${x.jenis.padEnd(6)} ${"#".repeat(Math.max(1, Math.round((x.jumlah / maks) * 10)))} ${angka(x.jumlah)}`).join("\n")}`;
	}
	return "Aksi kas tidak dikenal. Pilihan: anggota, laporan, grafik";
}

export function absen(command, text, { db, chat, sender } = {}) {
	const aksi = String(command || "").toLowerCase().replace(/^absen/, "");
	const hari = new Date().toISOString().slice(0, 10);
	const kunci = `${chat}:${hari}`;
	db.presensi ||= {};
	db.presensi[kunci] ||= {};
	if (aksi === "semua") {
		const isi = Object.entries(db.presensi[kunci]);
		if (!isi.length) return "Belum ada presensi hari ini.";
		return `*Presensi ${hari}*\n\n${isi.map(([n, v], i) => `${i + 1}. ${n.split("@")[0]}: ${v}`).join("\n")}`;
	}
	if (aksi === "izin" || aksi === "sakit") {
		db.presensi[kunci][sender] = aksi;
		return `Presensi *${aksi}* tercatat untuk hari ini.`;
	}
	return "Aksi absen tidak dikenal. Pilihan: izin, sakit, semua";
}

export function tugas(command, text, { db, sender } = {}) {
	const aksi = String(command || "").toLowerCase().replace(/^tugas/, "");
	const u = db?.users?.[sender];
	const list = u?.tugas || [];
	const b = String(text || "").trim().split(/\s+/).filter(Boolean);
	const id = b[0];
	const t = list.find((x) => x.id === id);
	if (!id || !t) return `Format: .tugas ${aksi} <id> <nilai>\nLihat id dengan .tugaslist`;
	const isi = b.slice(1).join(" ");
	if (aksi === "sub") {
		if (!isi) return `Subtugas: ${(t.sub || []).join(", ") || "(kosong)"}\nFormat: .tugas sub <id> <teks>`;
		t.sub = [...(t.sub || []), isi.slice(0, 80)].slice(-10);
		return `Subtugas ditambah. Total ${t.sub.length}.`;
	}
	if (aksi === "prioritas") {
		const p = isi.toLowerCase();
		if (!["rendah", "sedang", "tinggi"].includes(p)) return "Prioritas: rendah, sedang, tinggi.";
		t.prioritas = p;
		return `Prioritas ${p} untuk ${t.tugas}.`;
	}
	if (aksi === "deadline") {
		if (!/^\d{4}-\d{2}-\d{2}$/.test(isi)) return "Format: .tugas deadline <id> YYYY-MM-DD";
		t.deadline = isi;
		return `Deadline ${isi} untuk ${t.tugas}.`;
	}
	return "Aksi tugas tidak dikenal. Pilihan: sub, prioritas, deadline";
}

// ================= UMUM: kontak, pengingat =================
export function kontak(command, text, { db, sender } = {}) {
	const aksi = String(command || "").toLowerCase().replace(/^kontak/, "");
	const list = db?.kontakV41?.[sender] || [];
	const b = String(text || "").trim().split(/\s+/).filter(Boolean);
	const i = Number(b[0]) - 1;
	if (!Number.isInteger(i) || i < 0 || i >= list.length) return `Format: .kontak ${aksi} <nomor> ...\nLihat nomor dengan .kontak daftar`;
	if (aksi === "ubah") {
		const [nama, nomor] = b.slice(1).join(" ").split("|").map((x) => x.trim());
		if (!nama) return "Format: .kontak ubah <nomor> <nama> | <nomor telepon>";
		list[i].nama = nama.slice(0, 40);
		if (nomor) list[i].nomor = nomor.slice(0, 30);
		return "Kontak diperbarui.";
	}
	if (aksi === "grup") {
		list[i].grup = b.slice(1).join(" ").slice(0, 20);
		return `Grup ${list[i].grup || "-"} diset.`;
	}
	if (aksi === "favorit") {
		list[i].favorit = !list[i].favorit;
		return `Favorit: ${list[i].favorit ? "aktif" : "nonaktif"}.`;
	}
	return "Aksi kontak tidak dikenal. Pilihan: ubah, grup, favorit";
}

export function pengingat(command, text, { db, sender } = {}) {
	const aksi = String(command || "").toLowerCase().replace(/^pengingat/, "");
	db.reminders ||= {};
	const list = db.reminders[sender] || [];
	const b = String(text || "").trim().split(/\s+/).filter(Boolean);
	const i = Number(b[0]) - 1;
	if (!Number.isInteger(i) || i < 0 || i >= list.length) return `Format: .pengingat ${aksi} <nomor>\nLihat daftar dengan .pengingatdaftar`;
	if (aksi === "ulang") {
		const menit = Number(b[1]) || 60;
		const asal = list[i];
		list.push({ id: asal.id + "u" + Date.now().toString(36).slice(-3), text: asal.text, due: Date.now() + menit * 60000, repeat: asal.repeat || "sekali" });
		return `Pengingat disalin, jatuh tempo ${menit} menit lagi.`;
	}
	if (aksi === "selesai") {
		list.splice(i, 1);
		if (!list.length) delete db.reminders[sender];
		return "Pengingat dihapus.";
	}
	return "Aksi pengingat tidak dikenal. Pilihan: ulang, selesai";
}

// ================= AI: prompt =================
export function prompt(command, text, { db, sender } = {}) {
	const aksi = String(command || "").toLowerCase().replace(/^prompt/, "");
	const peta = db?.promptV41?.[sender] || {};
	const t = String(text || "").trim();
	if (aksi === "variabel") {
		if (!t) return "Format: .prompt variabel <nama prompt>";
		const isi = peta[t.toLowerCase()] || "";
		const v = [...new Set([...isi.matchAll(/\{\{([^}]+)\}\}/g)].map((m) => m[1]))];
		return v.length ? `Variabel: ${v.join(", ")}` : "Prompt tidak punya variabel {{...}}.";
	}
	if (aksi === "acak") {
		const nama = ["ringkas", "jelaskan", "review", "rencana"];
		return `Prompt acak: ${nama[Math.floor(Math.random() * nama.length)]}\nCoba .prompt lihat <nama>`;
	}
	if (aksi === "kategori") {
		const nama = Object.keys(peta);
		if (!nama.length) return "Belum ada prompt pribadi.";
		const kat = {};
		for (const n of nama) {
			const k = n.split("-")[0].slice(0, 8);
			(kat[k] ||= []).push(n);
		}
		return Object.entries(kat).map(([k, v]) => `${k}: ${v.join(", ")}`).join("\n");
	}
	if (aksi === "favorit") {
		if (!t) return `Favorit: ${(db.users?.[sender]?.promptFavoritV47 || []).join(", ") || "(kosong)"}`;
		const u = db.users?.[sender];
		if (!u) return "Data pengguna belum ada.";
		u.promptFavoritV47 = [...new Set([...(u.promptFavoritV47 || []), t.toLowerCase()])].slice(-10);
		return `${t} difavoritkan.`;
	}
	if (aksi === "impor") {
		if (!t) return "Format: .prompt impor <nama> | <isi> ;; <nama> | <isi>";
		const u = db.users?.[sender];
		if (!u) return "Data pengguna belum ada.";
		db.promptV41 ||= {};
		db.promptV41[sender] ||= {};
		let n = 0;
		for (const bagian of t.split(";;")) {
			const [nama, isi] = bagian.split("|").map((x) => x.trim());
			if (!nama || !isi) continue;
			if (Object.keys(db.promptV41[sender]).length >= 30) break;
			db.promptV41[sender][nama.toLowerCase().slice(0, 20)] = isi.slice(0, 400);
			n++;
		}
		return `${n} prompt diimpor.`;
	}
	return "Aksi prompt tidak dikenal. Pilihan: variabel, acak, kategori, favorit, impor";
}

// ================= STATISTIK: statistikku, bagan =================
export function statistikku(command, text, { db, sender } = {}) {
	const aksi = String(command || "").toLowerCase().replace(/^statistikku/, "");
	const u = db?.users?.[sender];
	if (!u) return "Data pengguna belum ada.";
	if (aksi === "bulan") {
		const per = u.riwayatTanggal || {};
		const bulan = new Date().toISOString().slice(0, 7);
		const jumlah = Object.entries(per).filter(([t]) => t.startsWith(bulan)).reduce((s, [, v]) => s + v.length, 0);
		return `Perintah bulan ini (${bulan}): ${jumlah}`;
	}
	if (aksi === "hari") {
		const hari = new Date().toISOString().slice(0, 10);
		return `Perintah hari ini (${hari}): ${(u.riwayatTanggal?.[hari] || []).length}`;
	}
	if (aksi === "kategori") {
		const hitung = {};
		for (const c of u.riwayat || []) {
			const k = infoCommand(c)?.kategori || "Lain";
			hitung[k] = (hitung[k] || 0) + 1;
		}
		const isi = Object.entries(hitung).sort((a, b) => b[1] - a[1]).slice(0, 10);
		return isi.length ? `*Kategori Terpakai*\n\n${isi.map(([k, v]) => `${k}: ${v}`).join("\n")}` : "Riwayat masih kosong.";
	}
	if (aksi === "hadiah") {
		const h = u.hadiahV40 || {};
		return `*Hadiah*\n\nHari: ${h.hari || "-"}\nPoin: ${h.poin || 0}/${50}\nUang: ${h.uang || 0}/${10000}\nAktivitas tercatat: ${(u.aktivitasV43 || []).length}`;
	}
	return "Aksi statistikku tidak dikenal. Pilihan: bulan, hari, kategori, hadiah";
}

export function bagan(command, text) {
	const aksi = String(command || "").toLowerCase().replace(/^bagan/, "");
	const data = numList(text);
	if (data.length < 2) return "Masukkan minimal 2 angka.";
	if (aksi === "histogram") {
		const min = Math.min(...data);
		const maks = Math.max(...data);
		const n = Math.min(10, Math.max(2, Math.ceil(Math.sqrt(data.length))));
		const lebar = (maks - min) / n || 1;
		const bin = Array(n).fill(0);
		for (const x of data) bin[Math.min(n - 1, Math.floor((x - min) / lebar))]++;
		const maksBin = Math.max(...bin);
		return bin.map((c, i) => `${(min + i * lebar).toFixed(2).padStart(7)} ${"#".repeat(Math.round((c / maksBin) * 20))} ${c}`).join("\n");
	}
	if (aksi === "kurva") {
		const mean = data.reduce((s, x) => s + x, 0) / data.length;
		const sd = Math.sqrt(data.reduce((s, x) => s + (x - mean) ** 2, 0) / data.length) || 1;
		const baris = [];
		for (let i = 9; i >= 0; i--) {
			const y = mean - sd * 2.5 + (i / 9) * sd * 5;
			const z = Math.exp(-((y - mean) ** 2) / (2 * sd * sd));
			baris.push(`${y.toFixed(1).padStart(6)} ${"*".repeat(Math.max(0, Math.round(z * 30)))}`);
		}
		return `Kurva normal (rata ${mean.toFixed(2)}, sd ${sd.toFixed(2)})\n${baris.join("\n")}`;
	}
	if (aksi === "area") {
		const maks = Math.max(...data);
		const baris = [];
		for (let t = 5; t >= 1; t--) {
			const batas = (maks * t) / 5;
			baris.push(data.map((x) => (x >= batas ? "#" : " ")).join(" "));
		}
		baris.push(data.map((x) => String(x).slice(0, 1)).join(" "));
		return baris.join("\n");
	}
	return "Aksi bagan tidak dikenal. Pilihan: histogram, kurva, area";
}

// ================= PENCARIAN: cari =================
export function cari(command, text) {
	const aksi = String(command || "").toLowerCase().replace(/^cari/, "");
	const t = String(text || "").trim();
	if (aksi === "fuzzy") {
		if (!t) return "Format: .cari fuzzy <kata>";
		const daftar = daftarCommandV2().map((e) => e.command);
		const skor = daftar.map((n) => {
			let sama = 0;
			const pendek = Math.min(n.length, t.length);
			for (let i = 0; i < pendek; i++) if (n[i] === t[i]) sama++;
			return { n, s: sama / Math.max(n.length, t.length) };
		}).filter((x) => x.s >= 0.5).sort((a, b) => b.s - a.s).slice(0, 10);
		return skor.length ? `Mirip ${t}:\n${skor.map((x) => `- ${x.n} (${Math.round(x.s * 100)}%)`).join("\n")}` : `Tidak ada yang mirip ${t}.`;
	}
	if (aksi === "tag" || aksi === "kategori") {
		const kategori = [...new Set(daftarCommandV2().filter((e) => !e.hidden).map((e) => e.kategori))].sort();
		if (!t) return `*Kategori*\n\n${kategori.map((k) => `- ${k}`).join("\n")}\nKetik .cari kategori <nama>`;
		const k = kategori.find((x) => x.toLowerCase() === t.toLowerCase());
		if (!k) return `Kategori ${t} tidak ada. Pilihan: ${kategori.join(", ")}`;
		const isi = daftarCommandV2().filter((e) => e.kategori === k && !e.hidden).map((e) => e.command);
		return `*${k}* (${isi.length})\n\n${isi.slice(0, 40).join(", ")}`;
	}
	if (aksi === "contoh") {
		if (!t) return "Format: .cari contoh <perintah>";
		const e = infoCommand(t);
		return e ? `.${e.command}\nContoh: ${e.contoh}\nKategori: ${e.kategori}\nDeskripsi: ${e.deskripsi || "-"}` : `Perintah ${t} tidak ditemukan.`;
	}
	return "Aksi cari tidak dikenal. Pilihan: fuzzy, tag, kategori, contoh";
}

// ================= TURNAMEN =================
export function turnamen(command, text, { db, chat } = {}) {
	const aksi = String(command || "").toLowerCase().replace(/^turnamen/, "");
	db.turnamen ||= {};
	const s = db.turnamen[chat];
	if (aksi === "statistik") {
		const aktif = Object.keys(db.turnamen).length;
		if (!s) return `Tidak ada turnamen di chat ini. Turnamen aktif di ${aktif} chat.`;
		return `*Statistik Turnamen*\n\nPeserta: ${(s.peserta || []).length}\nBracket: ${s.bracket ? "sudah" : "belum"}\nHasil: ${(s.hasil || []).length}\nTurnamen aktif: ${aktif}`;
	}
	if (!s) return "Turnamen belum dibuat di chat ini. Ketik .turnamen buat";
	if (aksi === "ulang") {
		delete s.bracket;
		delete s.hasil;
		return "Bracket direset. Peserta dipertahankan.";
	}
	if (aksi === "batal") {
		delete db.turnamen[chat];
		return "Turnamen dibatalkan dan dihapus.";
	}
	return "Aksi turnamen tidak dikenal. Pilihan: ulang, batal, statistik";
}

// ================= BOT =================
export function bot(command, text) {
	const aksi = String(command || "").toLowerCase().replace(/^bot/, "");
	const paket = infoPaket();
	if (!aksi || aksi === "info") return `*${global.botname || "Rynn"}*\nVersi ${paket.version}\nNode ${process.version}\nPlatform ${process.platform} ${process.arch}`;
	if (aksi === "fitur") {
		const st = statistikRegistry();
		return `*Fitur*\n\nPerintah terdaftar: ${st.terdaftar}\nTersembunyi: ${st.tersembunyi}\nKategori: ${st.kategori}\nBerbayar limit: ${st.berbayar}`;
	}
	if (aksi === "versi") return `Versi bot: ${paket.version}\nVersi Node: ${process.version}`;
	if (aksi === "waktu") return `Uptime: ${Math.floor(process.uptime() / 60)} menit`;
	if (aksi === "zona") return `Zona waktu: ${global.timezone || "-"}\nLocale: ${global.locale || "-"}`;
	if (aksi === "dependensi") return `Dependency: ${Object.keys(paket.dependencies || {}).length}\nDev: ${Object.keys(paket.devDependencies || {}).length}\nMesin Node: ${paket.engines?.node || "-"}`;
	return "Aksi bot tidak dikenal. Pilihan: info, fitur, versi, waktu, zona, dependensi";
}
