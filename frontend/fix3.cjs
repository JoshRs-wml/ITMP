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

    // Fix remaining broken characters
    content = content.replace(/status: '状\uFFFD\?/g, "status: '状态'");
    content = content.replace(/return '\uFFFD\?/g, "return '-'");
    content = content.replace(/请输入产品名\uFFFD\?/g, "请输入产品名称'");
    content = content.replace(/状态流转成\uFFFD\?/g, "状态流转成功'");
    content = content.replace(/开始推\uFFFD\?\//g, "开始推进</");
    content = content.replace(/开始推\uFFFD\?/g, "开始推进");
    content = content.replace(/separator="\uFFFD\?/g, 'separator="/"');
    content = content.replace(/已延\uFFFD\?/g, "已延期'");
    content = content.replace(/未设\uFFFD\?/g, "未设置'");
    content = content.replace(/请输入项目名\uFFFD\?/g, "请输入项目名称'");
    content = content.replace(/P1: '\uFFFD\?/g, "P1: '高'");
    content = content.replace(/P2: '\uFFFD\?/g, "P2: '中'");
    content = content.replace(/P3: '\uFFFD\?/g, "P3: '低'");
    content = content.replace(/请输入标\uFFFD\?/g, "请输入标题'");
    content = content.replace(/开始处\uFFFD\?\//g, "开始处理</");
    content = content.replace(/开始处\uFFFD\?/g, "开始处理");
    content = content.replace(/未关联需\uFFFD\?/g, "未关联需求'");
    content = content.replace(/需\uFFFD\?\$/g, "需求$");
    content = content.replace(/请选择关联需\uFFFD\?/g, "请选择关联需求'");
    content = content.replace(/工时已累\uFFFD\?/g, "工时已累计'");
    content = content.replace(/开始研\uFFFD\?\//g, "开始研发</");
    content = content.replace(/开始研\uFFFD\?/g, "开始研发");
    content = content.replace(/关联需\uFFFD\?\//g, "关联需求</");
    content = content.replace(/关联需\uFFFD\?/g, "关联需求");
    content = content.replace(/暂无关联需\uFFFD\?\//g, "暂无关联需求<");
    content = content.replace(/仅看未关\uFFFD\?/g, "仅看未关联\"");
    content = content.replace(/请输入版本名\uFFFD\?/g, "请输入版本名称'");
    content = content.replace(/请至少选择一\uFFFD\?/g, "请至少选择一项'");
    content = content.replace(/:\s*'\uFFFD\?/g, ": '-'"); // fallback for return '-' etc
    content = content.replace(/`需\uFFFD\?\$/g, "`需求$");
    content = content.replace(/\uFFFD\?/g, " ");

    fs.writeFileSync(file, content, 'utf8');
    console.log('Patched ' + file);
}
