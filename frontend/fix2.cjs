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
    
    // Fix missing quotes and closing brackets
    content = content.replace(/需求管\uFFFD\?\//g, '需求管理</');
    content = content.replace(/新建需\uFFFD\?\//g, '新建需求</');
    content = content.replace(/优先\uFFFD\? width=/g, '优先级" width=');
    content = content.replace(/状\uFFFD\? width=/g, '状态" width=');
    content = content.replace(/已完\uFFFD\?/g, "已完成'");
    content = content.replace(/待评\uFFFD\?/g, "待评审'");
    content = content.replace(/创建\uFFFD\? width=/g, '创建人" width=');
    content = content.replace(/开始开\uFFFD\?/g, '开始开发');
    content = content.replace(/编辑需\uFFFD\?/g, "编辑需求'");
    content = content.replace(/新建需\uFFFD\?/g, "新建需求'");
    content = content.replace(/需求标\uFFFD\?>/g, '需求标题">');
    content = content.replace(/优先\uFFFD\?>/g, '优先级">');
    content = content.replace(/当前状\uFFFD\?>/g, '当前状态">');
    content = content.replace(/状\uFFFD\?>/g, '状态">');
    content = content.replace(/已发\uFFFD\?/g, "已发布'");
    content = content.replace(/创建\uFFFD\?>/g, '创建人">');
    content = content.replace(/项\uFFFD\? width=/g, '项目" width=');
    content = content.replace(/产\uFFFD\? width=/g, '产品" width=');
    content = content.replace(/版\uFFFD\? width=/g, '版本" width=');
    content = content.replace(/任\uFFFD\? width=/g, '任务" width=');
    content = content.replace(/用\uFFFD\? width=/g, '用户" width=');
    content = content.replace(/项\uFFFD\?>/g, '项目">');
    content = content.replace(/产\uFFFD\?>/g, '产品">');
    content = content.replace(/版\uFFFD\?>/g, '版本">');
    content = content.replace(/任\uFFFD\?>/g, '任务">');
    content = content.replace(/用\uFFFD\?>/g, '用户">');
    content = content.replace(/项目管\uFFFD\?\//g, '项目管理</');
    content = content.replace(/产品管\uFFFD\?\//g, '产品管理</');
    content = content.replace(/版本管\uFFFD\?\//g, '版本管理</');
    content = content.replace(/任务管\uFFFD\?\//g, '任务管理</');
    content = content.replace(/用户管\uFFFD\?\//g, '用户管理</');
    content = content.replace(/新建项\uFFFD\?\//g, '新建项目</');
    content = content.replace(/新建产\uFFFD\?\//g, '新建产品</');
    content = content.replace(/新建版\uFFFD\?\//g, '新建版本</');
    content = content.replace(/新建任\uFFFD\?\//g, '新建任务</');
    content = content.replace(/新建用\uFFFD\?\//g, '新建用户</');
    content = content.replace(/编辑项\uFFFD\?/g, "编辑项目'");
    content = content.replace(/新建项\uFFFD\?/g, "新建项目'");
    content = content.replace(/编辑产\uFFFD\?/g, "编辑产品'");
    content = content.replace(/新建产\uFFFD\?/g, "新建产品'");
    content = content.replace(/编辑版\uFFFD\?/g, "编辑版本'");
    content = content.replace(/新建版\uFFFD\?/g, "新建版本'");
    content = content.replace(/编辑任\uFFFD\?/g, "编辑任务'");
    content = content.replace(/新建任\uFFFD\?/g, "新建任务'");
    content = content.replace(/编辑用\uFFFD\?/g, "编辑用户'");
    content = content.replace(/新建用\uFFFD\?/g, "新建用户'");
    content = content.replace(/\uFFFD\?<strong>/g, '将<strong>');
    content = content.replace(/\uFFFD\?<el-tag/g, '由<el-tag');

    // generic fixes for attributes
    content = content.replace(/label="([^"]+)\uFFFD\?/g, 'label="$1"');
    content = content.replace(/title="([^"]+)\uFFFD\?/g, 'title="$1"');
    content = content.replace(/placeholder="([^"]+)\uFFFD\?/g, 'placeholder="$1"');

    // also for label='...'
    content = content.replace(/label='([^']+)\uFFFD\?/g, "label='$1'");
    
    // Catch-all for \uFFFD\? that are missing '
    content = content.replace(/\uFFFD\?,/g, "',");

    fs.writeFileSync(file, content, 'utf8');
    console.log('Patched ' + file);
}
