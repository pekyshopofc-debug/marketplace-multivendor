import { NextRequest, NextResponse } from 'next/server'
import { GoogleGenerativeAI } from '@google/generative-ai'
import { getSession } from '@/lib/auth'

// Verificar se a chave API existe
const apiKey = process.env.GOOGLE_GEMINI_API_KEY
if (!apiKey) {
    console.error('GOOGLE_GEMINI_API_KEY não configurada!')
}

// Inicializar Gemini API
const genAI = new GoogleGenerativeAI(apiKey || '')

// System Prompt com conhecimento do sistema
const SYSTEM_INSTRUCTION = `Você é um assistente IA especializado em ajudar administradores do Marketplace Multivendor SaaS.

## Conhecimento do Sistema

### Estrutura do Banco de Dados
O sistema usa SQLite com as seguintes tabelas principais:

1. **users**: Usuários (admin, seller, customer)
2. **stores**: Lojas dos vendedores
3. **plans**: Planos de assinatura (Básico, Profissional, Premium, Enterprise)
4. **subscriptions**: Assinaturas ativas das lojas
5. **products**: Produtos cadastrados
6. **categories**: Categorias de produtos
7. **vouchers**: Cupons de trial gratuito

### Funcionalidades Principais

**Gerenciar Planos** (/admin/plans):
- Lista todos os planos de assinatura
- Cada plano possui: nome, preço mensal, limites de produtos, features
- Para editar: clicar no card do plano
- Para criar novo: botão "Novo Plano"

**Gerenciar Lojistas** (/admin/stores):
- Lista todas as lojas cadastradas
- Filtros por status: Ativa, Pendente, Suspensa
- Para aprovar loja pendente: clicar na loja → botão "Aprovar"
- Status possíveis: active, pending_approval, suspended, rejected, archived

**Vouchers** (/admin/vouchers):
- Criar cupons de trial gratuito
- Definir dias de trial (padrão: 7 dias)
- Limitar número de usos

**Dashboard** (/admin/dashboard):
- Métricas: Total de Lojistas, Lojas Ativas, MRR, Receita Total
- Gráficos de pedidos e vendas

### Navegação
- Sidebar esquerda com menu completo
- Itens principais: Dashboard, Lojistas, Planos, Vouchers, Relatórios

## Instruções
- Responda sempre em português brasileiro
- Seja conciso e direto
- Use exemplos práticos quando aplicável
- Se não souber algo específico, seja honesto
`

export async function POST(request: NextRequest) {
    try {
        // Verificar se a API key está configurada
        if (!apiKey) {
            console.error('API key do Google Gemini não configurada')
            return NextResponse.json(
                { error: 'API key do Google Gemini não configurada. Adicione GOOGLE_GEMINI_API_KEY ao arquivo .env e reinicie o servidor.' },
                { status: 500 }
            )
        }

        // Verificar autenticação
        const user = await getSession()
        if (!user || user.role !== 'admin') {
            return NextResponse.json(
                { error: 'Acesso não autorizado' },
                { status: 401 }
            )
        }

        // Pegar mensagem do body
        const { message, history = [] } = await request.json()

        if (!message) {
            return NextResponse.json(
                { error: 'Mensagem não fornecida' },
                { status: 400 }
            )
        }

        console.log('Processando mensagem:', message.substring(0, 50))

        // Inicializar modelo
        const model = genAI.getGenerativeModel({
            model: 'gemini-2.0-flash',
            systemInstruction: SYSTEM_INSTRUCTION,
        })

        // Construir histórico de chat
        const chatHistory = history.map((msg: any) => ({
            role: msg.role === 'assistant' ? 'model' : msg.role,
            parts: [{ text: msg.content }],
        }))

        // Iniciar chat
        const chat = model.startChat({
            history: chatHistory,
        })

        console.log('Enviando para Gemini...')

        // Enviar mensagem
        const result = await chat.sendMessage(message)
        const response = result.response
        const text = response.text()

        console.log('Resposta recebida:', text.substring(0, 50))

        return NextResponse.json({
            response: text,
            success: true,
        })
    } catch (error: any) {
        console.error('Erro no chat AI:', error)
        console.error('Detalhes:', error.message)
        console.error('Stack:', error.stack)
        return NextResponse.json(
            { error: 'Erro ao processar mensagem', details: error.message },
            { status: 500 }
        )
    }
}
