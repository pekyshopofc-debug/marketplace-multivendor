const { createClient } = require('@supabase/supabase-js');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');
require('dotenv').config();

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
    console.error('❌ Falta URL ou KEY do Supabase no .env');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function seed() {
    const email = 'lojista@teste.com';
    const password = '123546'; // Senha do prompt
    const fullName = 'Lojista Teste';
    const storeName = 'Minha Loja 01';

    console.log(`🔍 Verificando usuário ${email}...`);

    // 1. Check if user exists
    const { data: existingUser, error: checkError } = await supabase
        .from('users')
        .select('id')
        .eq('email', email)
        .single();

    let userId;

    if (existingUser) {
        console.log('✅ Usuário já existe. Resetando senha para garantir acesso...');
        userId = existingUser.id;
        const hashedPassword = bcrypt.hashSync(password, 10);

        await supabase.from('users').update({ password: hashedPassword }).eq('id', userId);
    } else {
        console.log('✨ Criando usuário...');
        userId = uuidv4();
        const hashedPassword = bcrypt.hashSync(password, 10);

        const { error: insertError } = await supabase
            .from('users')
            .insert({
                id: userId,
                email,
                password: hashedPassword,
                role: 'seller',
                full_name: fullName,
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString()
            });

        if (insertError) {
            console.error('❌ Erro ao criar usuário:', insertError);
            process.exit(1);
        }
        console.log('✅ Usuário criado com sucesso.');
    }

    // 2. Check if store exists
    const { data: existingStore } = await supabase
        .from('stores')
        .select('id')
        .eq('owner_id', userId)
        .single();

    if (existingStore) {
        console.log('✅ Loja já existe.');
    } else {
        console.log('✨ Criando loja...');
        const storeId = uuidv4();
        const slug = 'minha-loja-' + Date.now();

        const { error: storeError } = await supabase.from('stores').insert({
            id: storeId,
            owner_id: userId,
            name: storeName,
            slug,
            status: 'active', // Importante para o teste passar
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
        });

        if (storeError) {
            console.error('❌ Erro ao criar loja:', storeError);
            process.exit(1);
        }
        console.log('✅ Loja criada com sucesso.');
    }
}

seed().catch(console.error);
