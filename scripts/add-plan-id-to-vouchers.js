const Database = require('better-sqlite3');
const path = require('path');

const dbPath = path.join(__dirname, '..', 'database', 'marketplace.db');
const db = new Database(dbPath);

console.log('🔄 Adicionando coluna plan_id na tabela vouchers...');

try {
    // Verificar se a coluna já existe
    const columns = db.pragma('table_info(vouchers)');
    const hasPlanId = columns.some(col => col.name === 'plan_id');

    if (!hasPlanId) {
        db.prepare('ALTER TABLE vouchers ADD COLUMN plan_id TEXT REFERENCES plans(id)').run();
        console.log('✅ Coluna plan_id adicionada com sucesso!');
    } else {
        console.log('ℹ️ Coluna plan_id já existe.');
    }

} catch (error) {
    console.error('❌ Erro ao alterar tabela:', error.message);
} finally {
    db.close();
}
