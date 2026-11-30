// Audit performa v34. Menjaga startup tetap ringan dan tanpa penonton file aktif di produksi.

import fs from "fs";

const berkas = [];
function kumpulkan(dir) {
	for (const entri of fs.readdirSync(dir, { withFileTypes: true })) {
		if (["node_modules", ".git", "database", "backup", "rynn-session", "test"].includes(entri.name)) continue;
		const penuh = `${dir}/${entri.name}`;
		if (entri.isDirectory()) kumpulkan(penuh);
		else if (entri.name.endsWith(".js")) berkas.push(penuh);
	}
}
kumpulkan(".");

const masalah = [];
for (const nama of berkas) {
	if (nama.startsWith("./test/")) continue;
	const isi = fs.readFileSync(nama, "utf8");
	if (/fs\.watchFile\s*\(/.test(isi) && !/RYNN_DEV/.test(isi)) {
		masalah.push(`${nama}: watchFile tanpa proteksi RYNN_DEV`);
	}
	if (/chokidar\.watch\s*\(/.test(isi) && !/RYNN_DEV/.test(isi)) {
		masalah.push(`${nama}: chokidar watch tanpa proteksi RYNN_DEV`);
	}
	if (/\/lib\/v\d+\//.test(nama) && /fs\.readFileSync\s*\(/.test(isi)) {
		masalah.push(`${nama}: readFileSync pada modul fitur`);
	}
}
const meta = JSON.parse(fs.readFileSync("lib/metadata-case.json", "utf8"));
if (meta.jumlah < 1) masalah.push("metadata-case.json kosong");
console.log(JSON.stringify({ berkas: berkas.length, metadata: meta.jumlah, masalah }, null, 2));
if (masalah.length) process.exit(1);
