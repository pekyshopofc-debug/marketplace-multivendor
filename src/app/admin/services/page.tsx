'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import {
    Package,
    Plus,
    Search,
    MoreVertical,
    CheckCircle,
    XCircle,
    Zap,
    CreditCard,
    Truck
} from 'lucide-react'

interface Service {
    id: string
    name: string
    description: string
    icon: string
    price: number
    isActive: boolean
    category: string
}

const mockServices: Service[] = [
    {
        id: '1',
        name: 'Frete Expresso',
        description: 'Entrega em até 24h para capitais',
        icon: 'truck',
        price: 29.90,
        isActive: true,
        category: 'Logística'
    },
    {
        id: '2',
        name: 'Destaque Premium',
        description: 'Destaque os produtos na página inicial',
        icon: 'zap',
        price: 49.90,
        isActive: true,
        category: 'Marketing'
    },
    {
        id: '3',
        name: 'Pagamento Parcelado',
        description: 'Permite parcelamento em até 12x',
        icon: 'credit-card',
        price: 0,
        isActive: false,
        category: 'Pagamentos'
    },
]

const iconMap: Record<string, React.ElementType> = {
    'truck': Truck,
    'zap': Zap,
    'credit-card': CreditCard,
}

export default function ServicesPage() {
    const [services, setServices] = useState<Service[]>(mockServices)
    const [searchQuery, setSearchQuery] = useState('')

    const filteredServices = services.filter(s =>
        s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.category.toLowerCase().includes(searchQuery.toLowerCase())
    )

    const toggleService = (id: string) => {
        setServices(services.map(s =>
            s.id === id ? { ...s, isActive: !s.isActive } : s
        ))
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Serviços</h1>
                    <p className="text-gray-500 mt-1">Gerencie serviços oferecidos pela plataforma</p>
                </div>
                <Button>
                    <Plus className="w-4 h-4 mr-2" />
                    Novo Serviço
                </Button>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card>
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-500">Total de Serviços</p>
                                <p className="text-2xl font-bold">{services.length}</p>
                            </div>
                            <div className="p-3 bg-blue-50 rounded-lg">
                                <Package className="w-6 h-6 text-blue-600" />
                            </div>
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-500">Serviços Ativos</p>
                                <p className="text-2xl font-bold">{services.filter(s => s.isActive).length}</p>
                            </div>
                            <div className="p-3 bg-green-50 rounded-lg">
                                <CheckCircle className="w-6 h-6 text-green-600" />
                            </div>
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-500">Serviços Inativos</p>
                                <p className="text-2xl font-bold">{services.filter(s => !s.isActive).length}</p>
                            </div>
                            <div className="p-3 bg-red-50 rounded-lg">
                                <XCircle className="w-6 h-6 text-red-600" />
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Search */}
            <Card>
                <CardContent className="p-4">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <Input
                            placeholder="Buscar serviços..."
                            className="pl-10"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>
                </CardContent>
            </Card>

            {/* Services List */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredServices.map((service) => {
                    const IconComponent = iconMap[service.icon] || Package
                    return (
                        <Card key={service.id} className={!service.isActive ? 'opacity-60' : ''}>
                            <CardHeader className="pb-3">
                                <div className="flex items-start justify-between">
                                    <div className="p-2 bg-primary/10 rounded-lg">
                                        <IconComponent className="w-5 h-5 text-primary" />
                                    </div>
                                    <Switch
                                        checked={service.isActive}
                                        onCheckedChange={() => toggleService(service.id)}
                                    />
                                </div>
                                <CardTitle className="text-lg mt-3">{service.name}</CardTitle>
                                <CardDescription>{service.description}</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="flex items-center justify-between">
                                    <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-full">
                                        {service.category}
                                    </span>
                                    <span className="font-semibold text-gray-900">
                                        {service.price === 0 ? 'Grátis' : `R$ ${service.price.toFixed(2)}`}
                                    </span>
                                </div>
                            </CardContent>
                        </Card>
                    )
                })}
            </div>
        </div>
    )
}
