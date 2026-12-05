// Pembersih state game dan tes yang ditinggalkan user. Dipindah dari handler.js
// agar router tetap tipis dan perilaku ini bisa diuji terpisah.

export const NAMA_STATE = [
	"quizState", "quizBeruntunState", "mbtiState", "hangmanState", "soalState", "tebakState",
	"wordleState", "sudokuState", "game2048State", "tebakTokohState", "tebakLaguState",
	"riddleState", "tebakUrutanState", "tebakDataV23",
	"transferPending", "rateLimitState", "turnamenMesin", "kuisHarian", "tebakWarna",
	"timState", "firstSetupStates",
];

const NAMA_DB = ["gameBaruV31", "arcadeV33", "tebakV40"];
const NAMA_DB35 = ["ruang35", "stateV35"];

function usang(nilai, batas) {
	if (nilai === null || typeof nilai !== "object") return false;
	const at = Number.isFinite(nilai.at) ? nilai.at : nilai.dibuatAt;
	return Number.isFinite(at) && at < batas;
}

function bersihkanPeta(peta, batas) {
	let n = 0;
	if (peta instanceof Map) {
		for (const [kunci, nilai] of peta) {
			if (usang(nilai, batas)) {
				peta.delete(kunci);
				n++;
			}
		}
	} else if (Array.isArray(peta)) {
		const sisa = peta.filter((nilai) => !usang(nilai, batas));
		n = peta.length - sisa.length;
		if (n) peta.splice(0, peta.length, ...sisa);
	} else if (peta && typeof peta === "object") {
		for (const [kunci, nilai] of Object.entries(peta)) {
			if (usang(nilai, batas)) {
				delete peta[kunci];
				n++;
			}
		}
	}
	return n;
}

function bersihkanDb(db, batas) {
	if (!db || typeof db !== "object") return 0;
	let n = 0;
	for (const nama of NAMA_DB) {
		const ruang = db[nama];
		if (!ruang || typeof ruang !== "object") continue;
		for (const kunci of Object.keys(ruang)) n += bersihkanPeta(ruang[kunci], batas);
	}
	for (const nama of NAMA_DB35) {
		if (!db[nama] || typeof db[nama] !== "object") continue;
		n += bersihkanPeta(db[nama], batas);
	}
	return n;
}

export function bersihkanStateSekarang({ globalObj = global, dbObj, batasMenit = 15 } = {}) {
	const batas = Date.now() - batasMenit * 60 * 1000;
	let n = 0;
	for (const nama of NAMA_STATE) n += bersihkanPeta(globalObj[nama], batas);
	n += bersihkanDb(dbObj || globalObj.db, batas);
	return n;
}

export function pasangSweeperState({ globalObj = global, dbObj, batasMenit = 15, intervalMenit = 5 } = {}) {
	if (globalObj._stateSweeper) return globalObj._stateSweeper;
	const bersihkan = () => bersihkanStateSekarang({ globalObj, dbObj, batasMenit });
	bersihkan();
	globalObj._stateSweeper = setInterval(bersihkan, intervalMenit * 60 * 1000);
	globalObj._stateSweeper.unref?.();
	return globalObj._stateSweeper;
}
