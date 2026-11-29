// Utilitas teks v27. Semua masukan dibatasi 2000 karakter.
// Modul murni, tanpa efek samping saat import.

import { hitungKata } from "../teks.js";
import { slug as slugDasar } from "../slug.js";
import {
	teksRapi,
	teksBalik,
	teksUlang,
	teksPotong,
	teksBersih,
	keHeksa as keHeksaDasar,
} from "../v15/teks.js";

const BATAS = 2000;

function aman(teks) {
	return String(teks ?? "").slice(0, BATAS);
}

function jumlah(n) {
	const k = Number(n);
	return Number.isInteger(k) && k >= 1 && k <= 20 ? k : null;
}

export function rapi(teks) {
	return teksRapi(aman(teks));
}

export function balik(teks) {
	return teksBalik(aman(teks));
}

export function ulang(teks, n) {
	const k = jumlah(n);
	if (k === null) return "";
	return teksUlang(aman(teks), k) || "";
}

export function potong(teks, n) {
	const k = jumlah(n);
	if (k === null) return "";
	return teksPotong(aman(teks), k) || "";
}

export function bersih(teks) {
	return teksBersih(aman(teks));
}

export function keHeksa(teks) {
	return keHeksaDasar(aman(teks));
}

export function dariHeksa(kode) {
	const h = aman(kode).trim();
	if (!h || h.length % 2 !== 0 || !/^[0-9a-fA-F]+$/.test(h)) return null;
	return Buffer.from(h, "hex").toString("utf8");
}

export function slug(teks) {
	return slugDasar(aman(teks)) || "";
}

export function banding(a, b) {
	const x = aman(a);
	const y = aman(b);
	const ka = hitungKata(x);
	const kb = hitungKata(y);
	const sama = x === y;
	return {
		panjangA: x.length,
		panjangB: y.length,
		selisihPanjang: Math.abs(x.length - y.length),
		kataA: ka.kata,
		kataB: kb.kata,
		kalimatA: ka.kalimat,
		kalimatB: kb.kalimat,
		sama,
		ringkasan: `- Panjang A: ${x.length}\n- Panjang B: ${y.length}\n- Kata A: ${ka.kata}\n- Kata B: ${kb.kata}\n- Sama: ${sama ? "ya" : "tidak"}`,
	};
}

export function statistik(teks) {
	const s = aman(teks);
	const h = hitungKata(s);
	return {
		karakter: s.length,
		karakterTanpaSpasi: h.karakterTanpaSpasi,
		kata: h.kata,
		kalimat: h.kalimat,
		baris: s.split(/\r?\n/).length,
		spasi: (s.match(/\s/g) || []).length,
		angka: (s.match(/[0-9]/g) || []).length,
		huruf: (s.match(/\p{L}/gu) || []).length,
		unik: new Set([...s]).size,
		cuplikan: s.slice(0, 80),
	};
}
