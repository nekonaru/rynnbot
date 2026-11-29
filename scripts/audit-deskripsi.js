// Audit deskripsi v30. Memastikan metadata perintah tidak kosong dan tidak ada keterangan di menu.

import fs from "fs";
import { DESKRIPSI } from "../lib/deskripsi-perintah.js";
import { daftarCommandV2 } from "../lib/command-registry.js";

const handler = fs.readFileSync("handler.js", "utf8");
const berdeskripsi = daftarCommandV2().filter((e) => e.deskripsi).length;
const keteranganMenu = (handler.match(/^\│\$\{setv\} \$\{prefix\}[a-z0-9_]+ \([^\n]*\)$/gm) || []).length;
const kosong = Object.entries(DESKRIPSI).filter(([, v]) => !v).map(([k]) => k);
console.log(JSON.stringify({ metadata: Object.keys(DESKRIPSI).length, berdeskripsi, keteranganMenu, kosong }, null, 2));
if (kosong.length || keteranganMenu) process.exit(1);
