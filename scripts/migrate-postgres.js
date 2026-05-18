const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

if (!process.env.DATABASE_URL || process.env.DATABASE_URL.includes('[SUA_SENHA_AQUI]')) {
    console.error('❌ Erro: DATABASE_URL inválida ou não configurada no arquivo .env');
    console.error('   Por favor, edite o arquivo .env e coloque a senha do banco Supabase.');
    process.exit(1);
}

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false }
});

async function migrate() {
    console.log('🚀 Iniciando migração para PostgreSQL (Supabase)...');

    try {
        const client = await pool.connect();
        console.log('✅ Conectado ao banco de dados!');

        // Ler schema original
        let schema = fs.readFileSync(path.join(__dirname, '../database/schema.sql'), 'utf8');

        // --- CONVERSÃO SQLITE -> POSTGRES ---

        // 1. Remover "CHECK" enums que podem dar conflito ou simplificar
        // (Postgres suporta, mas vamos garantir compatibilidade simples primeiro)

        // 2. Substituir tipos incompatíveis
        schema = schema.replace(/DATETIME/g, 'TIMESTAMP');
        schema = schema.replace(/INTEGER PRIMARY KEY AUTOINCREMENT/g, 'SERIAL PRIMARY KEY');
        // SQLite usa "INTEGER DEFAULT 1" para booleans, Postgres prefere BOOLEAN
        // Mas manter INTEGER funciona (0/1). Idealmente converteríamos.

        // 3. Ajustar CURRENT_TIMESTAMP
        // Postgres aceita, então ok.

        // 4. Separar comandos
        const commands = schema
            .split(';')
            .map(cmd => cmd.trim())
            .filter(cmd => cmd.length > 0);

        console.log(`📦 Encontrados ${commands.length} comandos SQL.`);

        // Executar um por um
        for (const command of commands) {
            // Pequenos ajustes por comando
            let pgCommand = command;

            // Ignorar comandos "sqlite_sequence" se houver
            if (pgCommand.includes('sqlite_sequence')) continue;

            try {
                await client.query(pgCommand);
                // Mostrar progresso silencioso ou verbose
            } catch (err) {
                // Ignorar erro de "tabela já existe" se for o caso
                if (err.code === '42P07') {
                    // relation exists
                } else {
                    console.warn(`⚠️ Aviso ao executar comando: ${pgCommand.substring(0, 50)}...`);
                    console.warn(`   Erro: ${err.message}`);
                }
            }
        }

        // Criar tabelas extras se necessário (ex: adaptações do db.ts antigo)
        console.log('🔧 Verificando tabelas adicionais...');

        await client.query(`
      CREATE TABLE IF NOT EXISTS store_employees (
          id TEXT PRIMARY KEY,
          store_id TEXT NOT NULL,
          name TEXT NOT NULL,
          email TEXT,
          role TEXT DEFAULT 'staff',
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

        // Criar tabelas de PEDIDOS (que parecem estar faltando no schema.sql original)
        console.log('🔧 Criando schema de Pedidos...');
        await client.query(`
      CREATE TABLE IF NOT EXISTS orders (
          id TEXT PRIMARY KEY,
          store_id TEXT,
          customer_name TEXT,
          customer_email TEXT,
          customer_phone TEXT,
          customer_document TEXT,
          address_street TEXT,
          address_number TEXT,
          address_complement TEXT,
          address_neighborhood TEXT,
          address_city TEXT,
          address_state TEXT,
          address_zipcode TEXT,
          items_total DECIMAL(10,2),
          shipping_cost DECIMAL(10,2),
          grand_total DECIMAL(10,2),
          payment_method TEXT,
          payment_status TEXT,
          delivery_method TEXT,
          delivery_status TEXT,
          transaction_id TEXT,
          payment_link TEXT,
          created_at TIMESTAMP DEFAULT NOW(),
          updated_at TIMESTAMP DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS order_items (
          id TEXT PRIMARY KEY,
          order_id TEXT,
          product_id TEXT,
          product_title TEXT,
          quantity INTEGER,
          unit_price DECIMAL(10,2),
          total_price DECIMAL(10,2)
      );
    `);

        // Adicionar colunas faltantes (migrações manuais do antigo db.ts)
        try {
            await client.query(`ALTER TABLE products ADD COLUMN IF NOT EXISTS image_url TEXT;`);
        } catch (e) { }

        console.log('✅ Schema migrado com sucesso!');
        client.release();
        process.exit(0);

    } catch (err) {
        console.error('❌ Falha fatal na migração:', err);
        process.exit(1);
    }
}

migrate();
