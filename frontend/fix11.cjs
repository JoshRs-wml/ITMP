const fs = require('fs');

let versionContent = fs.readFileSync('D:/Trae/pgm/ITEM/frontend/src/views/version/index.vue', 'utf8');
let lines = versionContent.split('\n');

lines[123] = "            <el-descriptions-item label=\"负责人\">{{ currentVersion.ownerId || '未设置' }}</el-descriptions-item>";

versionContent = lines.join('\n');
fs.writeFileSync('D:/Trae/pgm/ITEM/frontend/src/views/version/index.vue', versionContent, 'utf8');
