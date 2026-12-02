// Audit native v37. Menjaga hasil optimalisasi tidak kembali ke pola lama.

import fs from "fs";

const masalah = [];
const handler = fs.readFileSync("handler.js", "utf8");
const registry = fs.readFileSync("lib/command-registry.js", "utf8");
const pesan = fs.readFileSync("src/message.js", "utf8");
const index = fs.readFileSync("index.js", "utf8");
const database = fs.readFileSync("src/database.js", "utf8");
const menu = fs.readFileSync("lib/menu-builder.js", "utf8");

if (/^\s*pasangSweeperState\(\);/m.test(handler)) masalah.push("sweeper masih dipasang saat import handler");
if (!/pasangSweeperState\(\{\s*globalObj: global, dbObj: global\.db\s*\}\)/.test(handler)) masalah.push("sweeper tidak menerima dbObj");
if (/global\.q\s*=/.test(handler)) masalah.push("global.q masih ditimpa tiap pesan");
if (/const jumlahCase = \(isiHandler\.match/.test(registry)) masalah.push("registry masih membaca handler saat runtime");
if (!/indeks\.get\(c\)/.test(registry)) masalah.push("infoCommand tidak memakai indeks O(1)");
if (!/RYNN_DEV === "1" \? `..\/handler\.js\?update=/.test(pesan)) masalah.push("cache busting update tidak dibatasi RYNN_DEV");
if (/pasangGuardProses/.test(index)) masalah.push("guard proses masih dipasang di dalam startRynnBot");
if (!/_expiredTimers = new Map\(\)/.test(database)) masalah.push("timer expired belum memakai peta bernama");
if (!/timer\.unref\?\.\(\)/.test(database)) masalah.push("timer expired belum di-unref");
if (!/formatterTanggal\(/.test(handler)) masalah.push("formatter tanggal belum di-cache");
if (!/if \(cmdInput === cmdTarget\) continue;/.test(handler)) masalah.push("didyoumean belum memotong similarity lebih awal");
if (!/join\("\\n\\n"\)/.test(menu)) masalah.push("allmenu masih menyatukan blok dengan connector");
if (!/cacheTeks\(`allmenu-ringkas:/.test(menu)) masalah.push("allmenu ringkas belum di-cache");
if (/^import .*from "awesome-phonenumber";/m.test(handler)) masalah.push("awesome-phonenumber masih diimpor statis");
if (/^import .*from "\.\/src\/clonebot\.js";/m.test(handler)) masalah.push("clonebot masih diimpor statis");
if (/^import .*from "\.\/lib\/scraper\.js";/m.test(handler)) masalah.push("scraper masih diimpor statis");
if (!/function ambilImporV38\(/.test(handler)) masalah.push("helper impor malas tidak ada");
if (!/const REGEX_PIN =/.test(handler)) masalah.push("regex PIN belum diangkat");
if (!/bersihkanStateSekarang\(\{ globalObj: global, dbObj: global\.db, batasMenit: 0 \}\)/.test(handler)) masalah.push("pemeliharaan belum memakai sweeper resmi");
if (!/const DEFAULT_SET = \{/.test(fs.readFileSync("src/message.js", "utf8"))) masalah.push("default database belum diangkat");

console.log(JSON.stringify({ masalah }, null, 2));
if (masalah.length) process.exit(1);
