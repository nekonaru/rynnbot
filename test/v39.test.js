import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "fs";
import { serialisasiJson } from "../lib/db-serializer.js";
import { compressMessage, compressMessageAsync, decompressMessage } from "../lib/function.js";

test("serializer membuang _id dan BigInt", async () => {
	const data = { _id: "x", big: 1n, anak: { _id: "y", ok: true }, arr: [1n, { _id: "z", a: 1 }] };
	const s = await serialisasiJson(data, { kompres: null });
	const parsed = JSON.parse(s);
	assert.equal("_id" in parsed, false);
	assert.equal(parsed.big, "1");
	assert.equal("_id" in parsed.anak, false);
	assert.equal(parsed.arr[0], "1");
	assert.equal("_id" in parsed.arr[1], false);
});

test("serializer mempertahankan urutan array", async () => {
	const data = { arr: [1, 2, 3], nama: "x" };
	assert.deepEqual(JSON.parse(await serialisasiJson(data)).arr, [1, 2, 3]);
});

test("compressMessageAsync round-trip", async () => {
	const msg = { key: { id: "abc", remoteJid: "123@s.whatsapp.net" }, message: { conversation: "halo" } };
	const terkompresi = await compressMessageAsync(msg);
	const syncKompresi = compressMessage(msg);
	assert.equal(typeof terkompresi, "string");
	assert.equal(terkompresi, syncKompresi);
	const dekompresi = decompressMessage(terkompresi);
	assert.equal(dekompresi?.key?.id, "abc");
	assert.equal(dekompresi?.message?.conversation, "halo");
});

test("compressMessageAsync aman untuk input kosong", async () => {
	assert.equal(await compressMessageAsync(null), null);
	assert.equal(await compressMessageAsync("x"), "x");
	assert.equal(await compressMessageAsync("x"), "x");
});

test("serializer mengompres array pesan store sekali", async () => {
	const data = { messages: { chat: { array: [{ key: { id: "a" }, message: { conversation: "x" } }] } } };
	const kompres = async (m) => `K:${m.key.id}`;
	const s = await serialisasiJson(data, { isStore: true, kompres });
	assert.deepEqual(JSON.parse(s).messages.chat.array, ["K:a"]);
	// Tidak terjadi compress double pada string.
	assert.equal(JSON.parse(s).messages.chat.array[0], "K:a");
});

test("database memakai serializer async", () => {
	const s = fs.readFileSync("src/database.js", "utf8");
	assert.match(s, /serialisasiJson\(this\.data, \{ isStore, kompres: compressMessageAsync \}\)/);
	assert.equal(/JSON\.stringify\(this\.data, \(key, value\) =>/.test(s), false);
	assert.match(s, /_lastSafeData/);
});
