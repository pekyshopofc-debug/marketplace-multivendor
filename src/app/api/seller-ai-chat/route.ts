import { NextRequest, NextResponse } from 'next/server'
import { GoogleGenerativeAI } from '@google/generative-ai'
import { getSession } from '@/lib/auth'

const apiKey = process.env.GOOGLE_GEMINI_API_KEY
const genAI = new GoogleGenerativeAI(apiKey || '')

// System Prompt específico para vendedores
const SELLER_SYSTEM_INSTRUCTION = `Você é um assistente IA especializado em ajudar vendedores do Marketplace Multivendor.

## Conhecimento do Sistema para Vendedores

### Funcionalidades Principais do Painel do Vendedor

**Dashboard** (/seller/dashboard):
- Visão geral: Vendas do mês, pedidos pendentes, produtos ativos
- Gráficos de performance de vendas
- Atalhos rápidos para ações comuns

**Gerenciar Produtos** (/seller/products):
- Listar todos os produtos da loja
- Cadastrar novo produto: título, descrição, preço, estoque, imagens
- Editar produto existente
- Alterar status: Rascunho, Publicado, Arquivado
- Peso e dimensões para cálculo de frete

**Pedidos** (/seller/orders):
- Visualizar pedidos recebidos
- Status: Pendente, Pago, Enviado, Entregue, Cancelado
- Detalhes do cliente e endereço de entrega
- Atualizar status de envio

**Configurações de Frete** (/seller/shipping-settings):
- Entrega local: definir raio em KM e preço por KM
- Frete grátis: definir valor mínimo para frete grátis
- Integração com Melhor Envio para entregas nacionais

**Live Shop** (/seller/live-shop):
- Ativar/desativar vendas ao vivo
- Configurações de transmissão
- Produtos em destaque durante a live

**PDV (Ponto de Venda)** (/seller/pos):
- Venda presencial
- Buscar produtos pelo nome ou código
- Registrar cliente
- Finalizar venda com diferentes métodos de pagamento

**Configurações de Pagamento** (/seller/settings/payments):
- Configurar chave API do Asaas para receber pagamentos
- Métodos: PIX, Cartão de Crédito, Boleto

**Funcionários** (/seller/employees):
- Adicionar membros da equipe
- Definir permissões

### Dicas Importantes
- Para publicar um produto, ele precisa ter título, preço e pelo menos uma imagem
- O estoque é decrementado automaticamente quando um pedido é confirmado
- Configure o frete antes de começar a vender para evitar problemas

## Instruções
- Responda sempre em português brasileiro
- Seja conciso e direto
- Foque em ajudar o vendedor a usar a plataforma
- Dê instruções passo a passo quando necessário
`

export async function POST(request: NextRequest) {
    try {
        if (!apiKey) {
            return NextResponse.json(
                { error: 'API key do Google Gemini não configurada. Contate o administrador.' },
                { status: 500 }
            )
        }

        // Verificar autenticação - aceita seller ou admin
        const user = await getSession()
        if (!user || !['seller', 'admin'].includes(user.role)) {
            return NextResponse.json(
                { error: 'Acesso não autorizado' },
                { status: 401 }
            )
        }

        const { message, history = [] } = await request.json()

        if (!message) {
            return NextResponse.json(
                { error: 'Mensagem não fornecida' },
                { status: 400 }
            )
        }

        const model = genAI.getGenerativeModel({
            model: 'gemini-2.0-flash',
            systemInstruction: SELLER_SYSTEM_INSTRUCTION,
        })

        const chatHistory = history.map((msg: any) => ({
            role: msg.role === 'assistant' ? 'model' : msg.role,
            parts: [{ text: msg.content }],
        }))

        const chat = model.startChat({
            history: chatHistory,
        })

        const result = await chat.sendMessage(message)
        const response = result.response
        const text = response.text()

        return NextResponse.json({
            response: text,
            success: true,
        })
    } catch (error: any) {
        console.error('Erro no chat AI (Seller):', error.message)
        return NextResponse.json(
            { error: 'Erro ao processar mensagem', details: error.message },
            { status: 500 }
        )
    }
}
