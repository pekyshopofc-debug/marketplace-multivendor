import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
dotenv.config();

const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
);

async function testMelhorEnvio(token?: string, sandbox: boolean = true) {
    const baseUrl = sandbox
        ? 'https://sandbox.melhorenvio.com.br'
        : 'https://www.melhorenvio.com.br';

    const apiToken = token || process.env.MELHOR_ENVIO_TOKEN;

    if (!apiToken) {
        console.log('❌ Erro: Nenhum token do Melhor Envio fornecido ou encontrado no .env');
        return;
    }

    console.log(`\n🚀 Testando Melhor Envio (${sandbox ? 'SANDBOX' : 'PRODUÇÃO'})...`);
    console.log(`📍 Endpoint: ${baseUrl}/api/v2/me`);

    try {
        // 1. Testar Autenticação
        const resMe = await fetch(`${baseUrl}/api/v2/me`, {
            headers: {
                'Accept': 'application/json',
                'Authorization': `Bearer ${apiToken}`,
                'User-Agent': 'Marketplace App (contato@marketplace.com)'
            }
        });

        if (!resMe.ok) {
            const error = await resMe.json().catch(() => ({ message: 'Erro desconhecido' }));
            console.log(`   ❌ Falha na autenticação: ${resMe.status} ${resMe.statusText}`);
            console.log(`   📝 Resposta:`, JSON.stringify(error, null, 2));
            return;
        }

        const dataMe = await resMe.json();
        console.log(`   ✅ Autenticado como: ${dataMe.firstname || dataMe.name} (${dataMe.email})`);
        console.log(`   📦 Tipo de conta: ${dataMe.type}`);

        // 2. Testar Cálculo de Frete (Simulação Simples)
        console.log(`\n📏 Testando Cálculo de Frete...`);
        const payload = {
            "from": {
                "postal_code": "01001000" // Praça da Sé, SP
            },
            "to": {
                "postal_code": "74085325" // Goiânia
            },
            "products": [
                {
                    "id": "item-1",
                    "width": 11,
                    "height": 11,
                    "length": 11,
                    "weight": 0.5,
                    "insurance_value": 50,
                    "quantity": 1
                }
            ]
        };

        const resCalc = await fetch(`${baseUrl}/api/v2/me/shipment/calculate`, {
            method: 'POST',
            headers: {
                'Accept': 'application/json',
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${apiToken}`,
                'User-Agent': 'Marketplace App'
            },
            body: JSON.stringify(payload)
        });

        if (!resCalc.ok) {
            const error = await resCalc.json().catch(() => ({ message: 'Erro desconhecido' }));
            console.log(`   ❌ Erro ao calcular frete: ${resCalc.status}`);
            console.log(`   📝 Resposta:`, JSON.stringify(error, null, 2));
            return;
        }

        const options = await resCalc.json();
        console.log(`   ✅ Recebidas ${options.length} opções de frete:`);

        options.slice(0, 3).forEach((opt: any) => {
            if (opt.error) {
                console.log(`   ⚠️ ${opt.name}: ${opt.error}`);
            } else {
                console.log(`   - ${opt.name}: R$ ${opt.price} (${opt.delivery_range.min}-${opt.delivery_range.max} dias)`);
            }
        });

    } catch (error: any) {
        console.log(`   ❌ Erro de conexão: ${error.message}`);
    }
}

async function run() {
    console.log('🔍 DIAGNÓSTICO MELHOR ENVIO\n');
    console.log('='.repeat(50));

    // Verificar se há uma loja configurada
    const { data: settings } = await supabase
        .from('shipping_settings')
        .select('*, stores(name)')
        .not('melhor_envio_token', 'is', null)
        .limit(1)
        .single();

    if (settings) {
        console.log(`\n🏪 Usando configurações da loja: ${(settings as any).stores.name}`);
        await testMelhorEnvio(settings.melhor_envio_token, !!settings.melhor_envio_sandbox);
    } else {
        console.log('\n⚠️ Nenhuma loja com token configurado encontrada no banco.');

        // Tentar pegar do argumento da linha de comando
        const tokenArg = process.argv[2];
        if (tokenArg) {
            console.log('⌨️ Usando token fornecido via argumento.');
            await testMelhorEnvio(tokenArg, true);
        } else {
            console.log('💡 Dica: Você pode rodar "npx tsx scripts/test-melhor-envio.ts SEU_TOKEN"');
        }
    }

    console.log('\n' + '='.repeat(50));
    console.log('FIM DO DIAGNÓSTICO\n');
}

run().catch(console.error);
