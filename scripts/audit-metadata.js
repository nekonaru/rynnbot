// Audit metadata v34. Memastikan lib/metadata-case.json masih sesuai dengan handler.js.

import fs from "fs";
import { execFileSync } from "child_process";

const hasil = JSON.parse(execFileSync(process.execPath, ["scripts/gen-metadata.js", "--check"], { encoding: "utf8" }));
const tersimpan = JSON.parse(fs.readFileSync("lib/metadata-case.json", "utf8"));
const sama = JSON.stringify(hasil.meta) === JSON.stringify(tersimpan.meta) && hasil.jumlah === tersimpan.jumlah;
console.log(JSON.stringify({ jumlah: hasil.jumlah, tersimpan: tersimpan.jumlah, sama }, null, 2));
if (!sama) process.exit(1);
