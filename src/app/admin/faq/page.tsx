'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import {
    HelpCircle,
    Plus,
    Search,
    ChevronDown,
    ChevronUp,
    Edit,
    Trash2,
    MessageSquare
} from 'lucide-react'

interface FAQItem {
    id: string
    question: string
    answer: string
    category: string
    isOpen?: boolean
}

const mockFAQs: FAQItem[] = [
    {
        id: '1',
        question: 'Como aprovar uma nova loja?',
        answer: 'Para aprovar uma nova loja, acesse o menu "Lojistas", encontre a loja com status "Pendente" e clique no botão "Aprovar". Você pode revisar os dados da loja antes de aprovar.',
        category: 'Lojas'
    },
    {
        id: '2',
        question: 'Como alterar os planos disponíveis?',
        answer: 'Acesse o menu "Planos" no painel administrativo. Lá você pode criar novos planos, editar os existentes, alterar preços e definir os limites de cada plano.',
        category: 'Planos'
    },
    {
        id: '3',
        question: 'Como criar um voucher de desconto?',
        answer: 'No menu "Vouchers", clique em "Novo Voucher". Defina o código, valor ou percentual de desconto, período de validade e limite de uso. O voucher ficará disponível imediatamente após a criação.',
        category: 'Vouchers'
    },
    {
        id: '4',
        question: 'Como acessar os relatórios de vendas?',
        answer: 'Os relatórios estão disponíveis no menu "Relatórios". Você pode filtrar por período, loja específica ou categoria de produto. É possível exportar os dados em formato CSV ou PDF.',
        category: 'Relatórios'
    },
    {
        id: '5',
        question: 'Como configurar as taxas de comissão?',
        answer: 'As taxas de comissão podem ser configuradas em "Marketplace" > "Configurações". Você pode definir uma taxa padrão ou taxas específicas por categoria de produto.',
        category: 'Configurações'
    },
    {
        id: '6',
        question: 'Como suspender uma loja?',
        answer: 'Na lista de lojistas, clique nos três pontos ao lado da loja desejada e selecione "Suspender". Você precisará informar o motivo da suspensão. O lojista receberá um e-mail com a notificação.',
        category: 'Lojas'
    },
]

const categories = ['Todos', 'Lojas', 'Planos', 'Vouchers', 'Relatórios', 'Configurações']

export default function FAQPage() {
    const [faqs, setFaqs] = useState<FAQItem[]>(mockFAQs.map(f => ({ ...f, isOpen: false })))
    const [searchQuery, setSearchQuery] = useState('')
    const [selectedCategory, setSelectedCategory] = useState('Todos')

    const toggleFAQ = (id: string) => {
        setFaqs(faqs.map(f =>
            f.id === id ? { ...f, isOpen: !f.isOpen } : f
        ))
    }

    const filteredFAQs = faqs.filter(f => {
        const matchesSearch = f.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
            f.answer.toLowerCase().includes(searchQuery.toLowerCase())
        const matchesCategory = selectedCategory === 'Todos' || f.category === selectedCategory
        return matchesSearch && matchesCategory
    })

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Mosow SaaS FAQ</h1>
                    <p className="text-gray-500 mt-1">Perguntas frequentes sobre a plataforma</p>
                </div>
                <Button>
                    <Plus className="w-4 h-4 mr-2" />
                    Nova Pergunta
                </Button>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card>
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-500">Total de Perguntas</p>
                                <p className="text-2xl font-bold">{faqs.length}</p>
                            </div>
                            <div className="p-3 bg-blue-50 rounded-lg">
                                <HelpCircle className="w-6 h-6 text-blue-600" />
                            </div>
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-500">Categorias</p>
                                <p className="text-2xl font-bold">{categories.length - 1}</p>
                            </div>
                            <div className="p-3 bg-purple-50 rounded-lg">
                                <MessageSquare className="w-6 h-6 text-purple-600" />
                            </div>
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-500">Última Atualização</p>
                                <p className="text-2xl font-bold">Hoje</p>
                            </div>
                            <div className="p-3 bg-green-50 rounded-lg">
                                <Edit className="w-6 h-6 text-green-600" />
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Filters */}
            <Card>
                <CardContent className="p-4">
                    <div className="flex flex-col md:flex-row gap-4">
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <Input
                                placeholder="Buscar perguntas..."
                                className="pl-10"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>
                        <div className="flex gap-2 flex-wrap">
                            {categories.map((cat) => (
                                <button
                                    key={cat}
                                    onClick={() => setSelectedCategory(cat)}
                                    className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${selectedCategory === cat
                                            ? 'bg-primary text-white'
                                            : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                        }`}
                                >
                                    {cat}
                                </button>
                            ))}
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* FAQ List */}
            <div className="space-y-3">
                {filteredFAQs.length === 0 ? (
                    <Card>
                        <CardContent className="p-12 text-center">
                            <HelpCircle className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                            <p className="text-gray-500">Nenhuma pergunta encontrada</p>
                        </CardContent>
                    </Card>
                ) : (
                    filteredFAQs.map((faq) => (
                        <Card key={faq.id} className="overflow-hidden">
                            <button
                                onClick={() => toggleFAQ(faq.id)}
                                className="w-full p-4 flex items-center justify-between text-left hover:bg-gray-50 transition-colors"
                            >
                                <div className="flex items-center gap-3">
                                    <HelpCircle className="w-5 h-5 text-primary flex-shrink-0" />
                                    <div>
                                        <p className="font-medium text-gray-900">{faq.question}</p>
                                        <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full mt-1 inline-block">
                                            {faq.category}
                                        </span>
                                    </div>
                                </div>
                                {faq.isOpen ? (
                                    <ChevronUp className="w-5 h-5 text-gray-400" />
                                ) : (
                                    <ChevronDown className="w-5 h-5 text-gray-400" />
                                )}
                            </button>
                            {faq.isOpen && (
                                <div className="px-4 pb-4 pt-0">
                                    <div className="pl-8 border-l-2 border-primary/20 ml-2">
                                        <p className="text-gray-600 leading-relaxed">{faq.answer}</p>
                                        <div className="flex gap-2 mt-3">
                                            <Button variant="outline" size="sm">
                                                <Edit className="w-3 h-3 mr-1" />
                                                Editar
                                            </Button>
                                            <Button variant="outline" size="sm" className="text-red-600 hover:text-red-700">
                                                <Trash2 className="w-3 h-3 mr-1" />
                                                Excluir
                                            </Button>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </Card>
                    ))
                )}
            </div>
        </div>
    )
}
