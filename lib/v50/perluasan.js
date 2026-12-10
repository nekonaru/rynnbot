// Perluasan v50 untuk keluarga lama.

import { Jimp, JimpMime } from "jimp";
import { Chess } from "chess.js";

const MAKS_LEBAR = 56;

function angka(n, desimal = 4) {
	if (!Number.isFinite(n)) return "-";
	return n.toLocaleString("id-ID", { maximumFractionDigits: desimal });
}

// ================= ascii =================
export async function ascii(command, text, buffer) {
	const aksi = String(command || "").toLowerCase().replace(/^ascii/, "");
	if (aksi !== "gambar") return "Aksi ascii tidak dikenal. Pilihan: gambar";
	if (!buffer) return { teks: "Kirim atau reply gambar." };
	try {
		const img = await Jimp.read(buffer);
		const lebar = MAKS_LEBAR;
		img.resize({ w: lebar });
		img.greyscale();
		const simbol = "@%#*+=-:. ";
		const baris = [];
		for (let y = 0; y < img.height; y++) {
			let barisTeks = "";
			for (let x = 0; x < img.width; x++) {
				const { r } = img.getPixelColor(x, y) ? hexToRgb(img.getPixelColor(x, y)) : { r: 0 };
				barisTeks += simbol[Math.min(simbol.length - 1, Math.floor((r / 255) * simbol.length))];
			}
			baris.push(barisTeks);
		}
		return { teks: `ASCII ${lebar} kolom:\n${baris.join("\n")}` };
	} catch {
		return { teks: "Gagal memproses gambar." };
	}
}

function hexToRgb(n) {
	return { r: (n >>> 24) & 255, g: (n >>> 16) & 255, b: (n >>> 8) & 255 };
}

// ================= sudoku =================
export function sudoku(command, text) {
	const aksi = String(command || "").toLowerCase().replace(/^sudoku/, "");
	if (aksi !== "solve") return "Aksi sudoku tidak dikenal. Pilihan: solve";
	const bersih = String(text || "").replace(/[^0-9.]/g, "");
	if (bersih.length !== 81) return "Kirim 81 digit, titik atau 0 untuk kosong. Contoh: .sudoku solve ..3..6..4...";
	const papan = [...bersih].map((c) => (c === "." ? 0 : Number(c)));
	if (papan.some((x, i) => x < 0 || x > 9)) return "Digit tidak valid.";
	const boleh = (p, i, v) => {
		const r = Math.floor(i / 9);
		const c = i % 9;
		for (let k = 0; k < 9; k++) {
			if (p[r * 9 + k] === v || p[k * 9 + c] === v) return false;
		}
		const br = Math.floor(r / 3) * 3;
		const bc = Math.floor(c / 3) * 3;
		for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) if (p[(br + y) * 9 + bc + x] === v) return false;
		return true;
	};
	let langkah = 0;
	const larut = () => {
		if (langkah++ > 200000) return false;
		let terbaik = -1;
		let kandidat = null;
		for (let i = 0; i < 81; i++) {
			if (papan[i]) continue;
			const opsi = [];
			for (let v = 1; v <= 9; v++) if (boleh(papan, i, v)) opsi.push(v);
			if (!opsi.length) return false;
			if (!kandidat || opsi.length < kandidat.length) {
				terbaik = i;
				kandidat = opsi;
				if (opsi.length === 1) break;
			}
		}
		if (terbaik < 0) return true;
		for (const v of kandidat) {
			papan[terbaik] = v;
			if (larut()) return true;
			papan[terbaik] = 0;
		}
		return false;
	};
	if (!larut()) return "Sudoku tidak bisa dipecahkan atau terlalu berat.";
	const baris = [];
	for (let r = 0; r < 9; r++) baris.push(papan.slice(r * 9, r * 9 + 9).join(" "));
	return `Solusi:\n${baris.join("\n")}`;
}

// ================= catur =================
export function catur(command, text) {
	const aksi = String(command || "").toLowerCase().replace(/^catur/, "");
	const t = String(text || "").trim();
	try {
		if (aksi === "fen") {
			const c = t ? new Chess(t) : new Chess();
			return c.ascii();
		}
		if (aksi === "langkah") {
			const c = t ? new Chess(t) : new Chess();
			const gerak = c.moves();
			return `Giliran: ${c.turn() === "w" ? "putih" : "hitam"}\nLangkah legal (${gerak.length}):\n${gerak.slice(0, 40).join(", ")}`;
		}
		if (aksi === "pgn") {
			if (!t) return "Format: .catur pgn 1. e4 e5 2. Nf3";
			const c = new Chess();
			c.loadPgn(t);
			return `FEN: ${c.fen()}\nLangkah: ${c.history().join(" ")}`;
		}
	} catch (e) {
		return `Catur tidak valid: ${e.message || e}`;
	}
	return "Aksi catur tidak dikenal. Pilihan: fen, pgn, langkah";
}

// ================= zodiak =================
const SHIO = ["Tikus", "Kerbau", "Macan", "Kelinci", "Naga", "Ular", "Kuda", "Kambing", "Monyet", "Ayam", "Anjing", "Babi"];
const UNSUR_SHIO = ["Logam", "Logam", "Air", "Air", "Kayu", "Kayu", "Api", "Api", "Tanah", "Tanah"];

export function zodiak(command, text) {
	const aksi = String(command || "").toLowerCase().replace(/^zodiak/, "");
	if (aksi !== "shio") return "Aksi zodiak tidak dikenal. Pilihan: shio";
	const tahun = Number(String(text || "").trim());
	if (!Number.isInteger(tahun) || tahun < 1000 || tahun > 9999) return "Format: .zodiak shio <tahun>";
	const i = ((tahun - 2020) % 12 + 12) % 12;
	const u = ((tahun - 2020) % 10 + 10) % 10;
	return `Shio ${tahun}: ${SHIO[i]} (${UNSUR_SHIO[u]})`;
}

// ================= kodewarna =================
export function kodewarna(command, text) {
	const aksi = String(command || "").toLowerCase().replace(/^kodewarna/, "");
	if (aksi !== "ansi") return "Aksi warna tidak dikenal. Pilihan: ansi";
	const m = String(text || "").trim().replace(/^#/, "").match(/^([0-9a-f]{6})$/i);
	if (!m) return "Format: .kodewarna ansi #ff8800";
	const r = parseInt(m[1].slice(0, 2), 16);
	const g = parseInt(m[1].slice(2, 4), 16);
	const b = parseInt(m[1].slice(4, 6), 16);
	const x = Math.round((r / 255) * 5);
	const y = Math.round((g / 255) * 5);
	const z = Math.round((b / 255) * 5);
	const kode = 16 + 36 * x + 6 * y + z;
	return `ANSI 256: ${kode}\nEscape: \\x1b[38;5;${kode}m\nTruecolor: \\x1b[38;2;${r};${g};${b}m`;
}

// ================= efek, gambar, foto =================
export async function efek(command, text, buffer) {
	const aksi = String(command || "").toLowerCase().replace(/^efek/, "");
	if (!buffer) return { teks: "Kirim atau reply gambar." };
	try {
		const img = await Jimp.read(buffer);
		if (aksi === "emboss") img.convolute([[-2, -1, 0], [-1, 1, 1], [0, 1, 2]]);
		else if (aksi === "tepi") img.convolute([[0, 1, 0], [1, -4, 1], [0, 1, 0]]);
		else return { teks: "Aksi efek tidak dikenal. Pilihan: emboss, tepi" };
		return { buffer: await img.getBuffer(JimpMime.png), teks: `Efek ${aksi} diterapkan.` };
	} catch {
		return { teks: "Gagal memproses gambar." };
	}
}

export async function gambar(command, text, buffer) {
	const aksi = String(command || "").toLowerCase().replace(/^gambar/, "");
	if (!buffer) return { teks: "Kirim atau reply gambar." };
	try {
		const img = await Jimp.read(buffer);
		if (aksi === "grayscale") img.greyscale();
		else if (aksi === "flip") img.flip({ horizontal: true });
		else return { teks: "Aksi gambar tidak dikenal. Pilihan: grayscale, flip" };
		return { buffer: await img.getBuffer(JimpMime.png), teks: `Gambar ${aksi} diterapkan.` };
	} catch {
		return { teks: "Gagal memproses gambar." };
	}
}

export async function foto(command, text, buffer) {
	const aksi = String(command || "").toLowerCase().replace(/^foto/, "");
	if (!buffer) return { teks: "Kirim atau reply gambar." };
	try {
		const img = await Jimp.read(buffer);
		if (aksi === "stiker") img.cover({ w: 512, h: 512 });
		else if (aksi === "kartun") {
			img.posterize(5);
			img.contrast(0.25);
		} else return { teks: "Aksi foto tidak dikenal. Pilihan: stiker, kartun" };
		return { buffer: await img.getBuffer(JimpMime.png), teks: `Foto ${aksi} dibuat.` };
	} catch {
		return { teks: "Gagal memproses gambar." };
	}
}

// ================= csv =================
function barisCsv(teks) {
	return String(teks || "").trim().split(/\r?\n/).filter(Boolean).map((x) => x.split(",").map((y) => y.trim()));
}

export function csv(command, text) {
	const aksi = String(command || "").toLowerCase().replace(/^csv/, "");
	const [isi, param] = String(text || "").split("|").map((x) => (x || "").trim());
	const data = barisCsv(isi);
	if (!data.length) return "Masukkan CSV. Contoh: .csv filter nama,usia\nBudi,20 | usia 20";
	const header = data[0];
	const b = String(param || "").split(/\s+/).filter(Boolean);
	if (aksi === "kolom") {
		return `Kolom (${header.length}):\n${header.map((x, i) => `${i + 1}. ${x}`).join("\n")}`;
	}
	const kolom = header.indexOf(b[0]);
	if (kolom < 0) return `Kolom ${b[0] || "-"} tidak ada. Kolom: ${header.join(", ")}`;
	if (aksi === "filter") {
		const nilai = b.slice(1).join(" ");
		const hasil = data.slice(1).filter((x) => String(x[kolom]).toLowerCase().includes(nilai.toLowerCase()));
		if (!hasil.length) return `Tidak ada baris dengan ${b[0]} mengandung ${nilai}.`;
		return [header.join(","), ...hasil.map((x) => x.join(","))].join("\n");
	}
	if (aksi === "sort") {
		const arah = (b[1] || "asc").toLowerCase() === "desc" ? -1 : 1;
		const hasil = data.slice(1).sort((x, y) => {
			const a = x[kolom] || "";
			const c = y[kolom] || "";
			const na = Number(a);
			const nc = Number(c);
			if (Number.isFinite(na) && Number.isFinite(nc)) return (na - nc) * arah;
			return a.localeCompare(c) * arah;
		});
		return [header.join(","), ...hasil.map((x) => x.join(","))].join("\n");
	}
	return "Aksi csv tidak dikenal. Pilihan: filter, sort, kolom";
}

// ================= markdown =================
export function markdown(command, text) {
	const aksi = String(command || "").toLowerCase().replace(/^markdown/, "");
	const t = String(text || "").trim();
	if (!t) return "Masukkan teksnya.";
	if (aksi === "tautan") {
		const [teks, url] = t.split("|").map((x) => x.trim());
		return url ? `[${teks}](${url})` : "Format: .markdown tautan Rynn | https://github.com/nekonaru/rynnbot";
	}
	if (aksi === "gambar") {
		const [alt, url] = t.split("|").map((x) => x.trim());
		return url ? `![${alt}](${url})` : "Format: .markdown gambar logo | https://contoh/gambar.png";
	}
	if (aksi === "tugas") {
		return t.split("\n").map((x) => (/^x\s/i.test(x.trim()) ? `- [x] ${x.replace(/^x\s+/i, "")}` : `- [ ] ${x.replace(/^\/\/\s*/, "")}`)).join("\n");
	}
	return "Aksi markdown tidak dikenal. Pilihan: tautan, gambar, tugas";
}

// ================= json =================
function formatNilai(v) {
	return JSON.stringify(v).slice(0, 1500);
}

export function json(command, text) {
	const aksi = String(command || "").toLowerCase().replace(/^json/, "");
	const t = String(text || "").trim();
	if (!t) return "Masukkan JSON. Contoh: {\"a\":1}";
	if (aksi === "cari") {
		const m = t.match(/^\s*([a-zA-Z0-9_.]+)\s*\|([\s\S]*)$/);
		if (!m) return "Format: .json cari <kunci.titik> | <json>";
		let data;
		try {
			data = JSON.parse(m[2].trim());
		} catch (e) {
			return `JSON tidak valid: ${e.message}`;
		}
		let x = data;
		for (const k of m[1].split(".")) x = x?.[k];
		return x === undefined ? `Kunci ${m[1]} tidak ditemukan.` : `${m[1]} = ${formatNilai(x)}`;
	}
	try {
		const data = JSON.parse(t);
		if (aksi === "format") return JSON.stringify(data, null, 2).slice(0, 3500);
		if (aksi === "minify") return JSON.stringify(data);
		if (aksi === "validasi") {
			const jenis = Array.isArray(data) ? "array" : data === null ? "null" : typeof data;
			const isi = data && typeof data === "object" ? Object.keys(data).length : 0;
			return `JSON valid.\nJenis: ${jenis}\nIsi: ${isi}`;
		}
		if (aksi === "kunci") {
			if (data === null || typeof data !== "object") return `JSON bertipe ${data === null ? "null" : typeof data}.`;
			return `Kunci: ${Object.keys(data).join(", ") || "(kosong)"}`;
		}
		if (aksi === "ratakan") {
			const hasil = {};
			const jalan = (x, awal) => {
				if (x && typeof x === "object" && !Array.isArray(x)) {
					for (const [k, v] of Object.entries(x)) jalan(v, awal ? `${awal}.${k}` : k);
				} else hasil[awal] = x;
			};
			jalan(data, "");
			const bahaya = new Set(["__proto__", "constructor", "prototype"]);
			return Object.entries(hasil).filter(([k]) => !k.split(".").some((x) => bahaya.has(x))).map(([k, v]) => `${k} = ${formatNilai(v)}`).join("\n").slice(0, 3000);
		}
	} catch (e) {
		return aksi === "validasi" ? `JSON tidak valid: ${e.message}` : "JSON tidak valid.";
	}
	return "Aksi json tidak dikenal. Pilihan: format, minify, validasi, kunci, cari, ratakan";
}

// ================= teorigraf =================
export function teorigraf(command, text) {
	const aksi = String(command || "").toLowerCase().replace(/^teorigraf/, "");
	const simpul = new Set();
	const sisi = [];
	for (const x of String(text || "").split(/[\s,;]+/).filter(Boolean)) {
		const m = x.match(/^([A-Za-z0-9_]+)(-|>)([A-Za-z0-9_]+)(?::(\d+))?$/);
		if (!m) continue;
		simpul.add(m[1]);
		simpul.add(m[3]);
		sisi.push({ a: m[1], b: m[3], bobot: Number(m[4] || 1), arah: m[2] === ">" });
		if (m[2] === "-") sisi.push({ a: m[3], b: m[1], bobot: Number(m[4] || 1), arah: false });
	}
	if (!simpul.size) return "Masukkan sisi, contoh A-B B-C atau A-B:5.";
	if (aksi === "derajat") {
		const d = {};
		for (const s of simpul) d[s] = sisi.filter((x) => x.a === s).length;
		return `Derajat:\n${Object.entries(d).map(([k, v]) => `${k}: ${v}`).join("\n")}`;
	}
	if (aksi === "komponen") {
		const sudah = new Set();
		const komponen = [];
		for (const s of simpul) {
			if (sudah.has(s)) continue;
			const k = [];
			const tumpuk = [s];
			while (tumpuk.length) {
				const x = tumpuk.pop();
				if (sudah.has(x)) continue;
				sudah.add(x);
				k.push(x);
				for (const t of sisi.filter((e) => e.a === x || e.b === x)) tumpuk.push(t.a === x ? t.b : t.a);
			}
			komponen.push(k);
		}
		return `Komponen (${komponen.length}):\n${komponen.map((x, i) => `${i + 1}. ${x.join(", ")}`).join("\n")}`;
	}
	if (aksi === "siklus") {
		const sudah = new Set();
		const dfs = (x, induk) => {
			sudah.add(x);
			for (const t of sisi.filter((e) => e.a === x)) {
				if (!sudah.has(t.b)) {
					if (dfs(t.b, x)) return true;
				} else if (t.b !== induk) return true;
			}
			return false;
		};
		for (const s of simpul) {
			if (!sudah.has(s) && dfs(s, null)) return "Graf memiliki siklus.";
		}
		return "Graf tidak memiliki siklus (forest atau tree).";
	}
	if (aksi === "mst") {
		const unik = [];
		const terlihat = new Set();
		for (const e of sisi) {
			const kunci = [e.a, e.b].sort().join("-");
			if (terlihat.has(kunci)) continue;
			terlihat.add(kunci);
			unik.push(e);
		}
		unik.sort((a, b) => a.bobot - b.bobot);
		const induk = {};
		for (const s of simpul) induk[s] = s;
		const cari = (x) => (induk[x] === x ? x : (induk[x] = cari(induk[x])));
		const hasil = [];
		let total = 0;
		for (const e of unik) {
			const ra = cari(e.a);
			const rb = cari(e.b);
			if (ra === rb) continue;
			induk[ra] = rb;
			hasil.push(`${e.a}-${e.b}:${e.bobot}`);
			total += e.bobot;
		}
		return `MST (Kruskal):\n${hasil.join("\n")}\nTotal bobot: ${total}`;
	}
	return "Aksi teori graf tidak dikenal. Pilihan: derajat, komponen, siklus, mst";
}

// ================= distribusi =================
export function distribusi(command, text) {
	const aksi = String(command || "").toLowerCase().replace(/^distribusi/, "");
	const b = String(text || "").trim().split(/\s+/).map(Number).filter((x) => Number.isFinite(x));
	if (aksi === "geometri") {
		const [p, k] = b;
		if (!(p > 0 && p <= 1) || !Number.isInteger(k) || k < 1) return "Format: .distribusi geometri <peluang 0-1> <percobaan ke-k>";
		return `P(X = ${k}) = ${angka((1 - p) ** (k - 1) * p)}\nP(X <= ${k}) = ${angka(1 - (1 - p) ** k)}`;
	}
	if (aksi === "eksponensial") {
		const [lambda, x] = b;
		if (!(lambda > 0) || !(x >= 0)) return "Format: .distribusi eksponensial <lambda > 0> <x >= 0>";
		return `PDF = ${angka(lambda * Math.exp(-lambda * x))}\nCDF = ${angka(1 - Math.exp(-lambda * x))}`;
	}
	if (aksi === "seragam") {
		const [a, c, x] = b;
		if (!Number.isFinite(a) || !Number.isFinite(c) || !(c > a)) return "Format: .distribusi seragam <a> <b> [x]";
		const pdf = 1 / (c - a);
		if (!Number.isFinite(x)) return `PDF = ${angka(pdf)}\nRata-rata = ${angka((a + c) / 2)}\nRagam = ${angka((c - a) ** 2 / 12)}`;
		const cdf = Math.max(0, Math.min(1, (x - a) / (c - a)));
		return `PDF = ${angka(x >= a && x <= c ? pdf : 0)}\nCDF = ${angka(cdf)}`;
	}
	return "Aksi distribusi tidak dikenal. Pilihan: geometri, eksponensial, seragam";
}

// ================= kartu =================
function kartuAcak() {
	const n = ["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"];
	return { n: n[Math.floor(Math.random() * 13)], s: ["S", "H", "D", "C"][Math.floor(Math.random() * 4)] };
}

export function kartu(command, text) {
	const aksi = String(command || "").toLowerCase().replace(/^kartu/, "");
	if (aksi === "domino") {
		const set = [];
		for (let i = 0; i <= 6; i++) for (let j = i; j <= 6; j++) set.push([i, j]);
		const tangan = set.sort(() => Math.random() - 0.5).slice(0, 7);
		return `Domino (7 kartu):\n${tangan.map(([a, b]) => `[${a}|${b}]`).join(" ")}\nTotal pip: ${tangan.reduce((s, [a, b]) => s + a + b, 0)}`;
	}
	if (aksi === "capsa") {
		const tangan = Array.from({ length: 7 }, kartuAcak);
		const hitung = new Map();
		for (const k of tangan) hitung.set(k.n, (hitung.get(k.n) || 0) + 1);
		const pasangan = [...hitung.values()].filter((x) => x >= 2).length;
		const urut = tangan.map((k) => ["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"].indexOf(k.n)).sort((a, b) => a - b);
		let deret = 0;
		for (let i = 1; i < urut.length; i++) if (urut[i] === urut[i - 1] + 1) deret++;
		return `Capsa (7 kartu):\n${tangan.map((k) => k.n + k.s).join(" ")}\nPasangan: ${pasangan}\nDeret: ${deret}`;
	}
	if (aksi === "qiuqiu") {
		const pemain = [kartuAcak(), kartuAcak(), kartuAcak()];
		const bandar = [kartuAcak(), kartuAcak(), kartuAcak()];
		const nilai = (k) => k.reduce((s, x) => s + ("JQK10".includes(x.n) ? 10 : x.n === "A" ? 1 : Number(x.n)), 0) % 10;
		const p = nilai(pemain);
		const b = nilai(bandar);
		return `Qiu Qiu\nKamu: ${pemain.map((k) => k.n + k.s).join(" ")} = ${p}\nBandar: ${bandar.map((k) => k.n + k.s).join(" ")} = ${b}\nHasil: ${p > b ? "menang" : b > p ? "kalah" : "seri"}`;
	}
	return "Aksi kartu tidak dikenal. Pilihan: domino, capsa, qiuqiu";
}
