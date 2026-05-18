/**
 * Script de Diagnóstico de Autenticação
 * Verifica se todas as configurações estão corretas para login persistente
 */

import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
import { SignJWT, jwtVerify } from 'jose';

dotenv.config({ path: '.env' });

async function runDiagnostics() {
    console.log('\n========================================');
    console.log('🔐 DIAGNÓSTICO DE AUTENTICAÇÃO');
    console.log('========================================\n');

    // 1. Verificar variáveis de ambiente
    console.log('1️⃣  Verificando variáveis de ambiente...\n');

    const envVars: Record<string, string | undefined> = {
        'JWT_SECRET': process.env.JWT_SECRET,
        'NEXT_PUBLIC_SUPABASE_URL': process.env.NEXT_PUBLIC_SUPABASE_URL,
        'SUPABASE_SERVICE_ROLE_KEY': process.env.SUPABASE_SERVICE_ROLE_KEY ? '✅ Configurada (oculta)' : '❌ NÃO CONFIGURADA',
        'NODE_ENV': process.env.NODE_ENV || 'development',
    };

    let hasErrors = false;

    Object.entries(envVars).forEach(([key, value]) => {
        if (key === 'JWT_SECRET') {
            if (value) {
                console.log(`   ✅ ${key}: ${value.substring(0, 10)}...${value.substring(value.length - 5)}`);
            } else {
                console.log(`   ❌ ${key}: NÃO CONFIGURADA - ISSO VAI QUEBRAR O LOGIN!`);
                hasErrors = true;
            }
        } else if (key === 'SUPABASE_SERVICE_ROLE_KEY') {
            console.log(`   ${value}`);
            if (value?.includes('❌')) hasErrors = true;
        } else {
            console.log(`   ${value ? '✅' : '❌'} ${key}: ${value || 'NÃO CONFIGURADA'}`);
            if (!value && key !== 'NODE_ENV') hasErrors = true;
        }
    });

    // 2. Testar conexão com Supabase
    console.log('\n2️⃣  Testando conexão com Supabase...\n');

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (supabaseUrl && supabaseKey) {
        const supabase = createClient(supabaseUrl, supabaseKey);

        try {
            const { data, error } = await supabase.from('users').select('id').limit(1);
            if (error) {
                console.log(`   ❌ Erro ao conectar: ${error.message}`);
                hasErrors = true;
            } else {
                console.log(`   ✅ Conexão OK! Usuários na tabela: pelo menos ${data?.length || 0}`);
            }
        } catch (e: any) {
            console.log(`   ❌ Erro de conexão: ${e.message}`);
            hasErrors = true;
        }
    } else {
        console.log('   ⚠️  Pulando teste - variáveis não configuradas');
    }

    // 3. Testar criação e verificação de JWT
    console.log('\n3️⃣  Testando JWT (criação e verificação)...\n');

    const jwtSecret = process.env.JWT_SECRET || 'super-secret-key-change-in-production';
    const secret = new TextEncoder().encode(jwtSecret);

    const testUser = {
        id: 'test-user-123',
        email: 'test@example.com',
        role: 'customer' as const,
        full_name: 'Test User'
    };

    try {
        // Criar token
        const token = await new SignJWT({ user: testUser })
            .setProtectedHeader({ alg: 'HS256' })
            .setIssuedAt()
            .setExpirationTime('7d')
            .sign(secret);

        console.log(`   ✅ Token criado: ${token.substring(0, 50)}...`);

        // Verificar token
        const { payload } = await jwtVerify(token, secret);
        const verifiedUser = (payload as any).user;

        if (verifiedUser.email === testUser.email) {
            console.log(`   ✅ Token verificado com sucesso! Email: ${verifiedUser.email}`);
        } else {
            console.log(`   ❌ Token verificado mas dados não batem`);
            hasErrors = true;
        }
    } catch (e: any) {
        console.log(`   ❌ Erro no JWT: ${e.message}`);
        hasErrors = true;
    }

    // 4. Listar usuários para debug
    console.log('\n4️⃣  Listando usuários existentes...\n');

    if (supabaseUrl && supabaseKey) {
        const supabase = createClient(supabaseUrl, supabaseKey);

        const { data: users, error } = await supabase
            .from('users')
            .select('id, email, role, full_name, created_at')
            .order('created_at', { ascending: false })
            .limit(5);

        if (error) {
            console.log(`   ❌ Erro: ${error.message}`);
        } else if (!users || users.length === 0) {
            console.log('   ⚠️  Nenhum usuário encontrado no banco');
        } else {
            console.log('   Últimos 5 usuários cadastrados:');
            users.forEach(u => {
                console.log(`   - ${u.email} (${u.role}) - ${u.full_name || 'Sem nome'}`);
            });
        }
    }

    // 5. Resumo
    console.log('\n========================================');
    if (hasErrors) {
        console.log('❌ DIAGNÓSTICO: PROBLEMAS ENCONTRADOS!');
        console.log('========================================');
        console.log('\n⚠️  AÇÕES NECESSÁRIAS:');
        console.log('1. Configure JWT_SECRET na Vercel com o mesmo valor do .env local');
        console.log('2. Configure SUPABASE_SERVICE_ROLE_KEY na Vercel');
        console.log('3. Faça um redeploy após configurar as variáveis');
    } else {
        console.log('✅ DIAGNÓSTICO: TUDO OK LOCALMENTE!');
        console.log('========================================');
        console.log('\n⚠️  Se o login não persiste em PRODUÇÃO:');
        console.log('1. Verifique se JWT_SECRET está igual na Vercel');
        console.log('2. Verifique se SUPABASE_SERVICE_ROLE_KEY está na Vercel');
        console.log('3. Tente limpar cookies e fazer login novamente');
    }
    console.log('\n');
}

runDiagnostics();
