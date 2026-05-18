'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Mail, ArrowLeft, CheckCircle } from 'lucide-react'
import { toast } from 'sonner'

export default function RecuperarSenhaPage() {
    const [email, setEmail] = useState('')
    const [loading, setLoading] = useState(false)
    const [sent, setSent] = useState(false)

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()

        if (!email) {
            toast.error('Digite seu email')
            return
        }

        setLoading(true)
        try {
            const res = await fetch('/api/auth/forgot-password', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email })
            })

            const data = await res.json()

            if (res.ok) {
                setSent(true)
                // Em desenvolvimento, mostrar o link no console
                if (data.resetLink) {
                    console.log('Link de recuperação:', data.resetLink)
                }
            } else {
                toast.error(data.error || 'Erro ao enviar email')
            }
        } catch (error) {
            toast.error('Erro ao processar solicitação')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-teal-50 to-white flex items-center justify-center p-4">
            <div className="w-full max-w-md">
                <div className="bg-white rounded-2xl shadow-xl p-8">
                    {!sent ? (
                        <>
                            <div className="text-center mb-8">
                                <div className="w-16 h-16 bg-teal-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                    <Mail className="w-8 h-8 text-teal-600" />
                                </div>
                                <h1 className="text-2xl font-bold text-gray-900 mb-2">
                                    Recuperar Senha
                                </h1>
                                <p className="text-gray-600">
                                    Digite seu email e enviaremos um link para redefinir sua senha.
                                </p>
                            </div>

                            <form onSubmit={handleSubmit} className="space-y-6">
                                <div>
                                    <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                                        Email
                                    </label>
                                    <input
                                        type="email"
                                        id="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        placeholder="seu@email.com"
                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all"
                                        required
                                    />
                                </div>

                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="w-full bg-teal-600 text-white py-3 rounded-lg hover:bg-teal-700 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {loading ? 'Enviando...' : 'Enviar Link de Recuperação'}
                                </button>
                            </form>
                        </>
                    ) : (
                        <div className="text-center">
                            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                <CheckCircle className="w-8 h-8 text-green-600" />
                            </div>
                            <h2 className="text-2xl font-bold text-gray-900 mb-2">
                                Email Enviado!
                            </h2>
                            <p className="text-gray-600 mb-6">
                                Se o email <strong>{email}</strong> estiver cadastrado, você receberá um link para redefinir sua senha.
                            </p>
                            <p className="text-sm text-gray-500 mb-6">
                                Verifique também sua pasta de spam.
                            </p>
                            <button
                                onClick={() => { setSent(false); setEmail('') }}
                                className="text-teal-600 hover:text-teal-700 font-medium"
                            >
                                Tentar outro email
                            </button>
                        </div>
                    )}

                    <div className="mt-8 pt-6 border-t border-gray-200 text-center">
                        <Link
                            href="/login"
                            className="inline-flex items-center gap-2 text-gray-600 hover:text-teal-600 transition-colors"
                        >
                            <ArrowLeft className="w-4 h-4" />
                            Voltar para o login
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    )
}
