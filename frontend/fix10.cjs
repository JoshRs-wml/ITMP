const fs = require('fs');

let versionContent = fs.readFileSync('D:/Trae/pgm/ITEM/frontend/src/views/version/index.vue', 'utf8');

// Replace everything that looks like `|| '鏈锟? }}` with `|| '未设置' }}`
versionContent = versionContent.replace(/\|\| '鏈锟\? }}/g, "|| '未设置' }}");

fs.writeFileSync('D:/Trae/pgm/ITEM/frontend/src/views/version/index.vue', versionContent, 'utf8');
