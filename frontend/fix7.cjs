const fs = require('fs');

let taskContent = fs.readFileSync('D:/Trae/pgm/ITEM/frontend/src/views/task/index.vue', 'utf8');
taskContent = taskContent.replace(/placeholder="1\.[^"]*"/, 'placeholder="1. 功能开发完\n2. 自测通过\n3. 验收标准明确"');
fs.writeFileSync('D:/Trae/pgm/ITEM/frontend/src/views/task/index.vue', taskContent, 'utf8');

let versionContent = fs.readFileSync('D:/Trae/pgm/ITEM/frontend/src/views/version/index.vue', 'utf8');
versionContent = versionContent.replace(/\|\| '鏈[^}]* }}/g, "|| '未设置' }}");
versionContent = versionContent.replace(/label="璁″垝寮€[^>]*>/g, 'label="计划开始">');
versionContent = versionContent.replace(/label="宸插叧鑱旈渶[^>]*>/g, 'label="已关联需求">');
versionContent = versionContent.replace(/label="璁″垝缁撴潫[^>]*>/g, 'label="计划结束">');
versionContent = versionContent.replace(/label="璐熻矗[^>]*>/g, 'label="负责人">');

// one more check in task: 
taskContent = fs.readFileSync('D:/Trae/pgm/ITEM/frontend/src/views/task/index.vue', 'utf8');
taskContent = taskContent.replace(/label="楠屾敹璇存槑[^>]*>/g, 'label="验收说明">');
fs.writeFileSync('D:/Trae/pgm/ITEM/frontend/src/views/task/index.vue', taskContent, 'utf8');


fs.writeFileSync('D:/Trae/pgm/ITEM/frontend/src/views/version/index.vue', versionContent, 'utf8');
