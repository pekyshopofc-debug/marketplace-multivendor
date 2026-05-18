'use client'

import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import CategoryList from './components/CategoryList'
import BannerManager from './components/BannerManager'
import GeneralSettings from './components/GeneralSettings'

export default function MarketplacePage() {
    return (
        <div className="container mx-auto p-6 space-y-6">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Configurações do Marketplace</h1>
                <p className="text-muted-foreground">Gerencie categorias, banners e configurações gerais</p>
            </div>

            <Tabs defaultValue="categories" className="w-full">
                <TabsList className="grid w-full grid-cols-3">
                    <TabsTrigger value="categories">Categorias</TabsTrigger>
                    <TabsTrigger value="banners">Banners</TabsTrigger>
                    <TabsTrigger value="settings">Configurações</TabsTrigger>
                </TabsList>

                <TabsContent value="categories" className="space-y-4 mt-6">
                    <CategoryList />
                </TabsContent>

                <TabsContent value="banners" className="space-y-4 mt-6">
                    <BannerManager />
                </TabsContent>

                <TabsContent value="settings" className="space-y-4 mt-6">
                    <GeneralSettings />
                </TabsContent>
            </Tabs>
        </div>
    )
}
