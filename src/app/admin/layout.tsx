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
    <div className="flex h-screen bg-[#FDFDFD]">
      {/* Sidebar */}
      {/* Sidebar - Dark Forest Theme */}
      <aside className="w-64 bg-[#1B3326] border-r border-[#2E4F3E] flex flex-col shadow-xl z-20">
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="p-6 border-b border-[#2E4F3E]/50">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-emerald-700 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-900/50">
                <Store className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-white font-heading tracking-tight">PekyShop</h1>
                <p className="text-xs text-emerald-200/80 font-medium tracking-wide">Command Center</p>
              </div>
            </div>
          </div>

          {/* Menu */}
          <nav className="flex-1 p-4 space-y-1.5 overflow-y-auto custom-scrollbar">
            {menuItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="group flex items-center space-x-3 px-3 py-3 text-emerald-100/70 rounded-xl hover:bg-white/5 hover:text-white transition-all duration-200 text-sm font-medium relative overflow-hidden"
              >
                <div className="absolute left-0 top-0 bottom-0 w-1 bg-amber-400 opacity-0 group-hover:opacity-100 transition-opacity rounded-r-full" />
                <item.icon className="w-5 h-5 group-hover:text-amber-400 transition-colors" />
                <span className="group-hover:translate-x-1 transition-transform">{item.label}</span>
              </Link>
            ))}
          </nav>

          {/* Footer */}
          <div className="p-4 border-t border-[#2E4F3E]/50 space-y-2 bg-[#15291E]">
            <Link
              href="/admin/faq"
              className="flex items-center space-x-3 px-3 py-2.5 text-emerald-200/60 rounded-lg hover:bg-white/5 hover:text-white transition-colors text-sm"
            >
              <HelpCircle className="w-5 h-5" />
              <span className="font-medium">Ajuda & Suporte</span>
            </Link>

            <form action={handleLogout}>
              <button
                type="submit"
                className="w-full flex items-center space-x-3 px-3 py-2.5 text-red-300/80 rounded-lg hover:bg-red-500/10 hover:text-red-200 transition-colors text-sm"
              >
                <LogOut className="w-5 h-5" />
                <span className="font-medium">Desconectar</span>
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
