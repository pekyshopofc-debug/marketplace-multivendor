const db = require('better-sqlite3')('database/marketplace.db');
const bcrypt = require('bcrypt');

async function resetPasswords() {
    try {
        // Generate fresh hash for 'admin123'
        const passwordHash = await bcrypt.hash('admin123', 10);
        console.log('New Password Hash:', passwordHash);

        // Update admin password
        db.prepare("UPDATE users SET password = ? WHERE email = 'admin@marketplace.com'").run(passwordHash);
        console.log('✅ Admin password updated.');

        // Update all seller passwords
        db.prepare("UPDATE users SET password = ? WHERE role = 'seller'").run(passwordHash);
        console.log('✅ All seller passwords updated.');

        console.log('\nCredenciais de Login:');
        console.log('- Admin: admin@marketplace.com / admin123');
        console.log('- Sellers: vendedor_*@test.com / admin123');
    } catch (e) {
        console.error('Error:', e);
    }
}

resetPasswords();
