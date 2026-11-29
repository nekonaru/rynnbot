// Prestasi dan level v28. Modul murni tanpa efek samping saat import.
// State tersimpan di u.prestasiV28, db.prestasiV28[jid], dan u.levelV28.
// Semua perubahan poin lewat tambahPoin, bukan tulisan langsung ke u.poin.

import { skorProgres } from "../handler/progres.js";
import { lihatQuest } from "../quest.js";
import { tambahPoin } from "../v15/poin.js";
import { BATAS } from "../design-token.js";
import { bangunRespons, formatKosong } from "../respons.js";

const BATAS_PRESTASI = 20;
const BATAS_NAMA = 40;
const BATAS_JID = 100;
const BATAS_PAPAN = Math.min(BATAS.halaman, 10);
const BATAS_LEVEL = 50;
const BATAS_PETA = 100;
const POIN_LEVEL = 50;

function objek(nilai) {
	return nilai !== null && typeof nilai === "object" && !Array.isArray(nilai);
}

function teks(nilai, batas) {
	return String(nilai ?? "").trim().slice(0, batas);
}

function angka(nilai) {
	const n = Number(nilai);
	return Number.isSafeInteger(n) && n >= 0 ? n : 0;
}

function jidBersih(jid) {
	return teks(jid, BATAS_JID).replace(/^@/, "");
}

function kunciNama(nama) {
	return teks(nama, BATAS_NAMA).toLowerCase().replace(/\s+/g, "");
}

function ambilPrestasi(u) {
	if (!objek(u)) return null;
	if (!Array.isArray(u.prestasiV28)) u.prestasiV28 = [];
	return u.prestasiV28;
}

function ambilPeta(db) {
	if (!objek(db)) return null;
	if (!objek(db.prestasiV28)) db.prestasiV28 = {};
	return db.prestasiV28;
}

function userDb(db, jid) {
	const id = jidBersih(jid);
	if (!id || !objek(db) || !objek(db.users)) return null;
	return objek(db.users[id]) ? db.users[id] : null;
}

function batasiPeta(peta) {
	const daftar = Object.keys(peta);
	if (daftar.length <= BATAS_PETA) return;
	const terlama = daftar.reduce((awal, k) => (angka(peta[k]?.at) < angka(peta[awal]?.at) ? k : awal), daftar[0]);
	delete peta[terlama];
}

// Quest dibaca lewat salinan agar pemeriksaan tidak mengubah state pengguna.
function questSiap(u) {
	if (!objek(u.quest)) return false;
	const tiruan = { users: { s: { quest: { ...u.quest } } } };
	return lihatQuest(tiruan, "s").siap === true;
}

const DAFTAR = [
	{ nama: "Pemula", syarat: "Mulai belajar atau jawab soal", poin: 10, uji: (u) => skorProgres(u) >= 1 },
	{ nama: "Penjawab", syarat: "Jawab 3 soal dengan benar", poin: 15, uji: (u) => angka(u.soal?.benar) >= 3 },
	{ nama: "Pembelajar", syarat: "Kumpulkan 5 skor belajar", poin: 20, uji: (u) => angka(u.skorBelajar) >= 5 },
	{ nama: "Kolektor", syarat: "Kumpulkan 3 koleksi", poin: 20, uji: (u) => Array.isArray(u.koleksi) && u.koleksi.length >= 3 },
	{ nama: "Perajin", syarat: "Selesaikan quest harian", poin: 25, uji: (u) => questSiap(u) },
	{ nama: "Penjelajah", syarat: "Simpan 10 riwayat aktivitas", poin: 25, uji: (u) => Array.isArray(u.riwayat) && u.riwayat.length >= 10 },
	{ nama: "Penyimpan", syarat: "Punya 500 money", poin: 30, uji: (u) => angka(u.money) >= 500 },
	{ nama: "Kaya Poin", syarat: "Punya 100 poin", poin: 30, uji: (u) => angka(u.poin) >= 100 },
	{ nama: "Petualang", syarat: "Menang 5 kali di game", poin: 35, uji: (u) => angka(u.game?.menang) >= 5 },
	{ nama: "Perakit", syarat: "Punya 3 prestasi", poin: 40, uji: (u) => Array.isArray(u.prestasiV28) && u.prestasiV28.length >= 3 },
	{ nama: "Loyal", syarat: "Capai level 3", poin: 40, uji: (u) => angka(u.levelV28) >= 3 },
	{ nama: "Juara", syarat: "Menjadi juara turnamen", poin: 50, uji: (u) => u.juara === true || angka(u.menangTurnamen) >= 1 },
];

export function daftarPrestasi() {
	return DAFTAR.map(({ nama, syarat, poin }) => ({ nama, syarat, poin }));
}

export function cekPrestasi(u) {
	const sumber = objek(u) ? u : {};
	const dimiliki = new Set(
		(Array.isArray(sumber.prestasiV28) ? sumber.prestasiV28 : [])
			.map((entri) => kunciNama(objek(entri) ? entri.nama : entri)),
	);
	return DAFTAR.map((def) => {
		const tercapai = Boolean(def.uji(sumber));
		const punya = dimiliki.has(kunciNama(def.nama));
		return {
			nama: def.nama,
			syarat: def.syarat,
			poin: def.poin,
			tercapai,
			dimiliki: punya,
			baru: tercapai && !punya,
		};
	});
}

export function beriPrestasi(db, jid, nama) {
	const id = jidBersih(jid);
	const dicari = kunciNama(nama);
	if (!id || !dicari) return null;
	const u = userDb(db, id);
	if (!u) return null;
	const def = DAFTAR.find((d) => kunciNama(d.nama) === dicari);
	if (!def || typeof def.uji !== "function" || !def.uji(u)) return null;
	const daftar = ambilPrestasi(u);
	if (!daftar || daftar.length >= BATAS_PRESTASI) return null;
	if (daftar.some((entri) => kunciNama(objek(entri) ? entri.nama : entri) === kunciNama(def.nama))) return null;

	const total = tambahPoin(u, def.poin, `prestasi ${def.nama}`);
	if (total === null) return null;

	const entri = { nama: def.nama, poin: def.poin, at: Date.now() };
	daftar.push(entri);
	u.prestasiV28 = daftar.slice(-BATAS_PRESTASI);

	const peta = ambilPeta(db);
	const lama = objek(peta[id]) ? peta[id] : {};
	peta[id] = {
		jid: id,
		jumlah: Math.min(BATAS_PRESTASI, angka(lama.jumlah) + 1),
		terakhir: def.nama,
		hadiahLevelV28: Array.isArray(lama.hadiahLevelV28) ? lama.hadiahLevelV28.slice(-BATAS_LEVEL) : [],
		at: Date.now(),
	};
	batasiPeta(peta);

	return { jid: id, ...entri, total: angka(u.poin), jumlah: u.prestasiV28.length };
}

export function papanPrestasi(db) {
	if (!objek(db)) return [];
	const peta = objek(db.prestasiV28) ? db.prestasiV28 : {};
	const users = objek(db.users) ? db.users : {};
	const kumpulan = new Set([...Object.keys(peta), ...Object.keys(users)]);
	return [...kumpulan]
		.map((id) => {
			const entri = objek(peta[id]) ? peta[id] : {};
			const u = objek(users[id]) ? users[id] : {};
			const dariUser = Array.isArray(u.prestasiV28) ? u.prestasiV28.length : 0;
			return {
				jid: jidBersih(id),
				jumlah: Math.min(BATAS_PRESTASI, Math.max(angka(entri.jumlah), dariUser)),
				terakhir: teks(entri.terakhir, BATAS_NAMA),
			};
		})
		.filter((x) => x.jid && x.jumlah > 0)
		.sort((a, b) => b.jumlah - a.jumlah || a.jid.localeCompare(b.jid))
		.slice(0, BATAS_PAPAN);
}

export function ringkasPrestasi(u) {
	const sumber = objek(u) ? u : {};
	const daftar = (Array.isArray(sumber.prestasiV28) ? sumber.prestasiV28 : []).slice(-BATAS_PRESTASI);
	if (!daftar.length) return formatKosong("Cek prestasi yang siap diklaim lewat menu prestasi.");
	const baris = daftar.map((entri, i) => {
		const e = objek(entri) ? entri : {};
		return `${i + 1}. ${teks(e.nama, BATAS_NAMA) || "-"} (${angka(e.poin)} poin)`;
	});
	const baru = cekPrestasi(sumber).filter((x) => x.baru).slice(0, BATAS.halaman).map((x) => x.nama);
	return bangunRespons({
		judul: `Prestasi (${daftar.length}/${BATAS_PRESTASI})`,
		isi: baris.join("\n"),
		catatan: baru.length ? `Siap diklaim: ${baru.join(", ")}` : "",
		footer: `Total poin: ${angka(sumber.poin)}`,
	});
}

// Level 1 dimulai dari 0 poin. Tiap level berikutnya naik 50 poin bertahap.
export function levelSyarat(level) {
	const n = Number(level);
	if (!Number.isSafeInteger(n) || n < 1 || n > BATAS_LEVEL) return null;
	if (n === 1) return 0;
	return (POIN_LEVEL * (n - 1) * n) / 2;
}

export function levelLihat(u) {
	const sumber = objek(u) ? u : {};
	const poin = angka(sumber.poin);
	let level = Math.max(1, Math.min(angka(sumber.levelV28), BATAS_LEVEL));
	while (level < BATAS_LEVEL && poin >= levelSyarat(level + 1)) level += 1;
	const berikutnya = level < BATAS_LEVEL ? levelSyarat(level + 1) : null;
	return {
		level,
		poin,
		sebelumnya: levelSyarat(level) ?? 0,
		berikutnya,
		sisa: berikutnya === null ? 0 : Math.max(0, berikutnya - poin),
	};
}

export function levelNaik(u) {
	if (!objek(u)) return null;
	const info = levelLihat(u);
	const lama = Math.min(angka(u.levelV28), BATAS_LEVEL);
	u.levelV28 = info.level;
	return { ...info, lama, naik: info.level > lama };
}

export function levelPapan(db) {
	if (!objek(db) || !objek(db.users)) return [];
	return Object.entries(db.users)
		.filter(([, u]) => objek(u))
		.map(([id, u]) => {
			const info = levelLihat(u);
			return { jid: jidBersih(id), level: info.level, poin: info.poin };
		})
		.filter((x) => x.jid && (x.level > 1 || x.poin > 0))
		.sort((a, b) => b.level - a.level || b.poin - a.poin || a.jid.localeCompare(b.jid))
		.slice(0, BATAS_PAPAN);
}

export function levelHadiah(db, jid, level) {
	const id = jidBersih(jid);
	const n = Number(level);
	if (!id || !Number.isSafeInteger(n) || n < 2 || n > BATAS_LEVEL) return null;
	const u = userDb(db, id);
	if (!u || levelLihat(u).level < n) return null;
	const peta = ambilPeta(db);
	const entri = objek(peta[id]) ? peta[id] : {};
	const diklaim = (Array.isArray(entri.hadiahLevelV28) ? entri.hadiahLevelV28 : [])
		.filter((x) => Number.isSafeInteger(x) && x >= 2 && x <= BATAS_LEVEL);
	if (diklaim.includes(n)) return null;

	const hadiah = 25;
	const total = tambahPoin(u, hadiah, `hadiah level ${n}`);
	if (total === null) return null;

	diklaim.push(n);
	peta[id] = {
		jid: id,
		jumlah: Math.min(BATAS_PRESTASI, angka(entri.jumlah)),
		terakhir: teks(entri.terakhir, BATAS_NAMA),
		hadiahLevelV28: diklaim.slice(-BATAS_LEVEL),
		at: Date.now(),
	};
	batasiPeta(peta);

	return { jid: id, level: n, poin: hadiah, total: angka(u.poin) };
}
