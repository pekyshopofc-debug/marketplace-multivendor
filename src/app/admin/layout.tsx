import { getSession } from '@/lib/auth'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import {
  LayoutDashboard,
  Store,
  Package,
  CreditCard,
  Ticket,
  Settings,
  LogOut,
  Home,
  Sparkles,
  Filter,
  ShoppingBag,
  Layers,
  Users,
  BarChart3,
  Truck,
  FileText,
  HelpCircle
} from 'lucide-react'

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const user = await getSession()

  if (!user || user.role !== 'admin') {
    redirect('/login')
  }

  const menuItems = [
    { href: '/admin/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { href: '/admin/ai-assistant', icon: Sparkles, label: 'Assistente IA' },
    { href: '/admin/funnels', icon: Filter, label: 'Funil de Captação' },
    { href: '/admin/marketplace', icon: ShoppingBag, label: 'Marketplace' },
    { href: '/admin/landing', icon: Layers, label: 'Gerenciar Landing' },
    { href: '/admin/stores', icon: Users, label: 'Lojistas' },
    { href: '/admin/plans', icon: CreditCard, label: 'Planos' },
    { href: '/admin/vouchers', icon: Ticket, label: 'Vouchers' },
    { href: '/admin/reports', icon: BarChart3, label: 'Relatórios' },
    { href: '/admin/services', icon: Package, label: 'Serviços' },
    { href: '/admin/delivery-config', icon: Truck, label: 'Config. Entregas' },
    { href: '/admin/legal-config', icon: FileText, label: 'Config. Legais' },
    { href: '/admin/settings', icon: Settings, label: 'Configurações' },
  ]

  const handleLogout = async () => {
    'use server'
    const { clearSession } = await import('@/lib/auth')
    await clearSession()
    redirect('/login')
  }

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-gray-200 flex flex-col">
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <Store className="w-5 h-5 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-gray-900">SaaS Store</h1>
                <p className="text-xs text-gray-500">Painel Admin</p>
              </div>
            </div>
          </div>

          {/* Menu */}
          <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
            {menuItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="flex items-center space-x-3 px-3 py-2.5 text-gray-700 rounded-lg hover:bg-secondary/20 hover:text-primary transition-all duration-200 text-sm"
              >
                <item.icon className="w-5 h-5" />
                <span className="font-medium">{item.label}</span>
              </Link>
            ))}
          </nav>

          {/* Footer */}
          <div className="p-4 border-t border-gray-200 space-y-1">
            <Link
              href="/admin/faq"
              className="flex items-center space-x-3 px-3 py-2.5 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm"
            >
              <HelpCircle className="w-5 h-5" />
              <span className="font-medium">Mosow SaaS FAQ</span>
            </Link>

            <form action={handleLogout}>
              <button
                type="submit"
                className="w-full flex items-center space-x-3 px-3 py-2.5 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm"
              >
                <LogOut className="w-5 h-5" />
                <span className="font-medium">Sair</span>
              </button>
            </form>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto">
        <div className="p-8">
          {children}
        </div>
      </main>
    </div>
  )
}
