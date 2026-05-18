const Database = require('better-sqlite3');
const { v4: uuidv4 } = require('uuid');
const path = require('path');

// Conectar ao banco de dados
const dbPath = path.join(__dirname, '..', 'database', 'marketplace.db');
const db = new Database(dbPath);

console.log('🔄 Atualizando planos conforme LP PekyShop...\n');

try {
    // 1. Limpar planos existentes (cuidado em produção!)
    // Em um cenário real, arquivaríamos ou atualizaríamos. Aqui vamos resetar para ficar idêntico à LP.
    db.prepare('DELETE FROM plans').run();
    console.log('🗑️  Planos antigos removidos.');

    // 2. Definir novos planos
    const plans = [
        {
            name: 'Plano Mensal',
            description: 'Ideal para começar a vender online. Catálogo ilimitado.',
            monthly_price: 50.00,
            product_limit: 0, // Ilimitado
            image_per_product_limit: 5,
            has_featured_products: 0,
            has_priority_support: 0,
            display_order: 1
        },
        {
            name: 'Plano Trimestral',
            description: 'Mais tempo para seu negócio crescer.',
            monthly_price: 130.00 / 3, // Valor base mensal aproximado para referência
            quarterly_price: 130.00, // Preço real cobrado
            product_limit: 0,
            image_per_product_limit: 10,
            has_featured_products: 0,
            has_priority_support: 0,
            display_order: 2
        },
        {
            name: 'Plano Semestral',
            description: 'Inclui PDV integrado e mais vantagens.',
            monthly_price: 210.00 / 6,
            semiannual_price: 210.00,
            product_limit: 0,
            image_per_product_limit: 15,
            has_featured_products: 1, // Vamos dar um destaque extra
            has_priority_support: 0,
            display_order: 3
        },
        {
            name: 'Plano ANUAL',
            description: 'Tudo incluído + Consultoria mensal. O mais popular!',
            monthly_price: 300.00 / 12,
            annual_price: 300.00,
            product_limit: 0,
            image_per_product_limit: 20,
            has_featured_products: 1,
            has_priority_support: 1,
            display_order: 4
        }
    ];

    const stmt = db.prepare(`
    INSERT INTO plans (
      id, name, slug, description, 
      product_limit, image_per_product_limit,
      monthly_price, quarterly_price, semiannual_price, annual_price,
      quarterly_discount, semiannual_discount, annual_discount,
      has_featured_products, has_priority_support, is_active, display_order
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 0, 0, ?, ?, 1, ?)
  `);

    plans.forEach(plan => {
        const id = uuidv4();
        const slug = plan.name.toLowerCase().replace(/ /g, '-');

        // Garantir que os campos não definidos sejam null ou 0 conforme necessário
        const quarterly = plan.quarterly_price || null;
        const semiannual = plan.semiannual_price || null;
        const annual = plan.annual_price || null;

        stmt.run(
            id, plan.name, slug, plan.description,
            plan.product_limit, plan.image_per_product_limit,
            plan.monthly_price, quarterly, semiannual, annual,
            plan.has_featured_products, plan.has_priority_support, plan.display_order
        );
        console.log(`✅ Criado: ${plan.name} - R$ ${plan.monthly_price.toFixed(2)}/mês base`);
    });

    console.log('\n🎉 Planos atualizados com sucesso!');

} catch (error) {
    console.error('❌ Erro ao atualizar planos:', error.message);
} finally {
    db.close();
}
