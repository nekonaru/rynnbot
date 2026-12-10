// Serializer database v39. Mengubah data ke bentuk JSON-safe secara async sebelum stringify sinkron.
// v55: cache kompresi per chat untuk store. Chat yang tidak berubah memakai hasil kompresi
// sebelumnya. Versi chat adalah panjang array ditambah id pesan pertama dan terakhir.
// Cache dibuang saat array chat diganti (restore/startup membuat objek baru) atau saat
// bersihCacheStore() dipanggil. Perubahan isi pesan di tengah array dengan id yang sama
// tidak terdeteksi oleh versi ini, sesuai batas desain v55.

const replacerSederhana = (key, value) => {
	if (key === "_id") return undefined;
	if (typeof value === "bigint") return value.toString();
	return value;
};

async function transform(node, konteks, seen) {
	if (node === null || typeof node !== "object") {
		if (typeof node === "bigint") return node.toString();
		return node;
	}
	if (seen.has(node)) return null;
	seen.add(node);
	if (Array.isArray(node)) {
		const hasil = [];
		for (const item of node) hasil.push(await transform(item, konteks, seen));
		seen.delete(node);
		return hasil;
	}
	if (Buffer.isBuffer(node)) {
		seen.delete(node);
		return { type: "Buffer", data: [...node] };
	}
	if (node instanceof Date) {
		seen.delete(node);
		return node.toISOString();
	}
	const hasil = {};
	for (const [k, v] of Object.entries(node)) {
		if (k === "_id") continue;
		const baru = await transform(v, konteks, seen);
		if (baru !== undefined) hasil[k] = baru;
	}
	seen.delete(node);
	return hasil;
}

async function compressStoreArrays(node, kompres) {
	if (node === null || typeof node !== "object") return node;
	if (Array.isArray(node)) {
		const hasil = [];
		for (const item of node) hasil.push(await compressStoreArrays(item, kompres));
		return hasil;
	}
	if (Array.isArray(node.array)) {
		const hasilArray = [];
		for (const item of node.array) {
			if (item && typeof item === "object" && !Buffer.isBuffer(item)) hasilArray.push(await kompres(item));
			else hasilArray.push(item);
		}
		return { ...node, array: hasilArray };
	}
	const hasil = {};
	for (const [k, v] of Object.entries(node)) hasil[k] = await compressStoreArrays(v, kompres);
	return hasil;
}

// Cache per chat: jid -> { array, versi, hasil }. Entri yang array-nya diganti
// (identitas berbeda) selalu dianggap berubah.
const cacheStore = new Map();
let hitCacheStore = 0;
let missCacheStore = 0;

export function bersihCacheStore() {
	cacheStore.clear();
	hitCacheStore = 0;
	missCacheStore = 0;
}

export function statistikCacheStore() {
	return { entri: cacheStore.size, hit: hitCacheStore, miss: missCacheStore };
}

function versiChat(array) {
	const pertama = array[0]?.key?.id || "";
	const terakhir = array[array.length - 1]?.key?.id || "";
	return `${array.length}:${pertama}:${terakhir}`;
}

async function kompresChat(jid, nodeChat, kompres) {
	const array = nodeChat.array;
	const versi = versiChat(array);
	const entri = cacheStore.get(jid);
	if (entri && entri.array === array && entri.versi === versi) {
		hitCacheStore++;
		return entri.hasil;
	}
	missCacheStore++;
	const hasilArray = [];
	for (const item of array) {
		if (item && typeof item === "object" && !Buffer.isBuffer(item)) {
			const bersih = await transform(item, {}, new WeakSet());
			hasilArray.push(await kompres(bersih));
		} else {
			hasilArray.push(await transform(item, {}, new WeakSet()));
		}
	}
	const { array: _abaikan, ...sisa } = nodeChat;
	const hasil = { ...(await transform(sisa, {}, new WeakSet())), array: hasilArray };
	cacheStore.set(jid, { array, versi, hasil });
	return hasil;
}

async function serialisasiStore(data, kompres) {
	const hasil = {};
	const terlihat = new Set();
	for (const [k, v] of Object.entries(data)) {
		if (k === "messages" && v && typeof v === "object" && !Array.isArray(v)) {
			const messages = {};
			for (const [jid, nodeChat] of Object.entries(v)) {
				terlihat.add(jid);
				if (nodeChat && typeof nodeChat === "object" && Array.isArray(nodeChat.array)) {
					messages[jid] = await kompresChat(jid, nodeChat, kompres);
				} else {
					messages[jid] = await compressStoreArrays(await transform(nodeChat, {}, new WeakSet()), kompres);
				}
			}
			hasil[k] = messages;
		} else {
			hasil[k] = await compressStoreArrays(await transform(v, {}, new WeakSet()), kompres);
		}
	}
	for (const jid of [...cacheStore.keys()]) {
		if (!terlihat.has(jid)) cacheStore.delete(jid);
	}
	return hasil;
}

export async function serialisasiJson(data, { isStore = false, kompres = null } = {}) {
	let aman;
	if (isStore && kompres && data && typeof data === "object" && !Array.isArray(data) && data.messages && typeof data.messages === "object") {
		aman = await serialisasiStore(data, kompres);
	} else {
		aman = await transform(data, { isStore }, new WeakSet());
		if (isStore && kompres) aman = await compressStoreArrays(aman, kompres);
	}
	return JSON.stringify(aman, replacerSederhana);
}

export const _replacerSederhana = replacerSederhana;
