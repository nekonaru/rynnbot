// Registry perintah v2. Sumbernya adalah blok menu dan switch di handler.js,
// sehingga metadata tidak perlu didaftarkan dua kali.

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { DESKRIPSI } from "./deskripsi-perintah.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const HANDLER = path.resolve(__dirname, "..", "handler.js");

let cache = null;
let cacheVersi = null;

// Versi sumber: cache dibuang saat menu, metadata, atau deskripsi berubah.
// Ini membuat hot reload DEV dan npm run metadata:gen langsung terlihat.
let _versi = null;
let _versiCek = 0;
function versiSumber() {
	const sekarang = Date.now();
	// Di produksi berkas tidak berubah, jadi cukup sekali. Di DEV dicek maksimal per detik.
	if (_versi !== null && (process.env.RYNN_DEV !== "1" || sekarang - _versiCek < 1000)) return _versi;
	_versiCek = sekarang;
	_versi = ["daftar-perintah.txt", "metadata-case.json", "deskripsi-perintah.js"]
		.map((n) => {
			try {
				return fs.statSync(path.resolve(__dirname, n)).mtimeMs;
			} catch {
				return 0;
			}
		})
		.join(":");
	return _versi;
}

function bangun() {
	const versi = versiSumber();
	if (cache && cacheVersi === versi) return cache;
	cacheVersi = versi;
	const sumberMenu = fs.readFileSync(path.resolve(__dirname, "daftar-perintah.txt"), "utf8");
	const barisMenu = sumberMenu.split(/\r?\n/);

	// Metadata case dibaca dari berkas hasil generator agar tidak mem-parse handler.js besar.
	// Fallback hanya dipakai bila berkas metadata belum dibuat.
	const meta = new Map();
	const berkasMeta = path.resolve(__dirname, "metadata-case.json");
	if (fs.existsSync(berkasMeta)) {
		const isiMeta = JSON.parse(fs.readFileSync(berkasMeta, "utf8"));
		for (const [nama, nilai] of Object.entries(isiMeta.meta || {})) {
			meta.set(nama, { alias: nilai.alias || [], role: nilai.role || "semua", biayaLimit: nilai.biayaLimit || 0 });
		}
		// Sinkronisasi terhadap handler.js diperiksa di CI lewat npm run audit:metadata.
		// Runtime tidak membaca ulang berkas 875 KB hanya untuk menghitung case.
	} else {
		const sumber = fs.readFileSync(HANDLER, "utf8");
		const baris = sumber.split(/\r?\n/);
		const grup = [];
		let aktif = null;
		let masihHeader = true;
		for (const barisSumber of baris) {
			const m = barisSumber.match(/^\t\t\tcase\s+["']([a-z0-9_]+)["']:/);
			if (m) {
				if (!aktif || !masihHeader) {
					aktif = { nama: [], teks: [] };
					grup.push(aktif);
				}
				aktif.nama.push(m[1]);
				aktif.teks.push(barisSumber);
				masihHeader = true;
				continue;
			}
			if (!aktif) continue;
			aktif.teks.push(barisSumber);
			if (!/^\s*(\/\/.*)?$/.test(barisSumber)) masihHeader = false;
		}
		for (const g of grup) {
			const isi = g.teks.join("\n");
			const adminBersama = /!isCreator\s*&&\s*!m\.isAdmin/.test(isi);
			const role = adminBersama ? "admin" : /\bisCreator\b/.test(isi) ? "owner" : /\bm\.isAdmin\b/.test(isi) ? "admin" : /\bm\.isGroup\b/.test(isi) ? "grup" : "semua";
			const biayaLimit = /setLimit\(m, db\)/.test(isi) ? 1 : 0;
			for (const nama of g.nama) {
				meta.set(nama, { alias: g.nama.filter((x) => x !== nama), role, biayaLimit });
			}
		}
	}

	// Baca menu untuk deskripsi dan kategori.
	const daftar = [];
	const terlihat = new Set();
	let kategori = "Umum";
	for (const barisSumber of barisMenu) {
		const judul = barisSumber.match(/❍\s*「\s*\*([^*]+)\*\s*」/);
		if (judul) {
			kategori = judul[1].trim();
			continue;
		}
		const entri = barisSumber.match(/│\$\{setv\}\s+\$\{prefix\}([a-z0-9_]+)([^\n]*)/);
		if (!entri) continue;
		const command = entri[1];
		if (!meta.has(command) || terlihat.has(command)) continue;
		terlihat.add(command);
		const sisa = entri[2].trim().replace(/^\|/, "").trim();
		let deskripsi = sisa;
		deskripsi = deskripsi.replace(/^\(([^)]*)\)\s*/, "$1 ").trim();
		const contoh = "." + command + (sisa.match(/^(\[[^\]]*\]|\([^)]*\))/)?.[0] || "");
		const m = meta.get(command);
		daftar.push({
			command,
			nama: command,
			alias: m.alias,
			kategori,
			deskripsi: deskripsi || DESKRIPSI[command] || "",
			contoh,
			biayaLimit: m.biayaLimit,
			role: m.role,
			hidden: false,
			terdaftar: true,
		});
	}

	// Case tanpa entri menu tetap tercatat sebagai perintah tersembunyi.
	for (const [command, m] of meta) {
		if (terlihat.has(command)) continue;
		daftar.push({
			command,
			nama: command,
			alias: m.alias,
			kategori: "Tersembunyi",
			deskripsi: "",
			contoh: "." + command,
			biayaLimit: m.biayaLimit,
			role: m.role,
			hidden: true,
			terdaftar: false,
		});
	}

	// Kolom pencarian dihitung sekali, bukan setiap pencarian.
	for (const e of daftar) e._cari = `${e.command} ${e.deskripsi} ${e.kategori}`.toLowerCase();
	const indeks = new Map();
	for (const e of daftar) {
		indeks.set(e.command, e);
		for (const a of e.alias || []) if (!indeks.has(a)) indeks.set(a, e);
	}
	cache = {
		daftar,
		cases: [...meta.keys()],
		kategori: [...new Set(daftar.filter((e) => !e.hidden).map((e) => e.kategori))].sort(),
		indeks,
	};
	return cache;
}

export const daftarCommand = () => bangun().daftar;
export const daftarCommandV2 = () => bangun().daftar;
export const daftarKategoriCommand = () => {
	const reg = bangun();
	if (!reg.daftarKategori) {
		reg.daftarKategori = reg.kategori.map((kategori) => ({ kategori, jumlah: reg.daftar.filter((e) => e.kategori === kategori).length }));
	}
	return reg.daftarKategori;
};
export const cariCommand = (kata) => {
	const q = String(kata || "").trim().toLowerCase();
	if (!q) return [];
	return bangun().daftar.filter((e) => e._cari.includes(q)).slice(0, 20);
};
export const infoCommand = (nama) => {
	const c = String(nama || "").trim().toLowerCase().replace(/^\./, "");
	return bangun().indeks.get(c) || null;
};
export const jumlahCase = () => bangun().cases.length;
export const statistikRegistry = () => {
	const d = bangun().daftar;
	return {
		total: d.length,
		terdaftar: d.filter((e) => !e.hidden).length,
		tersembunyi: d.filter((e) => e.hidden).length,
		berbayar: d.filter((e) => e.biayaLimit > 0).length,
		owner: d.filter((e) => e.role === "owner").length,
		admin: d.filter((e) => e.role === "admin").length,
		grup: d.filter((e) => e.role === "grup").length,
		kategori: new Set(d.filter((e) => !e.hidden).map((e) => e.kategori)).size,
	};
};
