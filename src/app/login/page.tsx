'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { toast } from 'sonner'
import { Store, Loader2, Eye, EyeOff, ArrowRight, Sparkles, ShoppingBag, Users } from 'lucide-react'
import { validateDocument, formatDocument, formatPhone, onlyNumbers } from '@/lib/validators'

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

      // Usar window.location para forçar reload completo
      // Isso garante que o header seja atualizado com o estado de login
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

      // Usar window.location para forçar reload completo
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

  const inputClass = "w-full px-4 py-3.5 bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-secondary/50 focus:border-secondary/50 transition-all"
  const labelClass = "text-sm font-medium text-white/80 mb-1.5 block"

  return (
    <div className="min-h-screen flex">
      {/* Left Side - Hero */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden bg-gradient-to-br from-primary via-primary/90 to-primary/80">
        {/* Animated Background Elements */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-20 -left-20 w-96 h-96 bg-secondary/20 rounded-full blur-3xl animate-pulse" />
          <div className="absolute bottom-20 right-10 w-80 h-80 bg-secondary/15 rounded-full blur-3xl animate-pulse delay-1000" />
          <div className="absolute top-1/3 left-1/4 w-64 h-64 bg-white/5 rounded-full blur-2xl" />

          {/* Geometric shapes */}
          <div className="absolute top-20 right-20 w-20 h-20 border-2 border-white/10 rounded-xl rotate-12 animate-bounce" style={{ animationDuration: '3s' }} />
          <div className="absolute bottom-40 left-20 w-16 h-16 border-2 border-secondary/30 rounded-full animate-bounce" style={{ animationDuration: '4s' }} />
          <div className="absolute top-1/2 right-1/3 w-12 h-12 bg-secondary/20 rounded-lg rotate-45" />
        </div>

        {/* Content */}
        <div className="relative z-10 flex flex-col justify-center px-16 text-white">
          <div className="flex items-center gap-3 mb-8">
            <div className="p-3 bg-white/10 backdrop-blur-sm rounded-xl">
              <Store className="w-8 h-8" />
            </div>
            <span className="text-2xl font-bold">Marketplace</span>
          </div>

          <h1 className="text-5xl font-bold leading-tight mb-6">
            Conectamos você<br />
            ao melhor do<br />
            <span className="text-secondary">comércio</span>
          </h1>

          <p className="text-xl text-white/70 mb-10 max-w-md">
            Junte-se a milhares de lojistas e clientes em nossa plataforma moderna e segura.
          </p>

          <div className="flex items-center gap-8">
            <div className="text-center">
              <div className="text-3xl font-bold text-secondary">500+</div>
              <div className="text-sm text-white/60">Lojas ativas</div>
            </div>
            <div className="w-px h-12 bg-white/20" />
            <div className="text-center">
              <div className="text-3xl font-bold text-secondary">10k+</div>
              <div className="text-sm text-white/60">Clientes</div>
            </div>
            <div className="w-px h-12 bg-white/20" />
            <div className="text-center">
              <div className="text-3xl font-bold text-secondary">50k+</div>
              <div className="text-sm text-white/60">Produtos</div>
            </div>
          </div>
        </div>
      </div>

      {/* Right Side - Forms */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-gradient-to-br from-primary/95 to-primary">
        <div className="w-full max-w-md">
          {/* Glassmorphism Card */}
          <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl p-8 shadow-2xl">
            {/* Logo for mobile */}
            <div className="lg:hidden flex items-center justify-center gap-2 mb-8">
              <div className="p-2 bg-white/10 rounded-lg">
                <Store className="w-6 h-6 text-white" />
              </div>
              <span className="text-xl font-bold text-white">Marketplace</span>
            </div>

            {/* Login View */}
            {viewMode === 'login' && (
              <>
                <div className="text-center mb-8">
                  <h2 className="text-3xl font-bold text-white mb-2">Bem-vindo de volta</h2>
                  <p className="text-white/60">Entre com suas credenciais</p>
                </div>

                <form onSubmit={handleSignIn} className="space-y-5">
                  <div>
                    <label htmlFor="email" className={labelClass}>Email</label>
                    <input
                      id="email"
                      type="email"
                      placeholder="seu@email.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label htmlFor="password" className={labelClass}>Senha</label>
                    <div className="relative">
                      <input
                        id="password"
                        type={showPassword ? 'text' : 'password'}
                        placeholder="••••••••"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        minLength={6}
                        className={inputClass}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-white/50 hover:text-white transition-colors"
                      >
                        {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                      </button>
                    </div>
                  </div>

                  <div className="flex justify-end">
                    <Link href="/recuperar-senha" className="text-sm text-secondary hover:text-secondary/80 transition-colors">
                      Esqueci minha senha
                    </Link>
                  </div>

                  <Button
                    type="submit"
                    disabled={loading}
                    className="w-full py-6 bg-secondary hover:bg-secondary/90 text-primary font-semibold rounded-xl transition-all duration-300 shadow-lg shadow-secondary/25"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                        Entrando...
                      </>
                    ) : (
                      <>
                        Entrar
                        <ArrowRight className="w-5 h-5 ml-2" />
                      </>
                    )}
                  </Button>
                </form>

                <div className="mt-8 text-center">
                  <p className="text-white/60 mb-4">Não tem uma conta?</p>
                  <button
                    onClick={() => setViewMode('signup-choice')}
                    className="text-secondary font-medium hover:text-secondary/80 transition-colors flex items-center justify-center gap-2 mx-auto"
                  >
                    <Sparkles className="w-4 h-4" />
                    Criar conta grátis
                  </button>
                </div>
              </>
            )}

            {/* Signup Choice View */}
            {viewMode === 'signup-choice' && (
              <>
                <div className="text-center mb-8">
                  <h2 className="text-3xl font-bold text-white mb-2">Criar Conta</h2>
                  <p className="text-white/60">Como você quer usar o Marketplace?</p>
                </div>

                <div className="space-y-4">
                  <button
                    onClick={() => { resetForm(); setViewMode('signup-seller') }}
                    className="w-full p-6 bg-white/5 hover:bg-white/10 border border-white/20 hover:border-secondary/50 rounded-2xl transition-all duration-300 group"
                  >
                    <div className="flex items-center gap-4">
                      <div className="p-3 bg-secondary/20 rounded-xl group-hover:bg-secondary/30 transition-colors">
                        <ShoppingBag className="w-6 h-6 text-secondary" />
                      </div>
                      <div className="text-left">
                        <h3 className="text-lg font-semibold text-white">Sou Lojista</h3>
                        <p className="text-sm text-white/60">Quero vender no marketplace</p>
                      </div>
                      <ArrowRight className="w-5 h-5 text-white/40 ml-auto group-hover:text-secondary group-hover:translate-x-1 transition-all" />
                    </div>
                  </button>

                  <button
                    onClick={() => { resetForm(); setViewMode('signup-customer') }}
                    className="w-full p-6 bg-white/5 hover:bg-white/10 border border-white/20 hover:border-secondary/50 rounded-2xl transition-all duration-300 group"
                  >
                    <div className="flex items-center gap-4">
                      <div className="p-3 bg-secondary/20 rounded-xl group-hover:bg-secondary/30 transition-colors">
                        <Users className="w-6 h-6 text-secondary" />
                      </div>
                      <div className="text-left">
                        <h3 className="text-lg font-semibold text-white">Sou Cliente</h3>
                        <p className="text-sm text-white/60">Quero comprar produtos</p>
                      </div>
                      <ArrowRight className="w-5 h-5 text-white/40 ml-auto group-hover:text-secondary group-hover:translate-x-1 transition-all" />
                    </div>
                  </button>
                </div>

                <div className="mt-8 text-center">
                  <button
                    onClick={() => setViewMode('login')}
                    className="text-white/60 hover:text-white transition-colors"
                  >
                    ← Voltar ao login
                  </button>
                </div>
              </>
            )}

            {/* Signup Seller View */}
            {viewMode === 'signup-seller' && (
              <>
                <div className="text-center mb-6">
                  <div className="inline-flex p-3 bg-secondary/20 rounded-xl mb-4">
                    <ShoppingBag className="w-6 h-6 text-secondary" />
                  </div>
                  <h2 className="text-2xl font-bold text-white mb-1">Cadastro Lojista</h2>
                  <p className="text-white/60 text-sm">Preencha os dados para começar a vender</p>
                </div>

                <form onSubmit={handleSignUp} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="col-span-2">
                      <label className={labelClass}>Nome Completo</label>
                      <input
                        type="text"
                        placeholder="Seu nome"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        required
                        className={inputClass}
                      />
                    </div>

                    <div className="col-span-2">
                      <label className={labelClass}>Nome da Loja</label>
                      <input
                        type="text"
                        placeholder="Nome da sua loja"
                        value={storeName}
                        onChange={(e) => setStoreName(e.target.value)}
                        required
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className={labelClass}>WhatsApp</label>
                      <input
                        type="tel"
                        placeholder="(00) 00000-0000"
                        value={whatsapp}
                        onChange={(e) => handleWhatsappChange(e.target.value)}
                        required
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className={labelClass}>Tipo Doc</label>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => { setDocumentType('cpf'); setDocument('') }}
                          className={`flex-1 py-3.5 rounded-xl border transition-all ${documentType === 'cpf'
                            ? 'bg-secondary/20 border-secondary text-secondary'
                            : 'bg-white/5 border-white/20 text-white/60 hover:border-white/40'}`}
                        >
                          CPF
                        </button>
                        <button
                          type="button"
                          onClick={() => { setDocumentType('cnpj'); setDocument('') }}
                          className={`flex-1 py-3.5 rounded-xl border transition-all ${documentType === 'cnpj'
                            ? 'bg-secondary/20 border-secondary text-secondary'
                            : 'bg-white/5 border-white/20 text-white/60 hover:border-white/40'}`}
                        >
                          CNPJ
                        </button>
                      </div>
                    </div>

                    <div className="col-span-2">
                      <label className={labelClass}>{documentType.toUpperCase()}</label>
                      <input
                        type="text"
                        placeholder={documentType === 'cpf' ? '000.000.000-00' : '00.000.000/0000-00'}
                        value={document}
                        onChange={(e) => handleDocumentChange(e.target.value)}
                        required
                        className={`${inputClass} ${documentError ? 'border-red-400 focus:ring-red-400/50' : ''}`}
                      />
                      {documentError && <p className="text-red-400 text-sm mt-1">{documentError}</p>}
                    </div>

                    <div className="col-span-2">
                      <label className={labelClass}>Email</label>
                      <input
                        type="email"
                        placeholder="seu@email.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        className={inputClass}
                      />
                    </div>

                    <div className="col-span-2">
                      <label className={labelClass}>Senha</label>
                      <input
                        type="password"
                        placeholder="Mínimo 6 caracteres"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        minLength={6}
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <Button
                    type="submit"
                    disabled={loading}
                    className="w-full py-6 bg-secondary hover:bg-secondary/90 text-primary font-semibold rounded-xl transition-all duration-300 shadow-lg shadow-secondary/25"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                        Criando conta...
                      </>
                    ) : (
                      <>
                        Criar Conta de Lojista
                        <ArrowRight className="w-5 h-5 ml-2" />
                      </>
                    )}
                  </Button>
                </form>

                <button
                  onClick={() => setViewMode('signup-choice')}
                  className="w-full mt-4 text-white/60 hover:text-white transition-colors text-center"
                >
                  ← Voltar à seleção
                </button>
              </>
            )}

            {/* Signup Customer View */}
            {viewMode === 'signup-customer' && (
              <>
                <div className="text-center mb-6">
                  <div className="inline-flex p-3 bg-secondary/20 rounded-xl mb-4">
                    <Users className="w-6 h-6 text-secondary" />
                  </div>
                  <h2 className="text-2xl font-bold text-white mb-1">Cadastro Cliente</h2>
                  <p className="text-white/60 text-sm">Crie sua conta para começar a comprar</p>
                </div>

                <form onSubmit={handleSignUp} className="space-y-4">
                  <div>
                    <label className={labelClass}>Nome Completo</label>
                    <input
                      type="text"
                      placeholder="Seu nome completo"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      required
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>WhatsApp</label>
                    <input
                      type="tel"
                      placeholder="(00) 00000-0000"
                      value={whatsapp}
                      onChange={(e) => handleWhatsappChange(e.target.value)}
                      required
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>CPF</label>
                    <input
                      type="text"
                      placeholder="000.000.000-00"
                      value={document}
                      onChange={(e) => handleDocumentChange(e.target.value, 'cpf')}
                      required
                      className={`${inputClass} ${documentError ? 'border-red-400 focus:ring-red-400/50' : ''}`}
                    />
                    {documentError && <p className="text-red-400 text-sm mt-1">{documentError}</p>}
                  </div>

                  <div>
                    <label className={labelClass}>Email</label>
                    <input
                      type="email"
                      placeholder="seu@email.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>Senha</label>
                    <input
                      type="password"
                      placeholder="Mínimo 6 caracteres"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      minLength={6}
                      className={inputClass}
                    />
                  </div>

                  <Button
                    type="submit"
                    disabled={loading}
                    className="w-full py-6 bg-secondary hover:bg-secondary/90 text-primary font-semibold rounded-xl transition-all duration-300 shadow-lg shadow-secondary/25"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                        Criando conta...
                      </>
                    ) : (
                      <>
                        Criar Conta
                        <ArrowRight className="w-5 h-5 ml-2" />
                      </>
                    )}
                  </Button>
                </form>

                <button
                  onClick={() => setViewMode('signup-choice')}
                  className="w-full mt-4 text-white/60 hover:text-white transition-colors text-center"
                >
                  ← Voltar à seleção
                </button>
              </>
            )}
          </div>

          {/* Footer */}
          <p className="text-center text-white/40 text-sm mt-6">
            © 2025 Marketplace. Todos os direitos reservados.
          </p>
        </div>
      </div>
    </div>
  )
}
