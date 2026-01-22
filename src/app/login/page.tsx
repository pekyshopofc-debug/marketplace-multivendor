'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { toast } from 'sonner'
import { Store, Loader2, Eye, EyeOff, ArrowRight, Sparkles, ShoppingBag, Users, ChevronLeft } from 'lucide-react'
import { validateDocument, formatDocument, formatPhone, onlyNumbers } from '@/lib/validators'
import Image from 'next/image'

type ViewMode = 'login' | 'signup-choice' | 'signup-seller' | 'signup-customer'
type DocumentType = 'cpf' | 'cnpj'

export default function LoginPage() {
  const [viewMode, setViewMode] = useState<ViewMode>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [fullName, setFullName] = useState('')
  const [storeName, setStoreName] = useState('')
  const [whatsapp, setWhatsapp] = useState('')
  const [documentType, setDocumentType] = useState<DocumentType>('cpf')
  const [document, setDocument] = useState('')
  const [documentError, setDocumentError] = useState('')
  const router = useRouter()

  const handleDocumentChange = (value: string, type: DocumentType = documentType) => {
    const formatted = formatDocument(value, type)
    setDocument(formatted)
    setDocumentError('')
  }

  const handleWhatsappChange = (value: string) => {
    setWhatsapp(formatPhone(value))
  }

  const validateForm = (): boolean => {
    const cleanDoc = onlyNumbers(document)

    if (viewMode === 'signup-seller') {
      const expectedLength = documentType === 'cpf' ? 11 : 14
      if (cleanDoc.length !== expectedLength) {
        setDocumentError(`${documentType.toUpperCase()} deve ter ${expectedLength} dígitos`)
        return false
      }
      if (!validateDocument(cleanDoc, documentType)) {
        setDocumentError(`${documentType.toUpperCase()} inválido`)
        return false
      }
    } else if (viewMode === 'signup-customer') {
      if (cleanDoc.length !== 11) {
        setDocumentError('CPF deve ter 11 dígitos')
        return false
      }
      if (!validateDocument(cleanDoc, 'cpf')) {
        setDocumentError('CPF inválido')
        return false
      }
    }
    return true
  }

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Erro ao fazer login')
      }

      toast.success('Login realizado com sucesso!')

      if (data.user.role === 'admin') {
        window.location.href = '/admin/dashboard'
      } else if (data.user.role === 'seller') {
        window.location.href = '/seller/dashboard'
      } else {
        window.location.href = '/'
      }
    } catch (error: any) {
      toast.error(error.message || 'Erro ao fazer login')
      setLoading(false)
    }
  }

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!validateForm()) return
    setLoading(true)

    try {
      const role = viewMode === 'signup-seller' ? 'seller' : 'customer'
      const payload: any = { email, password, fullName, role }

      if (role === 'seller') {
        payload.storeName = storeName
        payload.whatsapp = onlyNumbers(whatsapp)
        payload.documentType = documentType
        payload.document = onlyNumbers(document)
      } else {
        payload.whatsapp = onlyNumbers(whatsapp)
        payload.documentType = 'cpf'
        payload.document = onlyNumbers(document)
      }

      const response = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Erro ao criar conta')
      }

      toast.success('Conta criada com sucesso!')

      if (data.user.role === 'seller') {
        window.location.href = '/seller/dashboard'
      } else {
        window.location.href = '/'
      }
    } catch (error: any) {
      toast.error(error.message || 'Erro ao criar conta')
      setLoading(false)
    }
  }

  const resetForm = () => {
    setEmail('')
    setPassword('')
    setFullName('')
    setStoreName('')
    setWhatsapp('')
    setDocument('')
    setDocumentError('')
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#FDFDFD] p-4 relative">
      {/* Background Decor */}
      <div className="absolute top-0 left-0 w-full h-[50vh] bg-[#E0F2F1]/30 -z-10 rounded-b-[3rem]" />

      <div className="w-full max-w-md bg-white rounded-[2rem] shadow-[0_20px_50px_rgb(0,0,0,0.08)] p-8 border border-gray-100 relative overflow-hidden">

        {/* Back Button */}
        <Link href="/" className="absolute top-6 left-6 text-gray-400 hover:text-[#2E7D32] transition-colors">
          <ChevronLeft className="w-6 h-6" />
        </Link>

        {/* Logo */}
        <div className="flex flex-col items-center mb-8 pt-4">
          <div className="w-16 h-16 relative mb-4">
            <Image
              src="/logo-pekyshop.png"
              alt="PekyShop"
              fill
              className="object-contain"
            />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Bem-vindo(a)</h1>
          <p className="text-gray-500 text-sm">Acesse sua conta para continuar</p>
        </div>

        {viewMode === 'login' && (
          <form onSubmit={handleSignIn} className="space-y-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-500 uppercase ml-1">Email</label>
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="bg-gray-50 border-gray-100 h-12 rounded-xl focus-visible:ring-[#2E7D32]"
                placeholder="seu@email.com"
                required
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-500 uppercase ml-1">Senha</label>
              <div className="relative">
                <Input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="bg-gray-50 border-gray-100 h-12 rounded-xl focus-visible:ring-[#2E7D32]"
                  placeholder="••••••••"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="flex justify-end">
              <Link href="/recuperar-senha" className="text-xs font-bold text-[#2E7D32] hover:underline">
                Esqueceu a senha?
              </Link>
            </div>

            <Button
              type="submit"
              disabled={loading}
              className="w-full h-12 rounded-xl bg-[#2E7D32] hover:bg-[#256627] text-white font-bold text-base shadow-lg shadow-green-900/20 active:scale-[0.98] transition-all"
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Entrar'}
            </Button>

            <div className="mt-6 text-center">
              <p className="text-gray-500 text-sm mb-3">Não tem uma conta?</p>
              <button
                type="button"
                onClick={() => setViewMode('signup-choice')}
                className="w-full h-12 rounded-xl border-2 border-[#2E7D32] text-[#2E7D32] font-bold hover:bg-[#E0F2F1] transition-colors flex items-center justify-center gap-2"
              >
                Criar conta grátis
              </button>
            </div>
          </form>
        )}

        {viewMode === 'signup-choice' && (
          <div className="space-y-4 animate-in fade-in slide-in-from-right-8 duration-300">
            <p className="text-center text-gray-500 mb-6">Como você deseja se cadastrar?</p>

            <button
              onClick={() => { resetForm(); setViewMode('signup-customer') }}
              className="w-full p-4 bg-white border border-gray-100 rounded-2xl shadow-sm hover:shadow-md hover:border-[#2E7D32]/30 transition-all group flex items-center gap-4 text-left"
            >
              <div className="w-12 h-12 rounded-full bg-[#E0F2F1] text-[#2E7D32] flex items-center justify-center shrink-0">
                <Users className="w-6 h-6" />
              </div>
              <div className="flex-1">
                <h3 className="font-bold text-gray-900">Sou Cliente</h3>
                <p className="text-xs text-gray-500">Quero comprar produtos</p>
              </div>
              <ArrowRight className="w-5 h-5 text-gray-300 group-hover:text-[#2E7D32] group-hover:translate-x-1 transition-all" />
            </button>

            <button
              onClick={() => { resetForm(); setViewMode('signup-seller') }}
              className="w-full p-4 bg-white border border-gray-100 rounded-2xl shadow-sm hover:shadow-md hover:border-[#2E7D32]/30 transition-all group flex items-center gap-4 text-left"
            >
              <div className="w-12 h-12 rounded-full bg-[#E0F2F1] text-[#2E7D32] flex items-center justify-center shrink-0">
                <ShoppingBag className="w-6 h-6" />
              </div>
              <div className="flex-1">
                <h3 className="font-bold text-gray-900">Sou Lojista</h3>
                <p className="text-xs text-gray-500">Quero vender no marketplace</p>
              </div>
              <ArrowRight className="w-5 h-5 text-gray-300 group-hover:text-[#2E7D32] group-hover:translate-x-1 transition-all" />
            </button>

            <button
              onClick={() => setViewMode('login')}
              className="w-full text-center text-gray-400 hover:text-gray-600 text-sm mt-4 font-medium"
            >
              Voltar ao login
            </button>
          </div>
        )}

        {/* Simplified Registration Forms Reuse similar styling */}
        {(viewMode === 'signup-customer' || viewMode === 'signup-seller') && (
          <form onSubmit={handleSignUp} className="space-y-4 animate-in fade-in slide-in-from-right-8 duration-300">
            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-500 uppercase ml-1">Nome Completo</label>
              <Input
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="bg-gray-50 border-gray-100 h-10 rounded-xl"
                required
              />
            </div>

            {viewMode === 'signup-seller' && (
              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-500 uppercase ml-1">Nome da Loja</label>
                <Input
                  value={storeName}
                  onChange={(e) => setStoreName(e.target.value)}
                  className="bg-gray-50 border-gray-100 h-10 rounded-xl"
                  required
                />
              </div>
            )}

            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-500 uppercase ml-1">Email</label>
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="bg-gray-50 border-gray-100 h-10 rounded-xl"
                required
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-500 uppercase ml-1">Senha</label>
              <Input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="bg-gray-50 border-gray-100 h-10 rounded-xl"
                required
                minLength={6}
              />
            </div>

            {viewMode === 'signup-seller' && (
              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-500 uppercase ml-1">Documento (CPF/CNPJ)</label>
                <div className="flex gap-2 mb-2">
                  <button
                    type="button"
                    onClick={() => { setDocumentType('cpf'); setDocument('') }}
                    className={`flex-1 py-1.5 text-xs font-bold rounded-lg border transition-all ${documentType === 'cpf' ? 'bg-[#E0F2F1] text-[#2E7D32] border-[#2E7D32]' : 'bg-gray-50 text-gray-400 border-transparent'}`}
                  >CPF</button>
                  <button
                    type="button"
                    onClick={() => { setDocumentType('cnpj'); setDocument('') }}
                    className={`flex-1 py-1.5 text-xs font-bold rounded-lg border transition-all ${documentType === 'cnpj' ? 'bg-[#E0F2F1] text-[#2E7D32] border-[#2E7D32]' : 'bg-gray-50 text-gray-400 border-transparent'}`}
                  >CNPJ</button>
                </div>
                <Input
                  value={document}
                  onChange={(e) => handleDocumentChange(e.target.value)}
                  className={`bg-gray-50 border-gray-100 h-10 rounded-xl ${documentError ? 'border-red-500' : ''}`}
                  placeholder={documentType === 'cpf' ? '000.000.000-00' : '00.000.000/0000-00'}
                  required
                />
                {documentError && <p className="text-red-500 text-xs mt-1">{documentError}</p>}
              </div>
            )}

            {viewMode === 'signup-customer' && (
              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-500 uppercase ml-1">CPF</label>
                <Input
                  value={document}
                  onChange={(e) => handleDocumentChange(e.target.value, 'cpf')}
                  className={`bg-gray-50 border-gray-100 h-10 rounded-xl ${documentError ? 'border-red-500' : ''}`}
                  placeholder='000.000.000-00'
                  required
                />
                {documentError && <p className="text-red-500 text-xs mt-1">{documentError}</p>}
              </div>
            )}

            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-500 uppercase ml-1">WhatsApp</label>
              <Input
                value={whatsapp}
                onChange={(e) => handleWhatsappChange(e.target.value)}
                className="bg-gray-50 border-gray-100 h-10 rounded-xl"
                placeholder="(00) 00000-0000"
                required
              />
            </div>

            <Button
              type="submit"
              disabled={loading}
              className="w-full h-12 rounded-xl bg-[#2E7D32] hover:bg-[#256627] text-white font-bold text-base shadow-lg shadow-green-900/20 active:scale-[0.98] transition-all"
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Criar Conta'}
            </Button>

            <button
              type="button"
              onClick={() => setViewMode('signup-choice')}
              className="w-full text-center text-gray-400 hover:text-gray-600 text-sm mt-2 font-medium"
            >
              Voltar
            </button>
          </form>
        )}

      </div>
    </div>
  )
}
