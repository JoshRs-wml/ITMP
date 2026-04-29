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

    // Catch-all: if there is `:title="form.id ? 'A' : 'B'" 'A' : 'B'"`
    content = content.replace(/(:title=\"form\.id \? '[^']+' : '[^']+'\")[^w>]+(width=)/g, '$1 $2');

    fs.writeFileSync(file, content, 'utf8');
    console.log('Patched ' + file);
}
