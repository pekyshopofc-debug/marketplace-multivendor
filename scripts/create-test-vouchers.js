const Database = require('better-sqlite3');
const { v4: uuidv4 } = require('uuid');
const path = require('path');

// Conectar ao banco de dados
const dbPath = path.join(__dirname, '..', 'database', 'marketplace.db');
const db = new Database(dbPath);

console.log('🎫 Criando vouchers teste...\n');

try {
    // Criar vouchers de exemplo
    const voucherData = [
        {
            code: 'WELCOME15',
            description: 'Voucher de boas-vindas - 15 dias trial',
            trial_days: 15,
            max_uses: 50,
        },
        {
            code: 'PROMO30',
            description: 'Promoção especial - 30 dias trial',
            trial_days: 30,
            max_uses: 20,
        },
        {
            code: 'VIP60',
            description: 'Voucher VIP - 60 dias trial',
            trial_days: 60,
            max_uses: 10,
        },
    ];

    voucherData.forEach(voucher => {
        // Verificar se o voucher já existe
        const existing = db.prepare('SELECT id FROM vouchers WHERE code = ?').get(voucher.code);

        if (existing) {
            console.log(`⚠️  Voucher ${voucher.code} já existe. Pulando...`);
        } else {
            const voucherId = uuidv4();
            db.prepare(`
        INSERT INTO vouchers (id, code, description, trial_days, max_uses, current_uses, is_active)
        VALUES (?, ?, ?, ?, ?, 0, 1)
      `).run(voucherId, voucher.code, voucher.description, voucher.trial_days, voucher.max_uses);

            console.log(`✅ Voucher criado: ${voucher.code}`);
            console.log(`   Descrição: ${voucher.description}`);
            console.log(`   Trial: ${voucher.trial_days} dias`);
            console.log(`   Usos máximos: ${voucher.max_uses}\n`);
        }
    });

    console.log('🎉 Vouchers criados com sucesso!');
    console.log('\n📝 Vouchers disponíveis para teste:');
    console.log('   - WELCOME15 (15 dias trial)');
    console.log('   - PROMO30 (30 dias trial)');
    console.log('   - VIP60 (60 dias trial)');

} catch (error) {
    console.error('❌ Erro ao criar vouchers:', error.message);
    process.exit(1);
} finally {
    db.close();
}
