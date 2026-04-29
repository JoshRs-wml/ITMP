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

    // Fix dialog title
    content = content.replace(/:title="form\.id[^"]+"/g, function(match) {
        if (file.includes('task')) return ':title="form.id ? \'编辑任务\' : \'新建任务\'"';
        if (file.includes('user')) return ':title="form.id ? \'编辑用户\' : \'新建用户\'"';
        if (file.includes('requirement')) return ':title="form.id ? \'编辑需求\' : \'新建需求\'"';
        if (file.includes('project')) return ':title="form.id ? \'编辑项目\' : \'新建项目\'"';
        if (file.includes('product')) return ':title="form.id ? \'编辑产品\' : \'新建产品\'"';
        if (file.includes('version')) return ':title="form.id ? \'编辑版本\' : \'新建版本\'"';
        return match;
    });

    fs.writeFileSync(file, content, 'utf8');
    console.log('Patched ' + file);
}
