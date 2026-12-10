// Perluasan v48 untuk keluarga lama. Satu fungsi per keluarga.

import os from "os";
import fs from "fs";
import { infoPaket } from "../info-paket.js";
import { kunciAman } from "../kunci-aman.js";
import { hargaSaham } from "../v41/saham.js";

const MAKS_TEKS = 1500;

function angka(n, satuan = "") {
	if (!Number.isFinite(n)) return "-";
	return `${n.toLocaleString("id-ID", { maximumFractionDigits: 4 })}${satuan ? " " + satuan : ""}`;
}

function numList(teks) {
	return String(teks || "").split(/[\s,;]+/).filter((x) => x.trim() !== "").map(Number).filter((x) => Number.isFinite(x));
}

// ================= fisika =================
export function fisika(command, text) {
	const aksi = String(command || "").toLowerCase().replace(/^fisika/, "");
	const b = numList(text);
	if (aksi === "potensial") {
		if (b.length < 3) return "Format: .fisika potensial <massa kg> <gravitasi> <tinggi m>";
		return `Energi potensial = ${angka(b[0] * b[1] * b[2], "J")}`;
	}
	if (aksi === "induksi") {
		if (b.length < 3) return "Format: .fisika induksi <B tesla> <panjang m> <kecepatan m/s>";
		return `GGL induksi = ${angka(b[0] * b[1] * b[2], "V")}`;
	}
	if (aksi === "termodinamika") {
		if (b.length < 3) return "Format: .fisika termodinamika <tekanan Pa> <deltaVolume m3> <deltaSuhu K>";
		const kerja = b[0] * b[1];
		return `Kerja = ${angka(kerja, "J")}\nPerubahan energi dalam (3/2 nR dT, n=1) = ${angka(1.5 * 8.314 * b[2], "J")}`;
	}
	if (aksi === "relativitas") {
		if (b.length < 1 || !(b[0] >= 0 && b[0] < 1)) return "Format: .fisika relativitas <v/c 0 sampai 0,99>";
		const gamma = 1 / Math.sqrt(1 - b[0] * b[0]);
		return `Faktor Lorentz = ${angka(gamma)}\nWaktu bergerak melambat ${angka(gamma)} kali.`;
	}
	return "Aksi fisika tidak dikenal. Pilihan: potensial, induksi, termodinamika, relativitas";
}

// ================= matematika =================
function mod(a, n) {
	return ((a % n) + n) % n;
}

function egcd(a, b) {
	if (b === 0) return [a, 1, 0];
	const [g, x, y] = egcd(b, a % b);
	return [g, y, x - Math.floor(a / b) * y];
}

export function matematika(command, text) {
	const aksi = String(command || "").toLowerCase().replace(/^matematika/, "");
	const b = numList(text);
	if (aksi === "modul") {
		if (b.length < 2 || b[1] === 0) return "Format: .matematika modul <angka> <modulus bukan 0>";
		return `${b[0]} mod ${b[1]} = ${mod(b[0], b[1])}`;
	}
	if (aksi === "inversmod") {
		if (b.length < 2 || b[1] <= 1) return "Format: .matematika inversmod <angka> <modulus > 1>";
		const [g, x] = egcd(mod(b[0], b[1]), b[1]);
		return g === 1 ? `Invers ${b[0]} mod ${b[1]} = ${mod(x, b[1])}` : `Tidak ada invers karena gcd = ${g}.`;
	}
	if (aksi === "phimod") {
		if (b.length < 1 || b[0] < 1) return "Format: .matematika phimod <n>";
		const n = Math.floor(b[0]);
		let h = n;
		let m = n;
		for (let p = 2; p * p <= m; p++) {
			if (m % p === 0) {
				while (m % p === 0) m /= p;
				h -= h / p;
			}
		}
		if (m > 1) h -= h / m;
		return `phi(${n}) = ${Math.round(h)}`;
	}
	if (aksi === "kongruen") {
		if (b.length < 3) return "Format: .matematika kongruen <a> <b> <modulus>";
		const [a, c, n] = b;
		if (n === 0) return "Modulus tidak boleh 0.";
		return `${a} kongruen ${c} mod ${n}: ${mod(a - c, n) === 0 ? "benar" : "salah"}`;
	}
	return "Aksi matematika tidak dikenal. Pilihan: modul, inversmod, phimod, kongruen";
}

// ================= kartu =================
const SUIT = ["S", "H", "D", "C"];
const NILAI = ["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"];

function dek() {
	const d = [];
	for (const s of SUIT) for (let i = 0; i < 13; i++) d.push({ n: i + 1, s });
	return d.sort(() => Math.random() - 0.5);
}

function kartuTeks(k) {
	return NILAI[k.n - 1] + k.s;
}

function nilai21(kartu) {
	let total = kartu.reduce((s, k) => s + (k.n === 1 ? 11 : Math.min(10, k.n)), 0);
	let as = kartu.filter((k) => k.n === 1).length;
	while (total > 21 && as > 0) {
		total -= 10;
		as--;
	}
	return total;
}

function peringkatPoker(kartu) {
	const n = kartu.map((k) => k.n).sort((a, b) => a - b);
	const suit = new Set(kartu.map((k) => k.s));
	const hitung = new Map();
	for (const x of n) hitung.set(x, (hitung.get(x) || 0) + 1);
	const v = [...hitung.values()].sort((a, b) => b - a);
	const flush = suit.size === 1;
	const straight = n.every((x, i) => i === 0 || x === n[i - 1] + 1);
	if (flush && straight) return "Straight flush";
	if (v[0] === 4) return "Four of a kind";
	if (v[0] === 3 && v[1] === 2) return "Full house";
	if (flush) return "Flush";
	if (straight) return "Straight";
	if (v[0] === 3) return "Three of a kind";
	if (v[0] === 2 && v[1] === 2) return "Two pair";
	if (v[0] === 2) return "One pair";
	return "High card";
}

export function kartu(command, text) {
	const aksi = String(command || "").toLowerCase().replace(/^kartu/, "");
	if (aksi === "blackjack") {
		const d = dek();
		const pemain = [d.pop(), d.pop()];
		const bandar = [d.pop(), d.pop()];
		while (nilai21(pemain) < 17) pemain.push(d.pop());
		while (nilai21(bandar) < 17) bandar.push(d.pop());
		const p = nilai21(pemain);
		const b = nilai21(bandar);
		const hasil = p > 21 ? "kalah" : b > 21 || p > b ? "menang" : p === b ? "seri" : "kalah";
		return `Blackjack\nKamu: ${pemain.map(kartuTeks).join(" ")} = ${p}\nBandar: ${bandar.map(kartuTeks).join(" ")} = ${b}\nHasil: ${hasil}`;
	}
	if (aksi === "baccarat") {
		const d = dek();
		const pemain = [d.pop(), d.pop()];
		const bandar = [d.pop(), d.pop()];
		const total = (k) => k.reduce((s, x) => s + (x.n >= 10 ? 0 : x.n), 0) % 10;
		const p = total(pemain);
		const b = total(bandar);
		return `Baccarat\nPemain: ${pemain.map(kartuTeks).join(" ")} = ${p}\nBandar: ${bandar.map(kartuTeks).join(" ")} = ${b}\nHasil: ${p > b ? "pemain" : b > p ? "bandar" : "seri"}`;
	}
	if (aksi === "poker") {
		const d = dek();
		const tangan = [d.pop(), d.pop(), d.pop(), d.pop(), d.pop()];
		return `Poker\nKartu: ${tangan.map(kartuTeks).join(" ")}\nKombinasi: ${peringkatPoker(tangan)}`;
	}
	if (aksi === "remi") {
		const d = dek();
		const tangan = [d.pop(), d.pop(), d.pop(), d.pop(), d.pop(), d.pop(), d.pop()];
		const hitung = new Map();
		for (const k of tangan) hitung.set(k.n, (hitung.get(k.n) || 0) + 1);
		const pasangan = [...hitung.values()].filter((x) => x >= 2).length;
		const n = tangan.map((k) => k.n).sort((a, b) => a - b);
		let deret = 0;
		for (let i = 1; i < n.length; i++) if (n[i] === n[i - 1] + 1) deret++;
		return `Remi\nKartu: ${tangan.map(kartuTeks).join(" ")}\nPasangan: ${pasangan}\nDeret berurutan: ${deret}`;
	}
	return "Aksi kartu tidak dikenal. Pilihan: blackjack, baccarat, poker, remi";
}

// ================= warung =================
export function warung(command, text, { db, chat } = {}) {
	const aksi = String(command || "").toLowerCase().replace(/^warung/, "");
	const w = db?.warungV40?.[chat];
	if (!w) return "Warung belum dibuka.";
	const b = String(text || "").trim().split(/\s+/).filter(Boolean);
	if (aksi === "rekrut") {
		w.pekerja ||= 0;
		if (w.pekerja >= 5) return "Pekerja maksimal 5.";
		if (w.uang < 1000) return `Butuh 1.000. Uang ${angka(w.uang)}.`;
		w.uang -= 1000;
		w.pekerja++;
		return `Pekerja: ${w.pekerja}. Uang: ${angka(w.uang)}`;
	}
	if (aksi === "iklan") {
		if (w.uang < 500) return `Butuh 500. Uang ${angka(w.uang)}.`;
		w.uang -= 500;
		w.iklanSampai = Date.now() + 60 * 60 * 1000;
		return "Iklan aktif 1 jam. Harga jual naik 10 persen.";
	}
	if (aksi === "produk") {
		const nama = String(b[0] || "").toLowerCase().slice(0, 20);
		const harga = Number(b[1]);
		if (!nama || !(harga > 0)) return "Format: .warung produk <nama> <harga>";
		if (!w.stok[nama] && Object.keys(w.stok).length >= 20) return "Jenis barang maksimal 20.";
		w.stok[nama] ||= { jumlah: 0, harga };
		w.stok[nama].harga = harga;
		return `Produk ${nama} terdaftar dengan harga ${angka(harga)}.`;
	}
	return "Aksi warung tidak dikenal. Pilihan: rekrut, iklan, produk";
}

// ================= saham =================
function eksekusiOrder(u) {
	const hasil = [];
	u.sahamV41 ||= {};
	u.sahamOrderV48 = (u.sahamOrderV48 || []).filter((o) => {
		const harga = hargaSaham(o.kode);
		if (harga === null || harga > o.hargaLimit) return true;
		const total = harga * o.lot * 100;
		if ((u.money || 0) < total) return true;
		if (!u.sahamV41[o.kode] && Object.keys(u.sahamV41).length >= 8) return true;
		u.money -= total;
		const lama = u.sahamV41[o.kode] || { lot: 0, total: 0 };
		u.sahamV41[o.kode] = { lot: lama.lot + o.lot, total: lama.total + total };
		u.sahamRiwayatV41 = [...(u.sahamRiwayatV41 || []), { teks: `order ${o.kode} ${o.lot} lot @ ${harga}`, at: Date.now() }].slice(-20);
		hasil.push(`${o.kode} ${o.lot} lot @ ${harga}`);
		return false;
	});
	return hasil;
}

export function saham(command, text, { db, sender } = {}) {
	const aksi = String(command || "").toLowerCase().replace(/^saham/, "");
	const u = db?.users?.[sender];
	if (!u) return "Data pengguna belum ada.";
	if (aksi === "rekap") {
		const terisi = eksekusiOrder(u);
		const saham = Object.entries(u.sahamV41 || {});
		const order = u.sahamOrderV48 || [];
		return `*Rekap Saham*\n\nJenis dimiliki: ${saham.length}\nLot total: ${saham.reduce((s, [, v]) => s + (v.lot || 0), 0)}\nOrder aktif: ${order.length}\nOrder terisi otomatis: ${terisi.length ? terisi.join(", ") : "-"}\nWatchlist: ${(u.sahamWatchV47 || []).join(", ") || "-"}`;
	}
	if (aksi === "order") {
		const [kodeRaw, lotRaw, limitRaw] = String(text || "").trim().split(/\s+/);
		const kode = String(kodeRaw || "").toUpperCase();
		const lot = Number(lotRaw);
		const hargaLimit = Number(limitRaw);
		if (!kode || !Number.isInteger(lot) || lot < 1 || !(hargaLimit > 0)) return "Format: .saham order <kode> <lot> <harga limit>";
		const harga = hargaSaham(kode);
		if (harga === null) return `Kode ${kode} tidak dikenal.`;
		u.sahamOrderV48 ||= [];
		if (u.sahamOrderV48.length >= 5) return "Order maksimal 5.";
		u.sahamOrderV48.push({ kode, lot, hargaLimit, at: Date.now() });
		const terisi = eksekusiOrder(u);
		if (terisi.length) return `Order langsung terisi: ${terisi.join(", ")}.`;
		return `Order ${kode} ${lot} lot pada limit ${angka(hargaLimit)} disimpan. Harga sekarang ${angka(harga)}.`;
	}
	return "Aksi saham tidak dikenal. Pilihan: order, rekap";
}


// ================= kredit =================
export function kredit(command, text, { db, sender } = {}) {
	const aksi = String(command || "").toLowerCase().replace(/^kredit/, "");
	const u = db?.users?.[sender];
	const k = u?.kreditV41;
	if (!k || k.sisa <= 0) return "Tidak ada kredit aktif.";
	const b = String(text || "").trim().split(/\s+/).filter(Boolean);
	if (aksi === "denda") {
		const denda = Math.ceil(k.sisa * 0.01);
		k.sisa += denda;
		return `Denda keterlambatan 1 persen: ${angka(denda)}. Sisa ${angka(k.sisa)}.`;
	}
	if (aksi === "percepat") {
		const n = Number(b[0]);
		if (!Number.isInteger(n) || n < 1) return "Format: .kredit percepat <jumlah>";
		const bayar = Math.min(n, k.sisa);
		if ((u.money || 0) < bayar) return `Uang tidak cukup. Butuh ${angka(bayar)}.`;
		u.money -= bayar;
		k.sisa -= bayar;
		k.dibayar += bayar;
		(u.kreditRiwayatV41 ||= []).push({ teks: `percepat ${angka(bayar)}`, at: Date.now() });
		if (k.sisa <= 0) {
			delete u.kreditV41;
			return "Kredit lunas lebih cepat.";
		}
		return `Dipercepat ${angka(bayar)}. Sisa ${angka(k.sisa)}.`;
	}
	return "Aksi kredit tidak dikenal. Pilihan: denda, percepat";
}

// ================= markdown =================
export function markdown(command, text) {
	const aksi = String(command || "").toLowerCase().replace(/^markdown/, "");
	const t = String(text || "").trim();
	if (!t) return "Masukkan teksnya.";
	if (aksi === "kode") return t.includes("\n") ? "```\n" + t + "\n```" : "`" + t + "`";
	if (aksi === "kutipan") return t.split("\n").map((x) => "> " + x).join("\n");
	if (aksi === "tabel") {
		const baris = t.split(";").map((x) => x.split(",").map((y) => y.trim()));
		if (baris.length < 2) return "Format: .markdown tabel a,b ; 1,2";
		const kolom = Math.max(...baris.map((x) => x.length));
		const head = baris[0].map((x) => x.padEnd(4)).join(" | ");
		const garis = Array.from({ length: kolom }, () => "---").join(" | ");
		const isi = baris.slice(1).map((x) => x.map((y, i) => (y || "").padEnd(Math.max(4, (baris[0][i] || "").length))).join(" | "));
		return `| ${head} |\n| ${garis} |\n${isi.map((x) => `| ${x} |`).join("\n")}`;
	}
	return "Aksi markdown tidak dikenal. Pilihan: kode, tabel, kutipan";
}

// ================= json =================
export function json(command, text) {
	const aksi = String(command || "").toLowerCase().replace(/^json/, "");
	const t = String(text || "").trim();
	if (!t) return "Masukkan JSON. Contoh: {\"a\":1}";
	try {
		const data = JSON.parse(t);
		if (aksi === "format") return JSON.stringify(data, null, 2).slice(0, 3500);
		if (aksi === "minify") return JSON.stringify(data);
		if (aksi === "validasi") {
			const jenis = Array.isArray(data) ? "array" : data === null ? "null" : typeof data;
			const kunci = data && typeof data === "object" && !Array.isArray(data) ? Object.keys(data).length : Array.isArray(data) ? data.length : 0;
			return `JSON valid.\nJenis: ${jenis}\nIsi: ${kunci}`;
		}
	} catch (e) {
		return aksi === "validasi" ? `JSON tidak valid: ${e.message}` : "JSON tidak valid.";
	}
	return "Aksi json tidak dikenal. Pilihan: format, minify, validasi";
}

// ================= forum =================
export function forum(command, text, { db, sender, isCreator } = {}) {
	const aksi = String(command || "").toLowerCase().replace(/^forum/, "");
	const p = db?.forumV41 || {};
	const [nama, isi] = String(text || "").split("|").map((x) => x.trim());
	const k = String(nama || "").toLowerCase().trim().replace(/\s+/g, "-").slice(0, 24);
	const topik = p[k];
	if (aksi === "arsip") {
		const tutup = Object.entries(p).filter(([, v]) => v?.tutup);
		if (!tutup.length) return "Belum ada topik tertutup.";
		return `*Arsip Forum* (${tutup.length})\n\n${tutup.slice(0, 10).map(([kk, v]) => `- ${v.judul || kk}`).join("\n")}`;
	}
	if (!topik) return `Topik ${nama || "-"} tidak ditemukan.`;
	if (aksi === "lapor") {
		if (!isi) return "Format: .forum lapor <judul> | <alasan>";
		topik.laporan ||= [];
		topik.laporan.push({ oleh: sender, alasan: isi.slice(0, 100), at: Date.now() });
		if (topik.laporan.length > 20) topik.laporan = topik.laporan.slice(-20);
		return "Laporan dikirim ke moderator.";
	}
	if (aksi === "moderasi") {
		if (!isCreator) return "Khusus owner.";
		const tindakan = String(isi || "").toLowerCase();
		if (tindakan === "hapus") {
			delete p[k];
			return "Topik dihapus oleh owner.";
		}
		if (tindakan === "pin") {
			topik.pin = true;
			return "Topik disematkan.";
		}
		if (tindakan === "tutup") {
			topik.tutup = true;
			return "Topik ditutup.";
		}
		return "Format: .forum moderasi <judul> | <hapus|pin|tutup>";
	}
	return "Aksi forum tidak dikenal. Pilihan: lapor, moderasi, arsip";
}

// ================= tantangan =================
export function tantangan(command, text, { db, sender } = {}) {
	const aksi = String(command || "").toLowerCase().replace(/^tantangan/, "");
	const p = db?.tantanganV41 || {};
	const [nama, nilai] = String(text || "").split("|").map((x) => x.trim());
	const k = String(nama || "").toLowerCase().trim().replace(/\s+/g, "-").slice(0, 24);
	const t = p[k];
	if (!t) return `Tantangan ${nama || "-"} tidak ditemukan.`;
	if (t.pembuat !== sender) return "Hanya pembuat tantangan.";
	if (aksi === "hadiah") {
		const n = Number(nilai);
		if (!Number.isInteger(n) || n < 1 || n > 50) return "Format: .tantangan hadiah <nama> | <poin 1-50>";
		t.hadiah = n;
		return `Hadiah ${n} poin untuk *${t.nama}*.`;
	}
	if (aksi === "reset") {
		t.selesai = [];
		t.klaim = [];
		return `Progres *${t.nama}* direset.`;
	}
	return "Aksi tantangan tidak dikenal. Pilihan: hadiah, reset";
}

// ================= kas =================
export function kas(command, text, { db, chat, sender } = {}) {
	const aksi = String(command || "").toLowerCase().replace(/^kas/, "");
	const k = db?.kasV41?.[chat];
	if (!k) return "Kas grup belum dibuka.";
	if (aksi === "tutupbuku") {
		if (!k.catatan.length) return "Belum ada transaksi untuk ditutup buku.";
		const masuk = k.catatan.filter((x) => x.jenis === "masuk").reduce((s, x) => s + x.jumlah, 0);
		const keluar = k.catatan.filter((x) => x.jenis === "keluar").reduce((s, x) => s + x.jumlah, 0);
		k.arsip = [...(k.arsip || []), ...k.catatan].slice(-100);
		k.catatan = [];
		return `Buku ditutup. Masuk ${angka(masuk)}, keluar ${angka(keluar)}. Saldo ${angka(k.saldo)}.`;
	}
	if (aksi === "impor") {
		const baris = String(text || "").split(";").map((x) => x.trim()).filter(Boolean);
		if (!baris.length) return "Format: .kas impor masuk 1000 iuran; keluar 500 konsumsi";
		let masuk = 0;
		let keluar = 0;
		for (const x of baris) {
			const m = x.match(/^(masuk|keluar)\s+(\d+)\s*(.*)$/i);
			if (!m) continue;
			const jumlah = Number(m[2]);
			if (!Number.isInteger(jumlah) || jumlah < 1) continue;
			if (m[1].toLowerCase() === "masuk") {
				k.saldo += jumlah;
				masuk += jumlah;
			} else {
				if (k.saldo < jumlah) continue;
				k.saldo -= jumlah;
				keluar += jumlah;
			}
			k.catatan.push({ jenis: m[1].toLowerCase(), jumlah, ket: (m[3] || "impor").slice(0, 80), oleh: sender, at: Date.now() });
		}
		if (k.catatan.length > 200) k.catatan = k.catatan.slice(-200);
		return `Impor selesai. Masuk ${angka(masuk)}, keluar ${angka(keluar)}. Saldo ${angka(k.saldo)}.`;
	}
	return "Aksi kas tidak dikenal. Pilihan: tutupbuku, impor";
}

// ================= catatan =================
export function catatan(command, text, { db, sender } = {}) {
	const aksi = String(command || "").toLowerCase().replace(/^catatan/, "");
	const list = db?.catatanV40?.[sender] || [];
	const i = Number(String(text || "").trim()) - 1;
	if (!Number.isInteger(i) || i < 0 || i >= list.length) return `Format: .catatan ${aksi} <nomor 1-${list.length}>`;
	if (aksi === "pin") {
		list[i].pin = !list[i].pin;
		return `Pin catatan #${i + 1}: ${list[i].pin ? "aktif" : "nonaktif"}.`;
	}
	if (aksi === "arsip") {
		const u = db.users[sender];
		u.catatanArsipV48 ||= [];
		u.catatanArsipV48 = [...u.catatanArsipV48, list[i]].slice(-50);
		list.splice(i, 1);
		return "Catatan diarsipkan.";
	}
	return "Aksi catatan tidak dikenal. Pilihan: pin, arsip";
}

// ================= prompt =================
export function prompt(command, text, { db, sender } = {}) {
	const aksi = String(command || "").toLowerCase().replace(/^prompt/, "");
	const peta = db?.promptV41?.[sender] || {};
	const t = String(text || "").trim();
	if (aksi === "template") {
		const nama = t.toLowerCase();
		const isi = peta[nama];
		if (!isi) return `Template ${t} tidak ada. Cek .prompt daftar`;
		const v = [...new Set([...isi.matchAll(/\{\{([^}]+)\}\}/g)].map((m) => m[1]))];
		return `*${nama}*\n\n${isi}\n\nVariabel: ${v.join(", ") || "-"}`;
	}
	if (aksi === "gabung") {
		const [a, b] = t.split("|").map((x) => x.trim().toLowerCase());
		if (!a || !b || !peta[a] || !peta[b]) return "Format: .prompt gabung <nama1> | <nama2>";
		if (Object.keys(peta).length >= 30) return "Prompt pribadi penuh (30).";
		const gabung = `${peta[a]}\n\n${peta[b]}`.slice(0, 400);
		peta[a + "-gabung"] = gabung;
		return `Prompt gabungan disimpan sebagai ${a}-gabung.`;
	}
	return "Aksi prompt tidak dikenal. Pilihan: template, gabung";
}

// ================= bagan =================
export function bagan(command, text) {
	const aksi = String(command || "").toLowerCase().replace(/^bagan/, "");
	const data = numList(text);
	if (data.length < 2) return "Masukkan minimal 2 angka.";
	if (aksi === "heat") {
		const n = Math.min(6, Math.ceil(Math.sqrt(data.length)));
		const maks = Math.max(...data);
		const simbol = " .:-=+*#%@";
		const baris = [];
		for (let i = 0; i < data.length; i += n) {
			baris.push(data.slice(i, i + n).map((x) => simbol[Math.min(9, Math.round((x / maks) * 9))]).join(" "));
		}
		return baris.join("\n");
	}
	if (aksi === "tabel") {
		return data.map((x, i) => `${String(i + 1).padStart(2)} | ${String(x).padStart(8)} | ${"#".repeat(Math.min(30, x))}`).join("\n");
	}
	return "Aksi bagan tidak dikenal. Pilihan: heat, tabel";
}

// ================= statistikku =================
export function statistikku(command, text, { db, sender } = {}) {
	const aksi = String(command || "").toLowerCase().replace(/^statistikku/, "");
	const u = db?.users?.[sender];
	if (!u) return "Data pengguna belum ada.";
	if (aksi === "klub") {
		const klub = Object.values(db?.klubV40 || {}).filter((k) => k?.anggota?.includes(sender));
		if (!klub.length) return "Kamu belum ikut klub.";
		return `*Klub Kamu*\n\n${klub.map((k) => `- ${k.nama}: ${k.anggota.length} anggota, kas ${angka(k.kas || 0)}`).join("\n")}`;
	}
	if (aksi === "kredit") {
		const k = u.kreditV41;
		if (!k) return "Tidak ada kredit aktif.";
		return `*Kredit*\n\nPokok: ${angka(k.pokok)}\nSisa: ${angka(k.sisa)}\nCicilan: ${angka(k.cicilan)}\nTerbayar: ${angka(k.dibayar)}`;
	}
	return "Aksi statistikku tidak dikenal. Pilihan: klub, kredit";
}

// ================= turnamen =================
export function turnamen(command, text, { db, chat } = {}) {
	const aksi = String(command || "").toLowerCase().replace(/^turnamen/, "");
	db.turnamen ||= {};
	const s = db.turnamen[chat];
	if (!s) return "Turnamen belum dibuat di chat ini.";
	const peserta = Array.isArray(s.peserta) ? s.peserta : [];
	if (aksi === "seed") {
		if (!peserta.length) return "Belum ada peserta.";
		return `*Seed Peserta*\n\n${peserta.map((x, i) => `${i + 1}. ${x}`).join("\n")}`;
	}
	if (aksi === "grup") {
		const per = Number(String(text || "").trim()) || 4;
		if (!peserta.length) return "Belum ada peserta.";
		const n = Math.min(8, Math.max(2, per));
		const grup = Array.from({ length: Math.ceil(peserta.length / n) }, () => []);
		peserta.forEach((x, i) => grup[Math.floor(i / n)].push(x));
		return grup.map((g, i) => `Grup ${String.fromCharCode(65 + i)}: ${g.join(", ")}`).join("\n");
	}
	if (aksi === "bagan") {
		const bracket = s.bracket;
		if (!bracket) return "Bracket belum dibuat. Mulai turnamen dulu.";
		const teks = typeof bracket === "string" ? bracket : JSON.stringify(bracket);
		return `*Bagan Turnamen*\n\n${teks.slice(0, MAKS_TEKS)}`;
	}
	return "Aksi turnamen tidak dikenal. Pilihan: bagan, seed, grup";
}

// ================= bot =================
export function bot(command, text) {
	const aksi = String(command || "").toLowerCase().replace(/^bot/, "");
	if (aksi === "memori") {
		const m = process.memoryUsage();
		return `Heap: ${Math.round(m.heapUsed / 1048576)} MB\nRSS: ${Math.round(m.rss / 1048576)} MB\nExternal: ${Math.round(m.external / 1048576)} MB`;
	}
	if (aksi === "database") {
		const db = global.db || {};
		return `Pengguna: ${Object.keys(db.users || {}).length}\nGrup: ${Object.keys(db.groups || {}).length}\nKunci utama: ${Object.keys(db).length}`;
	}
	if (aksi === "modul") {
		const dir = fs.readdirSync("lib").filter((x) => /^v\d+$/.test(x)).sort((a, b) => Number(a.slice(1)) - Number(b.slice(1)));
		return `Modul fitur: ${dir.length}\n${dir.join(", ")}`;
	}
	if (aksi === "lingkungan") {
		const p = infoPaket();
		return `Node: ${process.version}\nPlatform: ${process.platform} ${process.arch}\nVersi bot: ${p.version}\nUptime: ${Math.floor(process.uptime() / 60)} menit`;
	}
	return "Aksi bot tidak dikenal. Pilihan: memori, database, modul, lingkungan";
}

// ================= diagnosa =================
export function diagnosa(command, text) {
	const aksi = String(command || "").toLowerCase().replace(/^diagnosa/, "");
	if (aksi === "memori") {
		const m = process.memoryUsage();
		return `Heap: ${Math.round(m.heapUsed / 1048576)} MB\nRSS: ${Math.round(m.rss / 1048576)} MB\nTotal heap: ${Math.round(m.heapTotal / 1048576)} MB`;
	}
	if (aksi === "cpu") {
		const c = os.cpus();
		return `CPU: ${c[0]?.model || "-"}\nInti: ${c.length}\nBeban: ${os.loadavg().map((x) => x.toFixed(2)).join(" ")}\nUptime OS: ${Math.floor(os.uptime() / 3600)} jam`;
	}
	if (aksi === "disk") {
		try {
			const s = fs.statfsSync(process.cwd());
			const bebas = s.bavail * s.bsize;
			const total = s.blocks * s.bsize;
			return `Disk bebas: ${(bebas / 1073741824).toFixed(1)} GB\nTotal: ${(total / 1073741824).toFixed(1)} GB`;
		} catch {
			return `Platform ${process.platform} tidak mendukung info disk.`;
		}
	}
	if (aksi === "jaringan") {
		const interfaces = os.networkInterfaces();
		const baris = [];
		for (const [nama, list] of Object.entries(interfaces)) {
			for (const x of list || []) {
				if (x.family === "IPv4" && !x.internal) baris.push(`${nama}: ${x.address}`);
			}
		}
		return baris.length ? baris.join("\n") : "Tidak ada antarmuka IPv4 eksternal.";
	}
	return "Aksi diagnosa tidak dikenal. Pilihan: memori, cpu, disk, jaringan";
}
