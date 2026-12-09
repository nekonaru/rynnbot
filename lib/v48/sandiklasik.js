// Sandi klasik v48. Transformasi huruf lokal.

const AKSI = ["caesar", "vigenere", "atbash", "railfence", "substitusi", "daftar"];

function geserHuruf(c, n) {
	const besar = c >= "A" && c <= "Z";
	const kecil = c >= "a" && c <= "z";
	if (!besar && !kecil) return c;
	const dasar = besar ? 65 : 97;
	return String.fromCharCode(((c.charCodeAt(0) - dasar + n) % 26 + 26) % 26 + dasar);
}

function caesar(teks, n) {
	return [...String(teks || "")].map((c) => geserHuruf(c, n)).join("");
}

function vigenere(teks, kunci) {
	const k = String(kunci || "").toLowerCase().replace(/[^a-z]/g, "");
	if (!k.length) return null;
	let i = 0;
	return [...String(teks || "")].map((c) => {
		if (!/[a-zA-Z]/.test(c)) return c;
		const n = k.charCodeAt(i % k.length) - 97;
		i++;
		return geserHuruf(c, n);
	}).join("");
}

function atbash(teks) {
	return [...String(teks || "")].map((c) => {
		if (c >= "A" && c <= "Z") return String.fromCharCode(90 - (c.charCodeAt(0) - 65));
		if (c >= "a" && c <= "z") return String.fromCharCode(122 - (c.charCodeAt(0) - 97));
		return c;
	}).join("");
}

function railfence(teks, rel = 3) {
	const s = String(teks || "");
	const r = Math.max(2, Math.min(10, rel));
	const baris = Array.from({ length: r }, () => []);
	let arah = 1;
	let pos = 0;
	for (const c of s) {
		baris[pos].push(c);
		if (pos === 0) arah = 1;
		else if (pos === r - 1) arah = -1;
		pos += arah;
	}
	return baris.map((x) => x.join("")).join("");
}

function substitusi(teks, kunci) {
	const k = String(kunci || "").toLowerCase().replace(/[^a-z]/g, "");
	if (k.length !== 26 || new Set(k).size !== 26) return null;
	const abjad = "abcdefghijklmnopqrstuvwxyz";
	return [...String(teks || "")].map((c) => {
		const kecil = c.toLowerCase();
		const i = abjad.indexOf(kecil);
		if (i < 0) return c;
		const hasil = k[i];
		return c === kecil ? hasil : hasil.toUpperCase();
	}).join("");
}

export function daftarSandiklasik() {
	return AKSI;
}

export function jalankan(command, text) {
	const aksi = String(command || "").toLowerCase().replace(/^sandiklasik/, "");
	if (!aksi) return `*Sandi Klasik*\n\nAksi: ${AKSI.join(", ")}\n\nContoh: .sandiklasik caesar halo 3\n.sandiklasik vigenere halo kunci\n.sandiklasik atbash halo\n.sandiklasik railfence halo 3`;
	if (!AKSI.includes(aksi)) return `Aksi sandi klasik tidak dikenal. Pilihan: ${AKSI.join(", ")}`;
	const t = String(text || "").trim();
	if (aksi === "daftar") return `Sandi tersedia: caesar, vigenere, atbash, railfence, substitusi.\nContoh: .sandiklasik caesar halo 3\n.sandiklasik substitusi halo qwertyuiopasdfghjklzxcvbnm`;
	if (!t) return `Masukkan teksnya. Contoh: .sandiklasik ${aksi} halo`;
	if (aksi === "caesar") {
		const m = t.match(/^(.*?)\s+(-?\d+)$/);
		if (!m) return "Format: .sandiklasik caesar <teks> <geser>";
		return caesar(m[1], Number(m[2]));
	}
	if (aksi === "vigenere") {
		const m = t.match(/^(.*?)\s+([a-zA-Z]+)$/);
		if (!m) return "Format: .sandiklasik vigenere <teks> <kunci>";
		const h = vigenere(m[1], m[2]);
		return h || "Kunci harus berisi huruf.";
	}
	if (aksi === "atbash") return atbash(t);
	if (aksi === "railfence") {
		const m = t.match(/^(.*?)\s+(\d+)$/);
		return railfence(m ? m[1] : t, m ? Number(m[2]) : 3);
	}
	if (aksi === "substitusi") {
		const m = t.match(/^(.*?)\s+([a-zA-Z]{26})$/);
		if (!m) return "Format: .sandiklasik substitusi <teks> <26 huruf kunci>";
		const h = substitusi(m[1], m[2]);
		return h || "Kunci harus 26 huruf unik.";
	}
	return `Aksi sandi klasik tidak dikenal. Pilihan: ${AKSI.join(", ")}`;
}
