const db = require('better-sqlite3')('database/marketplace.db');

try {
    // Check ALL users including password hash
    const users = db.prepare('SELECT id, email, role, full_name, password FROM users').all();
    console.log('All Users in DB:');
    users.forEach(u => console.log(`- ${u.email} | Role: ${u.role} | PWHash: ${u.password?.substring(0, 20)}...`));

    // Check if admin exists
    const admin = db.prepare("SELECT * FROM users WHERE role = 'admin'").get();
    console.log('\nAdmin User:', admin ? admin.email : 'NOT FOUND');
} catch (e) {
    console.error('Error:', e);
}
