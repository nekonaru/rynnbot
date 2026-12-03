// Audit v39. Menjaga serializer async, FFmpeg opsional, dan cache invalidasi.

import fs from "fs";

const masalah = [];
const database = fs.readFileSync("src/database.js", "utf8");
const index = fs.readFileSync("index.js", "utf8");
const handler = fs.readFileSync("handler.js", "utf8");
const aturan = fs.readFileSync("lib/v15/aturan.js", "utf8");
const menuAksi = fs.readFileSync("lib/menu-aksi.js", "utf8");

if (/JSON\.stringify\(this\.data, \(key, value\) =>/.test(database)) masalah.push("_doWrite masih memakai JSON.stringify sinkron");
if (/JSON\.stringify\(data, \(key, value\) =>/.test(database)) masalah.push("mongo/sql masih memakai JSON.stringify sinkron");
if (!/serialisasiJson\(this\.data/.test(database)) masalah.push("JsonDB belum memakai serialisasiJson");
if (!/_lastSafeData/.test(database)) masalah.push("tulisan database belum melewati no-op saat tidak berubah");
if (!/global\._ffmpegAvailable/.test(index)) masalah.push("FFmpeg belum menjadi opsional inti");
if (/assertInstalled\(.*FFmpeg/.test(index)) masalah.push("FFmpeg masih memblokir startup");
if (!/for \(const a of Object\.values\(db\.aturan/.test(aturan)) masalah.push("aturanUji masih membuat array");
if (!/for \(const key, nilai\) of Object\.entries\(DEFAULT_SET\)/.test(fs.readFileSync("src/message.js", "utf8")) && !/DEFAULT_SET/.test(fs.readFileSync("src/message.js", "utf8"))) masalah.push("default database tidak ada");
if (/global\.q\s*=/.test(handler)) masalah.push("global.q masih ditimpa tiap pesan");
if (!/function invalidate\(/.test(menuAksi)) masalah.push("menu-aksi belum punya invalidasi cache");

console.log(JSON.stringify({ masalah }, null, 2));
if (masalah.length) process.exit(1);
