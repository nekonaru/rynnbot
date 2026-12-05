// Pembuat soal kuis v40 dari dataset yang sudah ada. Tidak ada data baru.
import { siapkanData } from "../data-state.js";
import * as data from "../data-state.js";

export const JENIS_KUIS = ["planet", "unsur", "suku", "wayang", "fauna", "flora", "kuliner", "wisata", "provinsi", "bahasa"];

export function normalisasi(teks) {
	return String(teks || "")
		.toLowerCase()
		.normalize("NFD")
		.replace(/[\u0300-\u036f]/g, "")
		.replace(/[^a-z0-9]+/g, " ")
		.trim();
}

function pilih(list) {
	return list[Math.floor(Math.random() * list.length)];
}

function ambilNama(teks) {
	const m = String(teks || "").match(/^\*([^*]+)\*/);
	return m ? m[1].trim() : "";
}

function ambilBaris(teks, awalan) {
	const baris = String(teks || "").split("\n").find((x) => x.trim().toLowerCase().startsWith(awalan.toLowerCase()));
	return baris ? baris.slice(baris.indexOf(":") + 1).trim() : "";
}

function sisaTeks(teks) {
	return String(teks || "")
		.split("\n")
		.filter((x, i) => i > 0 && x.trim())
		.join(" ")
		.slice(0, 240);
}

function soalPlanet() {
	const daftar = Object.entries(data.PLANET || {}).filter(([, v]) => v && v.jarak && v.diameter);
	if (!daftar.length) return null;
	const [nama, v] = pilih(daftar);
	const tanya = `Planet apa yang jaraknya ${v.jarak}, diameternya ${v.diameter}, orbitnya ${v.orbit}, dan punya ${v.bulan} bulan?`;
	return { tanya, jawaban: [normalisasi(nama)], nama };
}

function soalUnsur() {
	const daftar = Object.entries(data.UNSUR || {}).filter(([, v]) => v && v.nomor && v.simbol);
	if (!daftar.length) return null;
	const [nama, v] = pilih(daftar);
	const tanya = `Unsur dengan nomor atom ${v.nomor} dan golongan ${v.golongan || "tertentu"} memiliki simbol apa?`;
	return { tanya, jawaban: [normalisasi(v.simbol)], nama: `${v.simbol} (${nama})` };
}

function soalSuku() {
	const peta = new Map();
	for (const [nama, teks] of Object.entries(data.SUKU || {})) {
		const asal = ambilBaris(teks, "Asal:");
		if (!asal) continue;
		const kunci = normalisasi(asal);
		if (!peta.has(kunci)) peta.set(kunci, { asal, nama: [] });
		peta.get(kunci).nama.push(nama.replace(/^Suku\s+/i, ""));
	}
	const grup = [...peta.values()].filter((g) => g.nama.length);
	if (!grup.length) return null;
	const g = pilih(grup);
	return { tanya: `Suku apa yang berasal dari ${g.asal}?`, jawaban: g.nama.map(normalisasi), nama: g.nama.join(" atau ") };
}

function soalWayang() {
	const daftar = Object.entries(data.WAYANG || {}).filter(([nama, teks]) => nama && sisaTeks(teks));
	if (!daftar.length) return null;
	const [nama, teks] = pilih(daftar);
	return { tanya: `Tokoh wayang siapa yang digambarkan: ${sisaTeks(teks)}`, jawaban: [normalisasi(nama)], nama };
}

function soalFaunaFlora(daftar, label) {
	const isi = Array.isArray(daftar) ? daftar.filter((x) => x && x.nama && x.info) : [];
	if (!isi.length) return null;
	const x = pilih(isi);
	return { tanya: `${label} apa yang memiliki ciri: ${x.info} Asal: ${x.asal || "Indonesia"}.`, jawaban: [normalisasi(x.nama)], nama: x.nama };
}

function soalKuliner() {
	const daftar = Object.entries(data.KULINER || {}).filter(([nama, teks]) => nama && ambilNama(teks));
	if (!daftar.length) return null;
	const [nama, teks] = pilih(daftar);
	const asal = ambilBaris(teks, "Asal:");
	return { tanya: `Kuliner apa yang berasal dari ${asal || "Indonesia"} dengan ciri: ${sisaTeks(teks)}`, jawaban: [normalisasi(nama)], nama };
}

function soalWisata() {
	const isi = Array.isArray(data.WISATA) ? data.WISATA.filter((x) => x && x.nama && x.info) : [];
	if (!isi.length) return null;
	const x = pilih(isi);
	return { tanya: `Tempat wisata apa yang ada di ${x.provinsi} dengan ciri: ${x.info}`, jawaban: [normalisasi(x.nama)], nama: x.nama };
}

function soalProvinsi() {
	const daftar = Object.entries(data.PROVINSI || {}).filter(([, v]) => v && v.ibukota);
	if (!daftar.length) return null;
	const [nama, v] = pilih(daftar);
	return { tanya: `Apa ibu kota Provinsi ${nama}?`, jawaban: [normalisasi(v.ibukota)], nama: v.ibukota };
}

function soalBahasa() {
	const isi = Array.isArray(data.BAHASA) ? data.BAHASA.filter((x) => x && x.nama && Array.isArray(x.contoh) && x.contoh.length) : [];
	if (!isi.length) return null;
	const x = pilih(isi);
	const contoh = pilih(x.contoh);
	const kata = String(contoh).split("=")[0].trim();
	const cocok = isi.filter((b) => b.contoh.some((c) => String(c).toLowerCase().includes(kata.toLowerCase()))).map((b) => b.nama);
	return { tanya: `Bahasa daerah apa yang memiliki contoh kata "${kata}"?`, jawaban: cocok.map(normalisasi), nama: cocok.join(" atau ") };
}

export async function buatSoal(jenis) {
	await siapkanData();
	const j = String(jenis || "").toLowerCase();
	const soal = (() => {
		switch (j) {
			case "planet": return soalPlanet();
			case "unsur": return soalUnsur();
			case "suku": return soalSuku();
			case "wayang": return soalWayang();
			case "fauna": return soalFaunaFlora(data.FAUNA, "Hewan");
			case "flora": return soalFaunaFlora(data.FLORA, "Tumbuhan");
			case "kuliner": return soalKuliner();
			case "wisata": return soalWisata();
			case "provinsi": return soalProvinsi();
			case "bahasa": return soalBahasa();
			default: return null;
		}
	})();
	if (!soal || !soal.jawaban.length) return null;
	return { jenis: j, ...soal };
}

export function cocokJawaban(soal, teks) {
	const t = normalisasi(teks);
	if (!t) return false;
	return soal.jawaban.some((j) => {
		if (!j) return false;
		if (j === t) return true;
		// Jawaban pendek (simbol, satu kata) harus sama persis agar tidak cocok kebetulan.
		if (j.length < 4 || t.length < 4) return false;
		return t.includes(j) || j.includes(t);
	});
}
