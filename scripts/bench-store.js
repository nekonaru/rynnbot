// Benchmark store v55. Store sintetis 200 chat x 200 pesan.
// Mengukur serialisasi penuh pertama, lalu satu chat berubah, lalu tanpa perubahan.
// Target: satu chat berubah di bawah 100 ms.

import { serialisasiJson, bersihCacheStore, statistikCacheStore } from "../lib/db-serializer.js";
import { compressMessageAsync } from "../lib/function.js";

const store = { messages: {} };
for (let c = 0; c < 200; c++) {
	const array = [];
	for (let i = 0; i < 200; i++) {
		array.push({ key: { id: `c${c}-${i}`, remoteJid: `${c}@s.whatsapp.net` }, message: { conversation: `pesan ${c} ${i}` }, pushName: "uji" });
	}
	store.messages[`${c}@s.whatsapp.net`] = { array };
}

bersihCacheStore();
let t = performance.now();
let s = await serialisasiJson(store, { isStore: true, kompres: compressMessageAsync });
const penuhMs = performance.now() - t;
const ukuranMb = (s.length / 1048576).toFixed(2);

store.messages["3@s.whatsapp.net"].array.push({ key: { id: "baru-1", remoteJid: "3@s.whatsapp.net" }, message: { conversation: "pesan baru" }, pushName: "uji" });
t = performance.now();
s = await serialisasiJson(store, { isStore: true, kompres: compressMessageAsync });
const satuChatMs = performance.now() - t;

t = performance.now();
s = await serialisasiJson(store, { isStore: true, kompres: compressMessageAsync });
const tanpaUbahMs = performance.now() - t;

const hasil = { penuhMs: Math.round(penuhMs), satuChatMs: Math.round(satuChatMs), tanpaUbahMs: Math.round(tanpaUbahMs), ukuranMb: Number(ukuranMb), cache: statistikCacheStore() };
console.log(JSON.stringify(hasil, null, 2));
if (satuChatMs > 100) {
	console.error(`satu chat berubah ${Math.round(satuChatMs)} ms melewati target 100 ms`);
	process.exit(1);
}
