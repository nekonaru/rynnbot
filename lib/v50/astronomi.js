// Astronomi v50. Data planet dari dataset existing dan fase bulan dari siklus sinodik.
import { siapkanData } from "../data-state.js";
import * as data from "../data-state.js";

const AKSI = ["planet", "fasebulan", "jarak", "banding", "acak"];
const SINODIK = 29.530588853;
const BARU = Date.UTC(2000, 0, 6, 18, 14);
const FASE = ["Bulan baru", "Sabit awal", "Kuartal awal", "Cembung awal", "Purnama", "Cembung akhir", "Kuartal akhir", "Sabit akhir"];
const JARAK = { km: 1, au: 149597870.7, ly: 9460730472580.8 };

function planet() {
	return Object.entries(data.PLANET || {}).filter(([, v]) => v && typeof v === "object");
}

function angkaDari(teks) {
	const m = String(teks || "").replace(/\./g, "").match(/(-?\d+(?:,\d+)?)\s*(juta|ribu)?/i);
	if (!m) return null;
	const n = Number(m[1].replace(",", "."));
	const kali = m[2] ? (m[2].toLowerCase() === "juta" ? 1000000 : 1000) : 1;
	return n * kali;
}

export function daftarAstronomi() {
	return AKSI;
}

export async function jalankan(command, text) {
	await siapkanData();
	const aksi = String(command || "").toLowerCase().replace(/^astronomi/, "");
	const b = String(text || "").trim().split(/\s+/).filter(Boolean);
	if (!aksi) return `*Astronomi*\n\nAksi: ${AKSI.join(", ")}\n\nContoh: .astronomi planet Mars\n.astronomi fasebulan\n.astronomi jarak 1 au km\n.astronomi banding Mars Venus`;
	if (!AKSI.includes(aksi)) return `Aksi astronomi tidak dikenal. Pilihan: ${AKSI.join(", ")}`;
	if (aksi === "planet" || aksi === "banding") {
		const daftar = planet();
		if (!daftar.length) return "Data planet belum tersedia.";
		if (aksi === "planet") {
			if (!b[0]) return `Planet tersedia: ${daftar.slice(0, 30).map(([n]) => n).join(", ")}`;
			const x = daftar.find(([n]) => n.toLowerCase() === b.join(" ").toLowerCase());
			if (!x) return `Planet ${b.join(" ")} tidak ditemukan.`;
			return `*${x[0]}*\n\n${Object.entries(x[1]).map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(", ") : v}`).join("\n")}`;
		}
		const cari = (n) => (n ? daftar.find(([k]) => k.toLowerCase() === String(n).toLowerCase()) : undefined);
		const a = cari(b[0]);
		const c = cari(b[1]);
		if (!a || !c) return "Format: .astronomi banding <planet1> <planet2>";
		const kunci = ["diameter", "jarak", "orbit", "bulan"];
		const baris = [];
		for (const k of kunci) {
			const va = a[1][k];
			const vc = c[1][k];
			if (va === undefined && vc === undefined) continue;
			const na = typeof va === "number" ? va : angkaDari(va);
			const nc = typeof vc === "number" ? vc : angkaDari(vc);
			baris.push(`${k}: ${a[0]} ${va ?? "-"} (${na ?? "-"}) vs ${c[0]} ${vc ?? "-"} (${nc ?? "-"})${Number.isFinite(na) && Number.isFinite(nc) ? (na > nc ? `, ${a[0]} lebih besar` : na < nc ? `, ${c[0]} lebih besar` : ", sama") : ""}`);
		}
		return baris.join("\n") || "Tidak ada field yang bisa dibandingkan.";
	}
	if (aksi === "acak") {
		const daftar = planet();
		if (!daftar.length) return "Data planet belum tersedia.";
		const [n, v] = daftar[Math.floor(Math.random() * daftar.length)];
		return `*${n}*\n\n${Object.entries(v).map(([k, x]) => `${k}: ${Array.isArray(x) ? x.join(", ") : x}`).join("\n").slice(0, 800)}`;
	}
	if (aksi === "fasebulan") {
		const tanggal = b[0] ? new Date(b[0]) : new Date();
		if (Number.isNaN(tanggal.getTime())) return "Format tanggal: YYYY-MM-DD";
		const hari = (tanggal.getTime() - BARU) / 86400000;
		const posisi = ((hari % SINODIK) + SINODIK) % SINODIK / SINODIK;
		const umur = posisi * SINODIK;
		const indeks = Math.round(posisi * 8) % 8;
		const terang = Math.round(((1 - Math.cos(2 * Math.PI * posisi)) / 2) * 100);
		return `Fase: ${FASE[indeks]}\nUmur: ${umur.toFixed(1)} hari\nIluminasi: ${terang} persen\nSiklus: ${SINODIK} hari`;
	}
	if (aksi === "jarak") {
		const nilai = Number(b[0]);
		const asal = String(b[1] || "km").toLowerCase();
		const tujuan = String(b[2] || "au").toLowerCase();
		if (!Number.isFinite(nilai) || !JARAK[asal] || !JARAK[tujuan]) return "Format: .astronomi jarak <nilai> <km|au|ly> <km|au|ly>";
		const km = nilai * JARAK[asal];
		return `${nilai} ${asal} = ${(km / JARAK[tujuan]).toLocaleString("id-ID", { maximumFractionDigits: 6 })} ${tujuan}`;
	}
	return `Aksi astronomi tidak dikenal. Pilihan: ${AKSI.join(", ")}`;
}
