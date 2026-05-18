const Database = require('better-sqlite3');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');
const path = require('path');

// Conectar ao banco de dados
const dbPath = path.join(__dirname, '..', 'database', 'marketplace.db');
const db = new Database(dbPath);

console.log('🏪 Criando loja teste...\n');

// Criar usuário vendedor (seller)
const sellerId = uuidv4();
const sellerPassword = bcrypt.hashSync('senha123', 10);

try {
    // Verificar se o email já existe
    const existingUser = db.prepare('SELECT id FROM users WHERE email = ?').get('vendedor@teste.com');

    if (existingUser) {
        console.log('⚠️  Usuário vendedor@teste.com já existe. Usando o existente...');
        sellerId = existingUser.id;
    } else {
        db.prepare(`
      INSERT INTO users (id, email, password, role, full_name, cpf_cnpj, phone)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(
            sellerId,
            'vendedor@teste.com',
            sellerPassword,
            'seller',
            'Vendedor Teste',
            '12345678901',
            '(11) 98765-4321'
        );
        console.log('✅ Usuário vendedor criado:');
        console.log('   Email: vendedor@teste.com');
        console.log('   Senha: senha123');
        console.log(`   ID: ${sellerId}\n`);
    }

    // Criar loja
    const storeId = uuidv4();

    // Verificar se a loja com slug já existe
    const existingStore = db.prepare('SELECT id FROM stores WHERE slug = ?').get('loja-teste');

    if (existingStore) {
        console.log('⚠️  Loja com slug "loja-teste" já existe!');
        console.log(`   ID: ${existingStore.id}`);
    } else {
        db.prepare(`
      INSERT INTO stores (
        id, owner_id, name, slug, description, email, phone,
        address_street, address_number, address_city, address_state,
        address_zipcode, status
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
            storeId,
            sellerId,
            'Loja Teste',
            'loja-teste',
            'Loja de testes para desenvolvimento do sistema',
            'contato@lojateste.com',
            '(11) 91234-5678',
            'Rua Teste',
            '123',
            'São Paulo',
            'SP',
            '01234-567',
            'pending_approval'
        );

        console.log('✅ Loja criada com sucesso:');
        console.log('   Nome: Loja Teste');
        console.log('   Slug: loja-teste');
        console.log(`   ID: ${storeId}`);
        console.log('   Status: pending_approval (aguardando aprovação)\n');
    }

    console.log('🎉 Processo concluído!');
    console.log('\n📝 Próximos passos:');
    console.log('   1. Acesse /admin/stores no painel admin');
    console.log('   2. Você verá a loja "Loja Teste" aguardando aprovação');
    console.log('   3. Configure os planos antes de ativar');

} catch (error) {
    console.error('❌ Erro ao criar loja:', error.message);
    process.exit(1);
} finally {
    db.close();
}
