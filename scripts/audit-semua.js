// Audit gabungan v35. Menjalankan seluruh audit dengan satu perintah.

import { spawnSync } from "child_process";

const daftar = [
	"audit:router",
	"audit:state",
	"audit:menu",
	"audit:kategori",
	"audit:internal",
	"audit:deskripsi",
	"audit:metadata",
	"audit:performa",
	"audit:menu-keluarga",
	"audit:native",
	"audit:v39",
	"audit:integrasi",
	"audit:anomali",
	"audit:lingkungan",
	"audit:rumus",
	"audit:keamanan",
	"audit:v47",
	"audit:v48",
	"audit:v49",
	"audit:v50",
	"audit:v51",
	"audit:v52",
	"audit:v55",
	"audit:v56",
];

const hasil = [];
let gagal = 0;
for (const nama of daftar) {
	const proc = spawnSync(process.execPath, ["scripts/" + nama.replace("audit:", "audit-") + ".js"], { encoding: "utf8" });
	const ok = proc.status === 0;
	if (!ok) gagal++;
	hasil.push({ nama, ok });
	console.log(`${ok ? "OK" : "GAGAL"} ${nama}`);
	if (!ok) console.log((proc.stdout || "").trim().slice(-400));
}
console.log(JSON.stringify({ total: daftar.length, gagal }));
if (gagal) process.exit(1);
