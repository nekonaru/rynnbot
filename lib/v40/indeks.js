// Induk modul v40. Semua fitur baru dimuat lewat ambilModul(40).

export * as satuan from "./satuan.js";
export * as tanggal from "./tanggal.js";
export * as teks from "./tekslanjut.js";
export * as tekslanjut from "./tekslanjut.js";
export * as matematika from "./matematika.js";
export * as fisika from "./fisika.js";
export * as kimia from "./kimia.js";
export * as gizi from "./gizi.js";
export * as sejarah from "./sejarah.js";
export * as tebak from "./tebak.js";
export * as keuangan from "./keuangan.js";
export * as warung from "./warung.js";
export * as efek from "./efek.js";
export * as sandi from "./sandi.js";
export * as klub from "./klub.js";
export * as voting from "./voting.js";
export * as catatan from "./catatan.js";
export * as statistikku from "./statistikku.js";
export * as hadiah from "./hadiah.js";
export * as kuisData from "./kuis-data.js";

export function statusV40() {
	return [
		"satuan", "tanggal", "teks", "matematika", "fisika", "kimia", "gizi", "sejarah",
		"tebak", "keuangan", "warung", "efek", "sandi", "klub", "voting", "catatan", "statistikku",
	];
}
