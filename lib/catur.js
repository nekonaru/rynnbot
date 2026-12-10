// Subsistem catur v55. Dipindah dari handler.js tanpa perubahan perilaku:
// pemulihan sesi dari data simpanan, normalisasi promosi, langkah, status,
// dan alamat gambar papan untuk tiap gaya tampilan yang sudah ada.

import { Chess } from "chess.js";

export const PROMOSI_VALID = {
	q: "q",
	queen: "q",
	menteri: "q",
	r: "r",
	rook: "r",
	benteng: "r",
	b: "b",
	bishop: "b",
	gajah: "b",
	mentri: "b",
	n: "n",
	knight: "n",
	kuda: "n",
};

export function normalisasiPromosi(promotion) {
	return PROMOSI_VALID[promotion] || "q";
}

export function perluPulihkan(sesi) {
	if (!sesi) return false;
	return !(sesi instanceof Chess) || (sesi._board && sesi._board.some((v) => v === null));
}

export function pulihkanSesi(tersimpan, daftarField = []) {
	const game = new Chess(tersimpan?._fen || undefined);
	const tambahan = {};
	for (const field of daftarField) {
		if (tersimpan && field in tersimpan) tambahan[field] = tersimpan[field];
	}
	Object.assign(game, tambahan);
	if (tersimpan && "_fen" in tersimpan && !daftarField.includes("_fen")) game._fen = tersimpan._fen;
	return game;
}

export function buatPermainan(fen) {
	const game = new Chess(fen || undefined);
	game._fen = game.fen();
	return game;
}

export function cobaLangkah(game, from, to, promotion) {
	try {
		const langkah = game.move({ from, to, promotion: promotion || "q" });
		game._fen = game.fen();
		return { ok: true, langkah };
	} catch (galat) {
		return { ok: false, galat };
	}
}

export function statusPermainan(game) {
	if (!game || typeof game.isGameOver !== "function") return null;
	if (game.isCheckmate()) return "Checkmate";
	if (game.isDraw()) return "Draw";
	if (game.isGameOver()) return "Game Over";
	return null;
}

export function urlPapan(fen, { gaya = "grup", dariSisiHitam = false } = {}) {
	const e = encodeURI(fen || "");
	if (gaya === "solo") {
		return [
			`https://www.chess.com/dynboard?fen=${e}&size=3&coordinates=inside`,
			`https://www.chess.com/dynboard?fen=${e}&board=graffiti&piece=graffiti&size=3&coordinates=inside`,
			`https://chessboardimage.com/${e}.png`,
			`https://backscattering.de/web-boardimage/board.png?fen=${e}&coordinates=true&size=765`,
			`https://fen2image.chessvision.ai/${e}/`,
		];
	}
	if (gaya === "mulai") {
		return [
			`https://www.chess.com/dynboard?fen=${e}&size=3&coordinates=inside`,
			`https://www.chess.com/dynboard?fen=${e}&board=graffiti&piece=graffiti&size=3&coordinates=inside`,
			`https://chessboardimage.com/${e}.png`,
			`https://backscattering.de/web-boardimage/board.png?fen=${e}`,
			`https://fen2image.chessvision.ai/${e}`,
		];
	}
	return [
		`https://www.chess.com/dynboard?fen=${e}&size=3&coordinates=inside${dariSisiHitam ? "" : "&flip=true"}`,
		`https://www.chess.com/dynboard?fen=${e}&board=graffiti&piece=graffiti&size=3&coordinates=inside${dariSisiHitam ? "" : "&flip=true"}`,
		`https://chessboardimage.com/${e}${dariSisiHitam ? "" : "-flip"}.png`,
		`https://backscattering.de/web-boardimage/board.png?fen=${e}&coordinates=true&size=765${dariSisiHitam ? "" : "&orientation=black"}`,
		`https://fen2image.chessvision.ai/${e}/${dariSisiHitam ? "?pov=black" : ""}`,
	];
}

export { Chess };
