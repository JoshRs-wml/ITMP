const fs = require('fs');

let versionContent = fs.readFileSync('D:/Trae/pgm/ITEM/frontend/src/views/version/index.vue', 'utf8');
let lines = versionContent.split('\n');

lines[170] = "    <el-dialog v-model=\"bindDialogVisible\" :title=\"bindType === 'requirement' ? '关联需求' : '关联任务'\" width=\"680px\">";

versionContent = lines.join('\n');
fs.writeFileSync('D:/Trae/pgm/ITEM/frontend/src/views/version/index.vue', versionContent, 'utf8');
