const fs = require('fs');

let taskContent = fs.readFileSync('D:/Trae/pgm/ITEM/frontend/src/views/task/index.vue', 'utf8');
taskContent = taskContent.replace(/placeholder="一句话说明任务目标.*/, 'placeholder="一句话说明任务目标（200字以内）" />');
taskContent = taskContent.replace(/placeholder="涓€鍙ヨ瘽璇存槑浠诲姟.*?200瀛椾互鍐咃級"/, 'placeholder="一句话说明任务目标（200字以内）"');
taskContent = taskContent.replace(/<el-form-item label="关联需[^>]*>/g, '<el-form-item label="关联需求">');
taskContent = taskContent.replace(/<el-form-item label="鍏宠仈闇€[^>]*>/g, '<el-form-item label="关联需求">');
fs.writeFileSync('D:/Trae/pgm/ITEM/frontend/src/views/task/index.vue', taskContent, 'utf8');

let versionContent = fs.readFileSync('D:/Trae/pgm/ITEM/frontend/src/views/version/index.vue', 'utf8');
versionContent = versionContent.replace(/\|\| '鏈[^}]* }}/g, "|| '未设置' }}");
fs.writeFileSync('D:/Trae/pgm/ITEM/frontend/src/views/version/index.vue', versionContent, 'utf8');
