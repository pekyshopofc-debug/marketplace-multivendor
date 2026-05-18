'use client'

import { useState, useRef, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Sparkles, Send, Loader2, User, Bot, Package, Truck, CreditCard, HelpCircle } from 'lucide-react'

interface Message {
    role: 'user' | 'assistant'
    content: string
}

const EXAMPLE_QUESTIONS = [
    'Como cadastro um novo produto?',
    'Onde configuro o frete da minha loja?',
    'Como recebo pagamentos via PIX?',
    'Como atualizo o status de um pedido?',
]

export default function SellerAIAssistantPage() {
    const [messages, setMessages] = useState<Message[]>([])
    const [input, setInput] = useState('')
    const [loading, setLoading] = useState(false)
    const messagesEndRef = useRef<HTMLDivElement>(null)

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }

    useEffect(() => {
        scrollToBottom()
    }, [messages])

    const sendMessage = async (text: string) => {
        if (!text.trim()) return

        const userMessage: Message = { role: 'user', content: text }
        setMessages((prev) => [...prev, userMessage])
        setInput('')
        setLoading(true)

        try {
            const response = await fetch('/api/seller-ai-chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    message: text,
                    history: messages,
                }),
            })

            const data = await response.json()

            if (data.success) {
                const aiMessage: Message = { role: 'assistant', content: data.response }
                setMessages((prev) => [...prev, aiMessage])
            } else {
                throw new Error(data.error)
            }
        } catch (error: any) {
            const errorMessage: Message = {
                role: 'assistant',
                content: `Desculpe, ocorreu um erro: ${error.message}. Tente novamente.`,
            }
            setMessages((prev) => [...prev, errorMessage])
        } finally {
            setLoading(false)
        }
    }

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        sendMessage(input)
    }

    return (
        <div className="space-y-6 max-w-5xl mx-auto">
            {/* Header */}
            <div>
                <div className="flex items-center space-x-2">
                    <Sparkles className="w-8 h-8 text-emerald-600" />
                    <h1 className="text-3xl font-bold text-gray-900">Assistente IA</h1>
                </div>
                <p className="text-gray-500 mt-1">
                    Tire suas dúvidas sobre como gerenciar sua loja
                </p>
            </div>

            {/* Quick Actions */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <button
                    onClick={() => sendMessage('Como cadastro um produto?')}
                    className="flex flex-col items-center gap-2 p-4 bg-emerald-50 rounded-xl hover:bg-emerald-100 transition-colors"
                >
                    <Package className="w-6 h-6 text-emerald-600" />
                    <span className="text-sm font-medium text-emerald-700">Produtos</span>
                </button>
                <button
                    onClick={() => sendMessage('Como configuro o frete?')}
                    className="flex flex-col items-center gap-2 p-4 bg-blue-50 rounded-xl hover:bg-blue-100 transition-colors"
                >
                    <Truck className="w-6 h-6 text-blue-600" />
                    <span className="text-sm font-medium text-blue-700">Frete</span>
                </button>
                <button
                    onClick={() => sendMessage('Como recebo pagamentos?')}
                    className="flex flex-col items-center gap-2 p-4 bg-purple-50 rounded-xl hover:bg-purple-100 transition-colors"
                >
                    <CreditCard className="w-6 h-6 text-purple-600" />
                    <span className="text-sm font-medium text-purple-700">Pagamentos</span>
                </button>
                <button
                    onClick={() => sendMessage('Preciso de ajuda geral')}
                    className="flex flex-col items-center gap-2 p-4 bg-orange-50 rounded-xl hover:bg-orange-100 transition-colors"
                >
                    <HelpCircle className="w-6 h-6 text-orange-600" />
                    <span className="text-sm font-medium text-orange-700">Ajuda</span>
                </button>
            </div>

            {/* Chat Container */}
            <Card className="h-[500px] flex flex-col">
                <CardHeader className="border-b bg-gradient-to-r from-emerald-50 to-teal-50">
                    <CardTitle className="text-lg flex items-center gap-2">
                        <Bot className="w-5 h-5 text-emerald-600" />
                        Chat de Suporte
                    </CardTitle>
                    <CardDescription>
                        Pergunte sobre produtos, pedidos, frete, pagamentos e muito mais
                    </CardDescription>
                </CardHeader>

                <CardContent className="flex-1 overflow-y-auto p-6 space-y-4">
                    {messages.length === 0 ? (
                        <div className="h-full flex flex-col items-center justify-center text-center">
                            <Bot className="w-16 h-16 text-emerald-400 mb-4" />
                            <h3 className="text-lg font-semibold text-gray-700 mb-2">
                                Olá! Como posso ajudar sua loja hoje?
                            </h3>
                            <p className="text-sm text-gray-500 mb-4 max-w-md">
                                Estou aqui para ajudar com qualquer dúvida sobre produtos, pedidos,
                                configurações de frete, pagamentos e muito mais.
                            </p>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mt-4">
                                {EXAMPLE_QUESTIONS.map((question, idx) => (
                                    <button
                                        key={idx}
                                        onClick={() => sendMessage(question)}
                                        className="px-4 py-2 text-sm text-left text-emerald-700 bg-emerald-50 rounded-lg hover:bg-emerald-100 transition-colors"
                                    >
                                        {question}
                                    </button>
                                ))}
                            </div>
                        </div>
                    ) : (
                        <>
                            {messages.map((message, idx) => (
                                <div
                                    key={idx}
                                    className={`flex items-start space-x-3 ${message.role === 'user' ? 'justify-end' : ''
                                        }`}
                                >
                                    {message.role === 'assistant' && (
                                        <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center flex-shrink-0">
                                            <Bot className="w-5 h-5 text-emerald-600" />
                                        </div>
                                    )}
                                    <div
                                        className={`max-w-[70%] rounded-lg p-4 ${message.role === 'user'
                                            ? 'bg-emerald-600 text-white'
                                            : 'bg-gray-100 text-gray-900'
                                            }`}
                                    >
                                        <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                                    </div>
                                    {message.role === 'user' && (
                                        <div className="w-8 h-8 rounded-full bg-emerald-600 flex items-center justify-center flex-shrink-0">
                                            <User className="w-5 h-5 text-white" />
                                        </div>
                                    )}
                                </div>
                            ))}
                            {loading && (
                                <div className="flex items-start space-x-3">
                                    <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center">
                                        <Bot className="w-5 h-5 text-emerald-600" />
                                    </div>
                                    <div className="bg-gray-100 rounded-lg p-4">
                                        <Loader2 className="w-5 h-5 text-gray-600 animate-spin" />
                                    </div>
                                </div>
                            )}
                            <div ref={messagesEndRef} />
                        </>
                    )}
                </CardContent>

                {/* Input */}
                <div className="border-t p-4">
                    <form onSubmit={handleSubmit} className="flex space-x-2">
                        <input
                            type="text"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            placeholder="Digite sua pergunta..."
                            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                            disabled={loading}
                        />
                        <button
                            type="submit"
                            disabled={loading || !input.trim()}
                            className="px-6 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center space-x-2"
                        >
                            {loading ? (
                                <Loader2 className="w-5 h-5 animate-spin" />
                            ) : (
                                <Send className="w-5 h-5" />
                            )}
                            <span>Enviar</span>
                        </button>
                    </form>
                </div>
            </Card>
        </div>
    )
}
