// Router aksi spasi v36. Perintah dasar keluarga menerima aksi sebagai argumen pertama.
// Contoh: .pengumuman buat diarahkan ke case pengumumanbuat dengan sisa argumen.

import { daftarCommandV2 } from "./command-registry.js";
import { keluargaDari } from "./menu-builder.js";

export let DASAR_AKSI = null;
let URUTAN = null;
let peta = null;

function bangunDasar() {
	const fam = new Map();
	for (const e of daftarCommandV2()) {
		const k = (keluargaDari(e.command) || e.command).toLowerCase();
		fam.set(k, (fam.get(k) || 0) + 1);
	}
	for (const k of ["kota", "percobaan", "pemulihan"]) fam.set(k, (fam.get(k) || 0) + 2);
	return [...fam].filter(([, v]) => v > 1).map(([k]) => k);
}

export function invalidate() {
	DASAR_AKSI = null;
	URUTAN = null;
	peta = null;
	keluargaCacheInvalidate();
	return 0;
}

export function daftarAksiDasar() {
	if (!DASAR_AKSI) {
		DASAR_AKSI = new Set(bangunDasar());
		URUTAN = [...DASAR_AKSI].sort((a, b) => b.length - a.length);
	}
	return [...DASAR_AKSI];
}

function bangunPeta() {
	daftarAksiDasar();
	if (peta) return peta;
	peta = new Map();
	for (const e of daftarCommandV2()) {
		const nama = e.command.toLowerCase();
		for (const dasar of URUTAN) {
			if (!nama.startsWith(dasar) || nama === dasar) continue;
			const aksi = nama.slice(dasar.length);
			if (!aksi || aksi.length > 24 || !/^[a-z0-9_]+$/.test(aksi)) continue;
			peta.set(`${dasar}:${aksi}`, nama);
		}
	}
	return peta;
}

export function resolusiAksi(command, args) {
	const dasar = String(command || "").toLowerCase();
	daftarAksiDasar();
	if (!DASAR_AKSI.has(dasar)) return null;
	if (!Array.isArray(args) || !args.length) return null;
	const aksi = String(args[0] || "").toLowerCase();
	const tujuan = bangunPeta().get(`${dasar}:${aksi}`);
	if (!tujuan) return null;
	return { command: tujuan, args: args.slice(1) };
}
