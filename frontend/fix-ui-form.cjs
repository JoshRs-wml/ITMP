const fs = require('fs');

const files = [
    'D:/Trae/pgm/ITEM/frontend/src/views/product/index.vue',
    'D:/Trae/pgm/ITEM/frontend/src/views/project/index.vue',
    'D:/Trae/pgm/ITEM/frontend/src/views/requirement/index.vue',
    'D:/Trae/pgm/ITEM/frontend/src/views/task/index.vue',
    'D:/Trae/pgm/ITEM/frontend/src/views/version/index.vue',
    'D:/Trae/pgm/ITEM/frontend/src/views/user/index.vue'
];

for (const file of files) {
    if (!fs.existsSync(file)) continue;
    let content = fs.readFileSync(file, 'utf8');

    // 1. Change <el-form ...> in dialogs to have label-position="top"
    content = content.replace(/<el-form :model="form" label-width="90px">/g, '<el-form :model="form" label-position="top">');
    content = content.replace(/<el-form :model="form" label-width="80px">/g, '<el-form :model="form" label-position="top">');
    content = content.replace(/<el-form :model="workHourForm" label-width="90px">/g, '<el-form :model="workHourForm" label-position="top">');

    // 2. Fix remaining garbled text
    content = content.replace(/需求标�/g, '需求标题');
    content = content.replace(/验收标准�/g, '验收标准：');
    content = content.replace(/所属产'/g, '所属产品\'');
    content = content.replace(/所属项'/g, '所属项目\'');
    content = content.replace(/需求标'/g, '需求标题\'');
    content = content.replace(/优先'/g, '优先级\'');
    content = content.replace(/状'/g, '状态\'');
    content = content.replace(/预估工时'/g, '预估工时\'');
    content = content.replace(/关联需'/g, '关联需求\'');

    fs.writeFileSync(file, content, 'utf8');
}
console.log('UI forms patched');
