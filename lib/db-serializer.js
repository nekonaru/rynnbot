// Serializer database v39. Mengubah data ke bentuk JSON-safe secara async sebelum stringify sinkron.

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

export async function serialisasiJson(data, { isStore = false, kompres = null } = {}) {
	let aman = await transform(data, { isStore }, new WeakSet());
	if (isStore && kompres) aman = await compressStoreArrays(aman, kompres);
	return JSON.stringify(aman, replacerSederhana);
}

export const _replacerSederhana = replacerSederhana;
