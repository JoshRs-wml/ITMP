const fs = require('fs');

const files = [
    'D:/Trae/pgm/ITEM/frontend/src/views/product/index.vue',
    'D:/Trae/pgm/ITEM/frontend/src/views/project/index.vue',
    'D:/Trae/pgm/ITEM/frontend/src/views/requirement/index.vue',
    'D:/Trae/pgm/ITEM/frontend/src/views/task/index.vue',
    'D:/Trae/pgm/ITEM/frontend/src/views/version/index.vue'
];

for (const file of files) {
    let content = fs.readFileSync(file, 'utf8');

    // 修复状态乱码，如果存在的话
    content = content.replace(/label="当前状[^"]*"/g, 'label="当前状态"');
    // 修复日志里的乱码
    content = content.replace(/�将<strong>/g, '将<strong>');
    content = content.replace(/<\/strong> �由/g, '</strong> 由');
    
    // 如果有 toolbar 需要美化，可以在这里加
    
    fs.writeFileSync(file, content, 'utf8');
}
