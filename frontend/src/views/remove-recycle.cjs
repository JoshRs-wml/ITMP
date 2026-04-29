const fs = require('fs');
const path = require('path');
const dir = 'd:/Trae/pgm/ITEM/frontend/src/views';
const modules = ['user', 'product', 'project', 'requirement', 'task', 'version'];

for (const mod of modules) {
  const filePath = path.join(dir, mod, 'index.vue');
  if (fs.existsSync(filePath)) {
    let content = fs.readFileSync(filePath, 'utf-8');
    
    // Match the entire button element containing 回收站
    const regex1 = /\s*<el-button[^>]*>\s*<el-icon><Delete \/><\/el-icon>回收站\s*<\/el-button>/g;
    
    if (regex1.test(content)) {
      content = content.replace(regex1, '');
      fs.writeFileSync(filePath, content, 'utf-8');
      console.log('Removed from ' + mod);
    }
  }
}
