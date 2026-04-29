const fs = require('fs');

let versionContent = fs.readFileSync('D:/Trae/pgm/ITEM/frontend/src/views/version/index.vue', 'utf8');
versionContent = versionContent.replace(/\|\| '鏈[^}]* }}/g, "|| '未设置' }}");
fs.writeFileSync('D:/Trae/pgm/ITEM/frontend/src/views/version/index.vue', versionContent, 'utf8');
