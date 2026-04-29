const fs = require('fs');

let taskContent = fs.readFileSync('D:/Trae/pgm/ITEM/frontend/src/views/task/index.vue', 'utf8');
let lines = taskContent.split('\n');
lines.splice(128, 2);
lines[127] = '          <el-input v-model="form.description" type="textarea" :rows="4" placeholder="1. 功能开发完&#10;2. 自测通过&#10;3. 验收标准明确" />';
taskContent = lines.join('\n');
fs.writeFileSync('D:/Trae/pgm/ITEM/frontend/src/views/task/index.vue', taskContent, 'utf8');

let versionContent = fs.readFileSync('D:/Trae/pgm/ITEM/frontend/src/views/version/index.vue', 'utf8');
versionContent = versionContent.replace(/\|\| '鏈锟\? }}/g, "|| '未设置' }}");
fs.writeFileSync('D:/Trae/pgm/ITEM/frontend/src/views/version/index.vue', versionContent, 'utf8');
