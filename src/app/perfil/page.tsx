'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { User, MapPin, Phone, Mail, FileText, Edit2, Save, X, Lock } from 'lucide-react'
import { toast } from 'sonner'
import { DesktopNavbar } from '@/components/marketplace/DesktopNavbar'
import { supabase } from '@/lib/db'

interface UserProfile {
    id: string
    email: string
    full_name: string
    phone?: string
    cpf?: string
    address?: string
    city?: string
    state?: string
    zip_code?: string
    complement?: string
}

export default function PerfilPage() {
    const router = useRouter()
    const [user, setUser] = useState<UserProfile | null>(null)
    const [loading, setLoading] = useState(true)
    const [editing, setEditing] = useState(false)
    const [saving, setSaving] = useState(false)
    const [formData, setFormData] = useState<Partial<UserProfile>>({})
    const [categories, setCategories] = useState<any[]>([])

    // State para alteração de senha
    const [showPasswordForm, setShowPasswordForm] = useState(false)
    const [passwordData, setPasswordData] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
    })

    useEffect(() => {
        // Fetch categories for navbar
        async function fetchCategories() {
            const { data } = await supabase.from('categories').select('*').order('display_order')
            if (data) setCategories(data)
        }
        fetchCategories()

        async function fetchProfile() {
            try {
                const res = await fetch('/api/auth/me', { credentials: 'include' })
                if (!res.ok) {
                    router.push('/login')
                    return
                }
                const data = await res.json()
                if (data.user?.role !== 'customer') {
                    router.push('/')
                    return
                }
                setUser(data.user)
                setFormData(data.user)
            } catch (error) {
                console.error('Error fetching profile:', error)
                router.push('/login')
            } finally {
                setLoading(false)
            }
        }
        fetchProfile()
    }, [router])

    const handleSave = async () => {
        setSaving(true)
        try {
            const res = await fetch('/api/customer/profile', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            })

            if (res.ok) {
                const data = await res.json()
                setUser(data.user)
                setEditing(false)
                toast.success('Perfil atualizado com sucesso!')
            } else {
                const errData = await res.json()
                toast.error(errData.error || 'Erro ao atualizar perfil')
            }
        } catch (error) {
            toast.error('Erro ao atualizar perfil')
        } finally {
            setSaving(false)
        }
    }

    const handlePasswordChange = async () => {
        if (passwordData.newPassword !== passwordData.confirmPassword) {
            toast.error('As senhas não coincidem')
            return
        }
        if (passwordData.newPassword.length < 6) {
            toast.error('A nova senha deve ter pelo menos 6 caracteres')
            return
        }

        setSaving(true)
        try {
            const res = await fetch('/api/customer/change-password', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    currentPassword: passwordData.currentPassword,
                    newPassword: passwordData.newPassword
                })
            })

            if (res.ok) {
                setShowPasswordForm(false)
                setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' })
                toast.success('Senha alterada com sucesso!')
            } else {
                const data = await res.json()
                toast.error(data.error || 'Erro ao alterar senha')
            }
        } catch (error) {
            toast.error('Erro ao alterar senha')
        } finally {
            setSaving(false)
        }
    }

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-600"></div>
            </div>
        )
    }

    if (!user) return null

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Global Navbar */}
            <DesktopNavbar categories={categories} />

            {/* Profile Header - Minimal */}
            <div className="max-w-4xl mx-auto px-4 py-8 pb-0">
                <h1 className="text-3xl font-bold text-gray-800 mb-2">Meu Perfil</h1>
                <div className="flex items-center gap-4 mb-6">
                    <div className="w-16 h-16 rounded-full bg-teal-100 flex items-center justify-center text-2xl font-bold text-teal-700">
                        {user.full_name?.charAt(0).toUpperCase() || 'U'}
                    </div>
                    <div>
                        <p className="font-semibold text-lg text-gray-900">{user.full_name}</p>
                        <p className="text-sm text-gray-500">{user.email}</p>
                    </div>
                </div>
            </div>

            {/* Content */}
            <div className="max-w-4xl mx-auto px-4 py-8">
                {/* Dados Pessoais */}
                <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
                    <div className="flex items-center justify-between mb-6">
                        <h2 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
                            <User className="w-5 h-5 text-teal-600" />
                            Dados Pessoais
                        </h2>
                        {!editing ? (
                            <button
                                onClick={() => setEditing(true)}
                                className="flex items-center gap-2 text-teal-600 hover:text-teal-700 transition-colors"
                            >
                                <Edit2 className="w-4 h-4" />
                                Editar
                            </button>
                        ) : (
                            <div className="flex gap-2">
                                <button
                                    onClick={() => { setEditing(false); setFormData(user) }}
                                    className="flex items-center gap-1 text-gray-500 hover:text-gray-700 transition-colors"
                                >
                                    <X className="w-4 h-4" />
                                    Cancelar
                                </button>
                                <button
                                    onClick={handleSave}
                                    disabled={saving}
                                    className="flex items-center gap-1 bg-teal-600 text-white px-3 py-1 rounded-lg hover:bg-teal-700 transition-colors disabled:opacity-50"
                                >
                                    <Save className="w-4 h-4" />
                                    {saving ? 'Salvando...' : 'Salvar'}
                                </button>
                            </div>
                        )}
                    </div>

                    <div className="grid md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Nome Completo</label>
                            {editing ? (
                                <input
                                    type="text"
                                    value={formData.full_name || ''}
                                    onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                                />
                            ) : (
                                <p className="text-gray-900">{user.full_name || '-'}</p>
                            )}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-1">
                                <Mail className="w-4 h-4" /> Email
                            </label>
                            <p className="text-gray-900">{user.email}</p>
                            <p className="text-xs text-gray-500">O email não pode ser alterado</p>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-1">
                                <Phone className="w-4 h-4" /> Telefone
                            </label>
                            {editing ? (
                                <input
                                    type="tel"
                                    value={formData.phone || ''}
                                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                    placeholder="(00) 00000-0000"
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                                />
                            ) : (
                                <p className="text-gray-900">{user.phone || 'Não informado'}</p>
                            )}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-1">
                                <FileText className="w-4 h-4" /> CPF
                            </label>
                            <p className="text-gray-900">{user.cpf || 'Não informado'}</p>
                            <p className="text-xs text-gray-500">O CPF não pode ser alterado</p>
                        </div>
                    </div>
                </div>

                {/* Endereço */}
                <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
                    <h2 className="text-xl font-semibold text-gray-900 flex items-center gap-2 mb-6">
                        <MapPin className="w-5 h-5 text-teal-600" />
                        Endereço
                    </h2>

                    <div className="grid md:grid-cols-2 gap-6">
                        {/* Start Address Group - Reordered CEP First */}
                        <div className="md:col-span-2 grid md:grid-cols-4 gap-6">
                            {/* CEP Field */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">CEP</label>
                                {editing ? (
                                    <div className="relative">
                                        <input
                                            type="text"
                                            value={formData.zip_code || ''}
                                            onChange={(e) => {
                                                const masked = e.target.value
                                                    .replace(/\D/g, '')
                                                    .replace(/^(\d{5})(\d)/, '$1-$2')
                                                    .slice(0, 9)
                                                setFormData({ ...formData, zip_code: masked })

                                                // Auto-fill trigger when full CEP
                                                if (masked.length === 9) {
                                                    const cleanCep = masked.replace('-', '')
                                                    fetch(`https://brasilapi.com.br/api/cep/v1/${cleanCep}`)
                                                        .then(res => res.json())
                                                        .then(data => {
                                                            if (!data.errors) {
                                                                setFormData(prev => ({
                                                                    ...prev,
                                                                    zip_code: masked,
                                                                    address: data.street,
                                                                    city: data.city,
                                                                    state: data.state,
                                                                    // If neighborhood existed we could fill it too
                                                                }))
                                                                toast.success('Endereço encontrado!')
                                                            }
                                                        })
                                                        .catch(() => toast.error('CEP não encontrado'))
                                                }
                                            }}
                                            placeholder="00000-000"
                                            maxLength={9}
                                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                                        />
                                        {loading && <div className="absolute right-3 top-2.5 w-4 h-4 border-2 border-teal-600 border-r-transparent rounded-full animate-spin"></div>}
                                    </div>
                                ) : (
                                    <p className="text-gray-900">{user.zip_code || 'Não informado'}</p>
                                )}
                            </div>

                            {/* City - Auto-filled */}
                            <div className="md:col-span-2">
                                <label className="block text-sm font-medium text-gray-700 mb-1">Cidade</label>
                                {editing ? (
                                    <input
                                        type="text"
                                        value={formData.city || ''}
                                        onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent bg-gray-50"
                                    />
                                ) : (
                                    <p className="text-gray-900">{user.city || 'Não informado'}</p>
                                )}
                            </div>

                            {/* State - Auto-filled */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">UF</label>
                                {editing ? (
                                    <input
                                        type="text"
                                        value={formData.state || ''}
                                        onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                                        maxLength={2}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent bg-gray-50"
                                    />
                                ) : (
                                    <p className="text-gray-900">{user.state || '-'}</p>
                                )}
                            </div>
                        </div>

                        {/* Address Line 1 */}
                        <div className="md:col-span-2">
                            <label className="block text-sm font-medium text-gray-700 mb-1">Endereço</label>
                            {editing ? (
                                <input
                                    type="text"
                                    value={formData.address || ''}
                                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                                    placeholder="Rua, Avenida..."
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                                />
                            ) : (
                                <p className="text-gray-900">{user.address || 'Não informado'}</p>
                            )}
                        </div>

                        {/* Address Details */}
                        <div className="md:col-span-2">
                            <label className="block text-sm font-medium text-gray-700 mb-1">Complemento / Número</label>
                            {editing ? (
                                <input
                                    type="text"
                                    value={formData.complement || ''}
                                    onChange={(e) => setFormData({ ...formData, complement: e.target.value })}
                                    placeholder="Apto 101, Lote 5, Casa 2..."
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                                />
                            ) : (
                                <p className="text-gray-900">{user.complement || 'Não informado'}</p>
                            )}
                        </div>
                    </div>
                </div>

                {/* Segurança */}
                <div className="bg-white rounded-xl shadow-sm p-6">
                    <h2 className="text-xl font-semibold text-gray-900 flex items-center gap-2 mb-6">
                        <Lock className="w-5 h-5 text-teal-600" />
                        Segurança
                    </h2>

                    {!showPasswordForm ? (
                        <button
                            onClick={() => setShowPasswordForm(true)}
                            className="text-teal-600 hover:text-teal-700 font-medium"
                        >
                            Alterar senha
                        </button>
                    ) : (
                        <div className="max-w-md space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Senha Atual</label>
                                <input
                                    type="password"
                                    value={passwordData.currentPassword}
                                    onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Nova Senha</label>
                                <input
                                    type="password"
                                    value={passwordData.newPassword}
                                    onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Confirmar Nova Senha</label>
                                <input
                                    type="password"
                                    value={passwordData.confirmPassword}
                                    onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                                />
                            </div>
                            <div className="flex gap-2">
                                <button
                                    onClick={() => {
                                        setShowPasswordForm(false)
                                        setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' })
                                    }}
                                    className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
                                >
                                    Cancelar
                                </button>
                                <button
                                    onClick={handlePasswordChange}
                                    disabled={saving}
                                    className="px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors disabled:opacity-50"
                                >
                                    {saving ? 'Salvando...' : 'Alterar Senha'}
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}
