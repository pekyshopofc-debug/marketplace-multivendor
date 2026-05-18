'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
    Settings,
    Bell,
    Shield,
    Database,
    Mail,
    Globe,
    Save,
    RefreshCw,
    User,
    Lock,
    Palette
} from 'lucide-react'

export default function AdminSettingsPage() {
    const [loading, setLoading] = useState(false)
    const [saved, setSaved] = useState(false)

    // Profile settings
    const [profile, setProfile] = useState({
        name: 'Administrador',
        email: 'admin@marketplace.com',
        phone: '',
    })

    // System settings
    const [system, setSystem] = useState({
        siteName: 'Marketplace Multivendor',
        siteDescription: 'O melhor marketplace para seus produtos',
        maintenanceMode: false,
        debugMode: false,
    })

    // Notification settings
    const [notifications, setNotifications] = useState({
        emailNewStore: true,
        emailNewOrder: true,
        emailLowStock: false,
        pushEnabled: true,
    })

    const handleSave = async () => {
        setLoading(true)
        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 1000))
        setLoading(false)
        setSaved(true)
        setTimeout(() => setSaved(false), 3000)
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Configurações</h1>
                    <p className="text-gray-500 mt-1">Gerencie as configurações do sistema e seu perfil</p>
                </div>
                <Button onClick={handleSave} disabled={loading}>
                    {loading ? (
                        <>
                            <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                            Salvando...
                        </>
                    ) : saved ? (
                        <>
                            <Save className="w-4 h-4 mr-2" />
                            Salvo!
                        </>
                    ) : (
                        <>
                            <Save className="w-4 h-4 mr-2" />
                            Salvar Alterações
                        </>
                    )}
                </Button>
            </div>

            <Tabs defaultValue="profile" className="space-y-6">
                <TabsList className="bg-white border">
                    <TabsTrigger value="profile" className="gap-2">
                        <User className="w-4 h-4" />
                        Perfil
                    </TabsTrigger>
                    <TabsTrigger value="system" className="gap-2">
                        <Settings className="w-4 h-4" />
                        Sistema
                    </TabsTrigger>
                    <TabsTrigger value="notifications" className="gap-2">
                        <Bell className="w-4 h-4" />
                        Notificações
                    </TabsTrigger>
                    <TabsTrigger value="security" className="gap-2">
                        <Shield className="w-4 h-4" />
                        Segurança
                    </TabsTrigger>
                </TabsList>

                {/* Profile Tab */}
                <TabsContent value="profile">
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <User className="w-5 h-5 text-blue-600" />
                                Informações do Perfil
                            </CardTitle>
                            <CardDescription>
                                Atualize suas informações pessoais e de contato
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <Label htmlFor="name">Nome Completo</Label>
                                    <Input
                                        id="name"
                                        value={profile.name}
                                        onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="email">E-mail</Label>
                                    <Input
                                        id="email"
                                        type="email"
                                        value={profile.email}
                                        onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="phone">Telefone</Label>
                                    <Input
                                        id="phone"
                                        placeholder="(00) 00000-0000"
                                        value={profile.phone}
                                        onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div className="pt-4 border-t">
                                <h4 className="font-medium text-gray-900 mb-4">Foto de Perfil</h4>
                                <div className="flex items-center gap-4">
                                    <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center">
                                        <User className="w-10 h-10 text-primary" />
                                    </div>
                                    <div>
                                        <Button variant="outline" size="sm">Alterar Foto</Button>
                                        <p className="text-xs text-gray-500 mt-1">JPG, PNG ou GIF. Máximo 2MB.</p>
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* System Tab */}
                <TabsContent value="system">
                    <div className="space-y-6">
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Globe className="w-5 h-5 text-green-600" />
                                    Configurações Gerais
                                </CardTitle>
                                <CardDescription>
                                    Configure o nome e descrição do marketplace
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-6">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <Label htmlFor="siteName">Nome do Site</Label>
                                        <Input
                                            id="siteName"
                                            value={system.siteName}
                                            onChange={(e) => setSystem({ ...system, siteName: e.target.value })}
                                        />
                                    </div>
                                    <div className="space-y-2 md:col-span-2">
                                        <Label htmlFor="siteDescription">Descrição do Site</Label>
                                        <Input
                                            id="siteDescription"
                                            value={system.siteDescription}
                                            onChange={(e) => setSystem({ ...system, siteDescription: e.target.value })}
                                        />
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Database className="w-5 h-5 text-orange-600" />
                                    Modo de Operação
                                </CardTitle>
                                <CardDescription>
                                    Configure modos especiais do sistema
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-6">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="font-medium text-gray-900">Modo Manutenção</p>
                                        <p className="text-sm text-gray-500">Desativa o acesso público ao marketplace</p>
                                    </div>
                                    <Switch
                                        checked={system.maintenanceMode}
                                        onCheckedChange={(checked) => setSystem({ ...system, maintenanceMode: checked })}
                                    />
                                </div>
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="font-medium text-gray-900">Modo Debug</p>
                                        <p className="text-sm text-gray-500">Exibe informações detalhadas de erros</p>
                                    </div>
                                    <Switch
                                        checked={system.debugMode}
                                        onCheckedChange={(checked) => setSystem({ ...system, debugMode: checked })}
                                    />
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </TabsContent>

                {/* Notifications Tab */}
                <TabsContent value="notifications">
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Bell className="w-5 h-5 text-purple-600" />
                                Preferências de Notificação
                            </CardTitle>
                            <CardDescription>
                                Configure quais notificações você deseja receber
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="space-y-4">
                                <h4 className="font-medium text-gray-900 flex items-center gap-2">
                                    <Mail className="w-4 h-4" />
                                    Notificações por E-mail
                                </h4>
                                <div className="space-y-4 pl-6">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <p className="font-medium text-gray-900">Nova loja cadastrada</p>
                                            <p className="text-sm text-gray-500">Receber e-mail quando uma nova loja se cadastrar</p>
                                        </div>
                                        <Switch
                                            checked={notifications.emailNewStore}
                                            onCheckedChange={(checked) => setNotifications({ ...notifications, emailNewStore: checked })}
                                        />
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <p className="font-medium text-gray-900">Novo pedido</p>
                                            <p className="text-sm text-gray-500">Receber e-mail quando um novo pedido for realizado</p>
                                        </div>
                                        <Switch
                                            checked={notifications.emailNewOrder}
                                            onCheckedChange={(checked) => setNotifications({ ...notifications, emailNewOrder: checked })}
                                        />
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <p className="font-medium text-gray-900">Alerta de estoque baixo</p>
                                            <p className="text-sm text-gray-500">Receber e-mail quando produtos estiverem com estoque baixo</p>
                                        </div>
                                        <Switch
                                            checked={notifications.emailLowStock}
                                            onCheckedChange={(checked) => setNotifications({ ...notifications, emailLowStock: checked })}
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="pt-4 border-t space-y-4">
                                <h4 className="font-medium text-gray-900">Notificações Push</h4>
                                <div className="flex items-center justify-between pl-6">
                                    <div>
                                        <p className="font-medium text-gray-900">Ativar notificações push</p>
                                        <p className="text-sm text-gray-500">Receber notificações em tempo real no navegador</p>
                                    </div>
                                    <Switch
                                        checked={notifications.pushEnabled}
                                        onCheckedChange={(checked) => setNotifications({ ...notifications, pushEnabled: checked })}
                                    />
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* Security Tab */}
                <TabsContent value="security">
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Lock className="w-5 h-5 text-red-600" />
                                Segurança da Conta
                            </CardTitle>
                            <CardDescription>
                                Gerencie a segurança da sua conta administrativa
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="space-y-4">
                                <h4 className="font-medium text-gray-900">Alterar Senha</h4>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="currentPassword">Senha Atual</Label>
                                        <Input id="currentPassword" type="password" />
                                    </div>
                                    <div></div>
                                    <div className="space-y-2">
                                        <Label htmlFor="newPassword">Nova Senha</Label>
                                        <Input id="newPassword" type="password" />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="confirmPassword">Confirmar Nova Senha</Label>
                                        <Input id="confirmPassword" type="password" />
                                    </div>
                                </div>
                                <Button variant="outline" className="mt-2">
                                    <Lock className="w-4 h-4 mr-2" />
                                    Atualizar Senha
                                </Button>
                            </div>

                            <div className="pt-6 border-t space-y-4">
                                <h4 className="font-medium text-gray-900">Sessões Ativas</h4>
                                <div className="bg-gray-50 rounded-lg p-4">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <p className="font-medium text-gray-900">Sessão atual</p>
                                            <p className="text-sm text-gray-500">Windows • Chrome • São Paulo, BR</p>
                                        </div>
                                        <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full font-medium">
                                            Ativo agora
                                        </span>
                                    </div>
                                </div>
                                <Button variant="outline" className="text-red-600 hover:text-red-700 hover:bg-red-50">
                                    Encerrar todas as outras sessões
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
        </div>
    )
}
