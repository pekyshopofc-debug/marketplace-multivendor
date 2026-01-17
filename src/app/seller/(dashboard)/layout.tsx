import SellerSidebar from '../components/Sidebar'
import { Bell, Search, User } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'

export default function SellerLayout({
    children,
}: {
    children: React.ReactNode
}) {
    return (
        <div className="min-h-screen bg-gray-50/50">
            <SellerSidebar />

            <main className="ml-64 min-h-screen">
                {/* Header Global */}
                <header className="h-16 bg-white border-b px-8 flex items-center justify-between sticky top-0 z-40">
                    <div className="w-96 relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <Input
                            placeholder="Buscar..."
                            className="pl-10 bg-gray-50 border-gray-200 focus:bg-white transition-all rounded-full"
                        />
                    </div>

                    <div className="flex items-center gap-4">
                        <button className="relative w-10 h-10 rounded-full bg-gray-50 hover:bg-gray-100 flex items-center justify-center transition-colors">
                            <Bell className="w-5 h-5 text-gray-600" />
                            <span className="absolute top-2 right-2.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
                        </button>

                        <div className="h-8 w-px bg-gray-200 mx-2"></div>

                        <div className="flex items-center gap-3">
                            <div className="text-right hidden sm:block">
                                <p className="text-sm font-semibold text-gray-900">Carlos Alexandre</p>
                                <p className="text-xs text-gray-500">Minha Loja 01</p>
                            </div>
                            <Avatar className="h-10 w-10 border-2 border-white shadow-sm cursor-pointer">
                                <AvatarImage src="https://github.com/shadcn.png" />
                                <AvatarFallback>CA</AvatarFallback>
                            </Avatar>
                        </div>
                    </div>
                </header>

                <div className="p-8">
                    {children}
                </div>
            </main>
        </div>
    )
}
