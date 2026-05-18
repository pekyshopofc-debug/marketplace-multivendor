const fs = require('fs');
const path = require('path');

const sellerDir = path.join('src', 'app', 'seller');
const groupDir = path.join(sellerDir, '(dashboard)');

// 1. Criar pasta (dashboard)
if (!fs.existsSync(groupDir)) {
    fs.mkdirSync(groupDir);
    console.log('✅ Created (dashboard) dir');
}

// 2. Mover layout.tsx
const layoutSrc = path.join(sellerDir, 'layout.tsx');
const layoutDest = path.join(groupDir, 'layout.tsx');
if (fs.existsSync(layoutSrc)) {
    fs.renameSync(layoutSrc, layoutDest);
    console.log('✅ Moved layout.tsx');
}

// 3. Mover dashboard folder
const dashSrc = path.join(sellerDir, 'dashboard');
const dashDest = path.join(groupDir, 'dashboard');
if (fs.existsSync(dashSrc)) {
    fs.renameSync(dashSrc, dashDest);
    console.log('✅ Moved dashboard folder');
}
