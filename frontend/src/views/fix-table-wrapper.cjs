const fs = require('fs');
const path = require('path');
const dir = 'd:/Trae/pgm/ITEM/frontend/src/views';
const modules = ['product', 'project', 'requirement', 'task', 'version'];

for (const mod of modules) {
  const filePath = path.join(dir, mod, 'index.vue');
  if (fs.existsSync(filePath)) {
    let content = fs.readFileSync(filePath, 'utf-8');
    
    // Check if table-wrapper is missing closing div
    if (content.includes('class="table-wrapper"')) {
      // Replace </el-table>\s*<el-pagination with </el-table>\n      </div>\n      <el-pagination
      // Wait, there might be multiple </el-table> if we have detail tabs. Let's specifically target the one before pagination.
      // Also check if we already added it.
      if (!content.includes('</div>\n      <el-pagination')) {
        content = content.replace(/<\/el-table>\s*<el-pagination/, '</el-table>\n      </div>\n      <el-pagination');
        fs.writeFileSync(filePath, content, 'utf-8');
        console.log('Fixed ' + mod);
      }
    }
  }
}
