const fs = require('fs');

let versionContent = fs.readFileSync('D:/Trae/pgm/ITEM/frontend/src/views/version/index.vue', 'utf8');
let lines = versionContent.split('\n');

lines[178] = "        <el-table-column prop=\"title\" :label=\"bindType === 'requirement' ? '需求标题' : '任务标题'\" show-overflow-tooltip />";
lines[179] = "        <el-table-column prop=\"status\" label=\"状态\" width=\"120\">";

versionContent = lines.join('\n');
fs.writeFileSync('D:/Trae/pgm/ITEM/frontend/src/views/version/index.vue', versionContent, 'utf8');
