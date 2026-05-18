'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
    FileText,
    Shield,
    Scale,
    Save,
    RefreshCw,
    Check,
    Eye,
    Edit
} from 'lucide-react'

export default function LegalConfigPage() {
    const [loading, setLoading] = useState(false)
    const [saved, setSaved] = useState(false)

    const [documents, setDocuments] = useState({
        termsOfService: `# Termos de Uso

## 1. Aceitação dos Termos
Ao acessar e usar esta plataforma, você concorda com estes termos de uso...

## 2. Descrição do Serviço
Nossa plataforma oferece um marketplace multivendedor...

## 3. Responsabilidades do Lojista
Os lojistas são responsáveis por seus produtos e serviços...`,
        privacyPolicy: `# Política de Privacidade

## 1. Coleta de Dados
Coletamos informações pessoais quando você se cadastra...

## 2. Uso das Informações
Utilizamos seus dados para melhorar nossos serviços...

## 3. Compartilhamento de Dados
Não vendemos suas informações pessoais...`,
        refundPolicy: `# Política de Reembolso

## 1. Prazo para Devolução
O cliente tem até 7 dias para solicitar devolução...

## 2. Condições para Reembolso
O produto deve estar em perfeitas condições...

## 3. Processamento do Reembolso
O reembolso será processado em até 10 dias úteis...`,
    })

    const [companyInfo, setCompanyInfo] = useState({
        companyName: 'Marketplace Multivendor LTDA',
        cnpj: '00.000.000/0001-00',
        address: 'Av. Paulista, 1000 - São Paulo/SP',
        email: 'contato@marketplace.com',
        phone: '(11) 3000-0000',
        responsibleName: 'João da Silva',
        responsibleCpf: '000.000.000-00',
    })

    const handleSave = async () => {
        setLoading(true)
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
                    <h1 className="text-3xl font-bold text-gray-900">Configurações Legais</h1>
                    <p className="text-gray-500 mt-1">Termos de uso, políticas e documentos legais</p>
                </div>
                <Button onClick={handleSave} disabled={loading}>
                    {loading ? (
                        <>
                            <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                            Salvando...
                        </>
                    ) : saved ? (
                        <>
                            <Check className="w-4 h-4 mr-2" />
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

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card>
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-500">Termos de Uso</p>
                                <p className="text-lg font-semibold text-green-600">Configurado</p>
                            </div>
                            <div className="p-3 bg-green-50 rounded-lg">
                                <FileText className="w-6 h-6 text-green-600" />
                            </div>
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-500">Privacidade</p>
                                <p className="text-lg font-semibold text-green-600">Configurado</p>
                            </div>
                            <div className="p-3 bg-blue-50 rounded-lg">
                                <Shield className="w-6 h-6 text-blue-600" />
                            </div>
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-500">Reembolso</p>
                                <p className="text-lg font-semibold text-green-600">Configurado</p>
                            </div>
                            <div className="p-3 bg-purple-50 rounded-lg">
                                <Scale className="w-6 h-6 text-purple-600" />
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            <Tabs defaultValue="terms" className="space-y-6">
                <TabsList className="bg-white border">
                    <TabsTrigger value="terms" className="gap-2">
                        <FileText className="w-4 h-4" />
                        Termos de Uso
                    </TabsTrigger>
                    <TabsTrigger value="privacy" className="gap-2">
                        <Shield className="w-4 h-4" />
                        Privacidade
                    </TabsTrigger>
                    <TabsTrigger value="refund" className="gap-2">
                        <Scale className="w-4 h-4" />
                        Reembolso
                    </TabsTrigger>
                    <TabsTrigger value="company" className="gap-2">
                        <FileText className="w-4 h-4" />
                        Dados da Empresa
                    </TabsTrigger>
                </TabsList>

                <TabsContent value="terms">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between">
                            <div>
                                <CardTitle>Termos de Uso</CardTitle>
                                <CardDescription>Defina os termos de uso da plataforma</CardDescription>
                            </div>
                            <div className="flex gap-2">
                                <Button variant="outline" size="sm">
                                    <Eye className="w-4 h-4 mr-2" />
                                    Visualizar
                                </Button>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <textarea
                                className="w-full h-[400px] p-4 border rounded-lg font-mono text-sm resize-none focus:outline-none focus:ring-2 focus:ring-primary"
                                value={documents.termsOfService}
                                onChange={(e) => setDocuments({ ...documents, termsOfService: e.target.value })}
                            />
                            <p className="text-xs text-gray-500 mt-2">
                                Use Markdown para formatação. Suporta títulos, listas e links.
                            </p>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="privacy">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between">
                            <div>
                                <CardTitle>Política de Privacidade</CardTitle>
                                <CardDescription>Defina como os dados dos usuários são tratados</CardDescription>
                            </div>
                            <div className="flex gap-2">
                                <Button variant="outline" size="sm">
                                    <Eye className="w-4 h-4 mr-2" />
                                    Visualizar
                                </Button>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <textarea
                                className="w-full h-[400px] p-4 border rounded-lg font-mono text-sm resize-none focus:outline-none focus:ring-2 focus:ring-primary"
                                value={documents.privacyPolicy}
                                onChange={(e) => setDocuments({ ...documents, privacyPolicy: e.target.value })}
                            />
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="refund">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between">
                            <div>
                                <CardTitle>Política de Reembolso</CardTitle>
                                <CardDescription>Defina as regras para devoluções e reembolsos</CardDescription>
                            </div>
                            <div className="flex gap-2">
                                <Button variant="outline" size="sm">
                                    <Eye className="w-4 h-4 mr-2" />
                                    Visualizar
                                </Button>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <textarea
                                className="w-full h-[400px] p-4 border rounded-lg font-mono text-sm resize-none focus:outline-none focus:ring-2 focus:ring-primary"
                                value={documents.refundPolicy}
                                onChange={(e) => setDocuments({ ...documents, refundPolicy: e.target.value })}
                            />
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="company">
                    <Card>
                        <CardHeader>
                            <CardTitle>Dados da Empresa</CardTitle>
                            <CardDescription>Informações legais da empresa responsável pelo marketplace</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <Label>Razão Social</Label>
                                    <Input
                                        value={companyInfo.companyName}
                                        onChange={(e) => setCompanyInfo({ ...companyInfo, companyName: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label>CNPJ</Label>
                                    <Input
                                        value={companyInfo.cnpj}
                                        onChange={(e) => setCompanyInfo({ ...companyInfo, cnpj: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-2 md:col-span-2">
                                    <Label>Endereço Completo</Label>
                                    <Input
                                        value={companyInfo.address}
                                        onChange={(e) => setCompanyInfo({ ...companyInfo, address: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label>E-mail de Contato</Label>
                                    <Input
                                        type="email"
                                        value={companyInfo.email}
                                        onChange={(e) => setCompanyInfo({ ...companyInfo, email: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label>Telefone</Label>
                                    <Input
                                        value={companyInfo.phone}
                                        onChange={(e) => setCompanyInfo({ ...companyInfo, phone: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div className="pt-6 border-t">
                                <h4 className="font-medium text-gray-900 mb-4">Responsável Legal</h4>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <Label>Nome Completo</Label>
                                        <Input
                                            value={companyInfo.responsibleName}
                                            onChange={(e) => setCompanyInfo({ ...companyInfo, responsibleName: e.target.value })}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label>CPF</Label>
                                        <Input
                                            value={companyInfo.responsibleCpf}
                                            onChange={(e) => setCompanyInfo({ ...companyInfo, responsibleCpf: e.target.value })}
                                        />
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
        </div>
    )
}
