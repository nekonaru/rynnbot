// Induk modul v48. Fitur baru dimuat lewat ambilModul(48).

export * as himpunan from "./himpunan.js";
export * as relasi from "./relasi.js";
export * as teorigraf from "./teorigraf.js";
export * as petualangan from "./petualangan.js";
export * as properti from "./properti.js";
export * as pdf from "./pdf.js";
export * as gambar from "./gambar.js";
export * as foto from "./foto.js";
export * as csv from "./csv.js";
export * as html from "./html.js";
export * as silsilah from "./silsilah.js";
export * as wishlist from "./wishlist.js";
export * as deteksi from "./deteksi.js";
export * as ensiklopedia from "./ensiklopedia.js";
export * as sandiklasik from "./sandiklasik.js";
export * as perluasan from "./perluasan.js";

export function statusV48() {
	return [
		"himpunan", "relasi", "teorigraf", "petualangan", "properti", "pdf", "gambar",
		"foto", "csv", "html", "silsilah", "wishlist", "deteksi", "ensiklopedia",
		"sandiklasik", "perluasan",
	];
}
