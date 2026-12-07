// Hadiah terpusat v40. Semua kuis dan game baru memberi poin lewat satu pintu ini.
import { tambahPoin } from "../v15/poin.js";

const BATAS_POIN = 50;
const BATAS_UANG = 10000;

function hariIni() {
	return new Date().toISOString().slice(0, 10);
}

export function beriHadiah(db, jid, { poin = 0, uang = 0, sumber = "aktivitas" } = {}) {
	const u = db?.users?.[jid];
	if (!u) return null;
	const hari = hariIni();
	if (!u.hadiahV40 || u.hadiahV40.hari !== hari) u.hadiahV40 = { hari, poin: 0, uang: 0 };
	const dapatPoin = Math.max(0, Math.min(Number(poin) || 0, BATAS_POIN - u.hadiahV40.poin));
	const dapatUang = Math.max(0, Math.min(Number(uang) || 0, BATAS_UANG - u.hadiahV40.uang));
	if (dapatPoin) tambahPoin(u, dapatPoin, sumber);
	if (dapatUang) u.money = (u.money || 0) + dapatUang;
	u.hadiahV40.poin += dapatPoin;
	u.hadiahV40.uang += dapatUang;
	if (dapatPoin || dapatUang) {
		u.aktivitasV43 = [...(u.aktivitasV43 || []), { sumber: String(sumber).slice(0, 20), poin: dapatPoin, uang: dapatUang, at: Date.now() }].slice(-20);
	}
	return { poin: dapatPoin, uang: dapatUang };
}

export function sisaHadiah(db, jid) {
	const u = db?.users?.[jid];
	const hari = hariIni();
	const h = u?.hadiahV40?.hari === hari ? u.hadiahV40 : { poin: 0, uang: 0 };
	return { poin: BATAS_POIN - h.poin, uang: BATAS_UANG - h.uang };
}
