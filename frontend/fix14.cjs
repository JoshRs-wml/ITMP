const fs = require('fs');

const files = [
    'D:/Trae/pgm/ITEM/frontend/src/views/product/index.vue',
    'D:/Trae/pgm/ITEM/frontend/src/views/project/index.vue',
    'D:/Trae/pgm/ITEM/frontend/src/views/requirement/index.vue',
    'D:/Trae/pgm/ITEM/frontend/src/views/task/index.vue',
    'D:/Trae/pgm/ITEM/frontend/src/views/user/index.vue',
    'D:/Trae/pgm/ITEM/frontend/src/views/version/index.vue'
];

for (const file of files) {
    let content = fs.readFileSync(file, 'utf8');

    content = content.replace(/label="负责[^"]*"/g, 'label="负责人"');
    content = content.replace(/label="状[^"]*"/g, 'label="状态"');
    content = content.replace(/label="关联需[^"]*"/g, 'label="关联需求"');
    content = content.replace(/label="优先[^"]*"/g, 'label="优先级"');
    content = content.replace(/label="指派[^"]*"/g, 'label="指派人"');
    content = content.replace(/label="创建[^"]*"/g, 'label="创建人"');
    content = content.replace(/label="项[^"]*"/g, 'label="所属项目"'); // but be careful, could match 项目名称 etc.
    
    // more safe:
    content = content.replace(/label="所[^"]*"/g, 'label="所属产品"'); 

    fs.writeFileSync(file, content, 'utf8');
}
