// Kekayaan terpadu v45. Satu rumus untuk peringkat dan statistik pribadi.
import { hargaSaham } from "./v41/saham.js";
import { hargaBarang } from "./v41/pasar.js";

export function nilaiSaham(u) {
	return Object.entries(u?.sahamV41 || {}).reduce((s, [kode, v]) => s + (hargaSaham(kode) || 0) * (v?.lot || 0) * 100, 0);
}

export function nilaiPasar(u) {
	return Object.entries(u?.pasarV41 || {}).reduce((s, [barang, jumlah]) => s + (hargaBarang(barang) || 0) * (jumlah || 0), 0);
}

export function hitungKekayaan(u) {
	return (u?.money || 0) + (u?.tabungan || 0) + nilaiSaham(u) + nilaiPasar(u);
}
