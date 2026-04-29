const fs = require('fs');
const path = require('path');
const dir = 'd:/Trae/pgm/ITEM/frontend/src/views';
const modules = ['user', 'product', 'project', 'requirement', 'task', 'version'];

for (const mod of modules) {
  const filePath = path.join(dir, mod, 'index.vue');
  if (fs.existsSync(filePath)) {
    let content = fs.readFileSync(filePath, 'utf-8');
    
    const replacements = [
      { regex: /<el-icon><Search \/><\/el-icon>\s*查询/g, replace: '<el-icon><Search /></el-icon>查询' },
      { regex: /<el-icon><Refresh \/><\/el-icon>\s*重置/g, replace: '<el-icon><Refresh /></el-icon>重置' },
      { regex: /<el-icon><Download \/><\/el-icon>\s*导出/g, replace: '<el-icon><Download /></el-icon>导出' },
      { regex: /<el-icon><Upload \/><\/el-icon>\s*导入/g, replace: '<el-icon><Upload /></el-icon>导入' }
    ];

    let changed = false;
    for (const r of replacements) {
      if (r.regex.test(content)) {
        content = content.replace(r.regex, r.replace);
        changed = true;
      }
    }
    
    // Also catch <el-icon><Plus /></el-icon> 新建产品 etc
    const plusRegex = /<el-icon><Plus \/><\/el-icon>\s*(新建[^\s<]+)/g;
    if (plusRegex.test(content)) {
      content = content.replace(plusRegex, '<el-icon><Plus /></el-icon>$1');
      changed = true;
    }

    const addRegex = /<el-icon><Plus \/><\/el-icon>\s*(添加[^\s<]+)/g;
    if (addRegex.test(content)) {
      content = content.replace(addRegex, '<el-icon><Plus /></el-icon>$1');
      changed = true;
    }

    if (changed) {
      fs.writeFileSync(filePath, content, 'utf-8');
      console.log('Cleaned newlines in ' + mod);
    }
  }
}
