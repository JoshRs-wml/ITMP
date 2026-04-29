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
    content = content.replace(/需求管\?\/span>/g, '需求管理</span>');
    content = content.replace(/新建需\?\/el-button>/g, '新建需求</el-button>');
    content = content.replace(/优先\? width=/g, '优先级" width=');
    content = content.replace(/状\? width=/g, '状态" width=');
    content = content.replace(/已完\? /g, '已完成\' ');
    content = content.replace(/待评\?\)/g, '待评审\')');
    content = content.replace(/创建\? width=/g, '创建人" width=');
    content = content.replace(/开始开\?/g, '开始开发');
    content = content.replace(/编辑需\? /g, '编辑需求\' ');
    content = content.replace(/新建需\?"/g, '新建需求"');
    content = content.replace(/需求标\?>/g, '需求标题">');
    content = content.replace(/优先\?>/g, '优先级">');
    content = content.replace(/当前状\?>/g, '当前状态">');
    content = content.replace(/状\?>/g, '状态">');
    content = content.replace(/已发\? /g, '已发布\' ');
    content = content.replace(/创建\?>/g, '创建人">');
    content = content.replace(/项\? width=/g, '项目" width=');
    content = content.replace(/产\? width=/g, '产品" width=');
    content = content.replace(/版\? width=/g, '版本" width=');
    content = content.replace(/任\? width=/g, '任务" width=');
    content = content.replace(/用\? width=/g, '用户" width=');
    content = content.replace(/项\?>/g, '项目">');
    content = content.replace(/产\?>/g, '产品">');
    content = content.replace(/版\?>/g, '版本">');
    content = content.replace(/任\?>/g, '任务">');
    content = content.replace(/用\?>/g, '用户">');
    content = content.replace(/项目管\?\/span>/g, '项目管理</span>');
    content = content.replace(/产品管\?\/span>/g, '产品管理</span>');
    content = content.replace(/版本管\?\/span>/g, '版本管理</span>');
    content = content.replace(/任务管\?\/span>/g, '任务管理</span>');
    content = content.replace(/用户管\?\/span>/g, '用户管理</span>');
    content = content.replace(/新建项\?\/el-button>/g, '新建项目</el-button>');
    content = content.replace(/新建产\?\/el-button>/g, '新建产品</el-button>');
    content = content.replace(/新建版\?\/el-button>/g, '新建版本</el-button>');
    content = content.replace(/新建任\?\/el-button>/g, '新建任务</el-button>');
    content = content.replace(/新建用\?\/el-button>/g, '新建用户</el-button>');
    content = content.replace(/编辑项\? /g, '编辑项目\' ');
    content = content.replace(/新建项\?"/g, '新建项目"');
    content = content.replace(/编辑产\? /g, '编辑产品\' ');
    content = content.replace(/新建产\?"/g, '新建产品"');
    content = content.replace(/编辑版\? /g, '编辑版本\' ');
    content = content.replace(/新建版\?"/g, '新建版本"');
    content = content.replace(/编辑任\? /g, '编辑任务\' ');
    content = content.replace(/新建任\?"/g, '新建任务"');
    content = content.replace(/编辑用\? /g, '编辑用户\' ');
    content = content.replace(/新建用\?"/g, '新建用户"');
    content = content.replace(/\?<strong>/g, '将<strong>');
    content = content.replace(/\?<el-tag/g, '由<el-tag');

    // generic fixes for attributes
    content = content.replace(/label="([^"]+)\?/g, 'label="$1"');
    content = content.replace(/title="([^"]+)\?/g, 'title="$1"');
    content = content.replace(/placeholder="([^"]+)\?/g, 'placeholder="$1"');

    fs.writeFileSync(file, content, 'utf8');
    console.log('Patched ' + file);
}
