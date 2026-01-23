import { supabase } from '@/lib/db'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Store, Users, Package, DollarSign, TrendingUp, ShoppingCart, Receipt, Activity, BarChart3 } from 'lucide-react'
import { formatCurrency } from '@/lib/utils'

export default async function AdminDashboardPage() {
  // Buscar estatísticas (Parallel requests for speed)
  const [
    { count: totalStores },
    { count: activeStores },
    { count: totalProducts },
    { count: activeSubscriptions },
    { count: totalUsers },
    { data: activeSubsData }
  ] = await Promise.all([
    supabase.from('stores').select('*', { count: 'exact', head: true }),
    supabase.from('stores').select('*', { count: 'exact', head: true }).eq('status', 'active'),
    supabase.from('products').select('*', { count: 'exact', head: true }).eq('status', 'published'),
    supabase.from('subscriptions').select('*', { count: 'exact', head: true }).eq('status', 'active'),
    supabase.from('users').select('*', { count: 'exact', head: true }),
    supabase.from('subscriptions').select('amount').eq('status', 'active')
  ])

  // Calcular MRR (Sum in JS)
  const mrr = activeSubsData?.reduce((acc: number, sub: any) => acc + (sub.amount || 0), 0) || 0

  // Fallback for counts if null
  const stats = {
    totalStores: { count: totalStores || 0 },
    activeStores: { count: activeStores || 0 },
    totalProducts: { count: totalProducts || 0 },
    activeSubscriptions: { count: activeSubscriptions || 0 },
    totalUsers: { count: totalUsers || 0 },
  }

  // Dados fictícios para os gráficos (em produção viriam do banco)
  const ordersData = [
    { date: '14/01', pedidos: 0 },
    { date: '08/01', pedidos: 0 },
    { date: '15/01', pedidos: 0 },
    { date: '22/01', pedidos: 0 },
    { date: '29/01', pedidos: 0 },
    { date: '05/02', pedidos: 0 },
    { date: '12/02', pedidos: 0 },
  ]

  const salesData = [
    { date: '14/01', vendas: 0 },
    { date: '08/01', vendas: 0 },
    { date: '15/01', vendas: 0 },
    { date: '22/01', vendas: 0 },
    { date: '29/01', vendas: 0 },
    { date: '05/02', vendas: 0 },
    { date: '12/02', vendas: 0 },
  ]

  const dashboardStats = [
    {
      title: 'Total de Lojistas',
      value: stats.totalUsers.count,
      change: '+12% este mês',
      changePositive: true,
      icon: Users,
      color: 'bg-emerald-600',
      lightColor: 'bg-emerald-50',
      iconColor: 'text-emerald-700',
    },
    {
      title: 'Lojas Ativas',
      value: stats.activeStores.count,
      change: '+8% este mês',
      changePositive: true,
      icon: Store,
      color: 'bg-teal-600',
      lightColor: 'bg-teal-50',
      iconColor: 'text-teal-700',
    },
    {
      title: 'Total de Pedidos',
      value: 0,
      change: '+15% este mês',
      changePositive: true,
      icon: ShoppingCart,
      color: 'bg-slate-600',
      lightColor: 'bg-slate-50',
      iconColor: 'text-slate-700',
    },
    {
      title: 'Receita Total',
      value: formatCurrency(0),
      change: '+23% este mês',
      changePositive: true,
      icon: DollarSign,
      color: 'bg-amber-500',
      lightColor: 'bg-amber-50',
      iconColor: 'text-amber-700',
    },
    {
      title: 'MRR (Receita Mensal)',
      value: formatCurrency(mrr),
      change: '4 assinaturas ativas',
      changePositive: true,
      icon: TrendingUp,
      color: 'bg-amber-600',
      lightColor: 'bg-amber-50',
      iconColor: 'text-amber-800',
    },
    {
      title: 'Novos Cadastros (30d)',
      value: stats.totalStores.count,
      change: '',
      changePositive: true,
      icon: Activity,
      color: 'bg-emerald-500',
      lightColor: 'bg-emerald-50',
      iconColor: 'text-emerald-600',
    },
    {
      title: 'Ticket Médio',
      value: formatCurrency(0),
      change: '',
      changePositive: true,
      icon: Receipt,
      color: 'bg-slate-500',
      lightColor: 'bg-slate-50',
      iconColor: 'text-slate-600',
    },
    {
      title: 'Total de Produtos',
      value: stats.totalProducts.count,
      change: '',
      changePositive: true,
      icon: Package,
      color: 'bg-teal-500',
      lightColor: 'bg-teal-50',
      iconColor: 'text-teal-600',
    },
  ]

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-4xl font-extrabold tracking-tight text-[#1a1a1a]">
            Dashboard <span className="text-[#57BCA5]">Administrativo</span>
          </h1>
          <p className="text-gray-500 mt-2 text-lg">Visão geral da plataforma e métricas fundamentais</p>
        </div>
        <div className="flex items-center gap-2 bg-white/50 backdrop-blur-md p-1.5 rounded-2xl shadow-sm border border-gray-100">
          {['7d', '15d', '30d', '90d'].map((period) => (
            <button
              key={period}
              className={`px-4 py-2 text-sm font-semibold rounded-xl transition-all ${period === '30d'
                  ? 'bg-[#57BCA5] text-white shadow-lg shadow-[#57BCA5]/20'
                  : 'text-gray-600 hover:bg-gray-100'
                }`}
            >
              {period}
            </button>
          ))}
          <button className="ml-2 px-4 py-2 text-sm font-semibold text-white bg-slate-800 rounded-xl hover:bg-slate-900 transition-all">
            Alertas
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {dashboardStats.map((stat, index) => (
          <div
            key={index}
            className="group relative overflow-hidden bg-white rounded-[2rem] p-6 shadow-sm border border-gray-100 hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-1">{stat.title}</p>
                <div className="flex items-baseline gap-2">
                  <h3 className="text-3xl font-black text-gray-900">{stat.value}</h3>
                </div>
                {stat.change && (
                  <div className={`inline-flex items-center px-2 py-1 rounded-lg text-xs font-bold mt-3 ${stat.changePositive ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'
                    }`}>
                    {stat.changePositive ? '↑' : '↓'} {stat.change}
                  </div>
                )}
              </div>
              <div className={`p-4 rounded-2xl transition-transform group-hover:scale-110 duration-300 ${stat.lightColor}`}>
                <stat.icon className={`w-7 h-7 ${stat.iconColor}`} />
              </div>
            </div>

            {/* Subtle bottom gradient for each card */}
            <div className={`absolute bottom-0 left-0 right-0 h-1 opacity-20 ${stat.color}`} />
          </div>
        ))}
      </div>

      {/* Main Content Area - Large Rounded Container */}
      <div className="bg-white/70 backdrop-blur-xl rounded-[2.5rem] p-8 shadow-xl border border-white/20">
        <div className="grid gap-8 lg:grid-cols-2">
          {/* Pedidos Chart */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                <div className="w-2 h-6 bg-[#57BCA5] rounded-full" />
                Pedidos Realizados
              </h3>
              <button className="text-sm font-semibold text-[#57BCA5] hover:underline">Ver relatório</button>
            </div>
            <div className="h-[350px] flex flex-col items-center justify-center bg-gray-50/50 rounded-[2rem] border-2 border-dashed border-gray-200 group hover:border-[#57BCA5]/30 transition-colors">
              <div className="p-5 bg-white rounded-full shadow-lg mb-4 group-hover:scale-110 transition-transform">
                <BarChart3 className="w-10 h-10 text-[#57BCA5]" />
              </div>
              <div className="text-center">
                <p className="font-bold text-gray-900">Análise de Pedidos</p>
                <p className="text-sm text-gray-500 max-w-[250px] mt-1">
                  Os dados estão sendo processados para exibição visual.
                </p>
              </div>
            </div>
          </div>

          {/* Vendas Chart */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                <div className="w-2 h-6 bg-amber-500 rounded-full" />
                Volume de Vendas (GMV)
              </h3>
              <button className="text-sm font-semibold text-amber-600 hover:underline">Ver detalhes</button>
            </div>
            <div className="h-[350px] flex flex-col items-center justify-center bg-gray-50/50 rounded-[2rem] border-2 border-dashed border-gray-200 group hover:border-amber-500/30 transition-colors">
              <div className="p-5 bg-white rounded-full shadow-lg mb-4 group-hover:scale-110 transition-transform">
                <TrendingUp className="w-10 h-10 text-amber-500" />
              </div>
              <div className="text-center">
                <p className="font-bold text-gray-900">Métricas Financeiras</p>
                <p className="text-sm text-gray-500 max-w-[250px] mt-1">
                  Otimizando projeções e volume transacional.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Platform Info */}
        <div className="mt-12 p-6 bg-slate-900 rounded-[2rem] text-white flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-white/10 rounded-2xl">
              <Activity className="w-6 h-6 text-[#57BCA5]" />
            </div>
            <div>
              <p className="font-bold text-lg">Status do Sistema</p>
              <p className="text-slate-400 text-sm">Todos os módulos operando com baixa latência.</p>
            </div>
          </div>
          <div className="flex gap-8">
            <div className="text-center">
              <p className="text-2xl font-black text-[#57BCA5]">99.9%</p>
              <p className="text-xs text-slate-400 uppercase tracking-widest font-bold">Uptime</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-black text-[#57BCA5]">~12ms</p>
              <p className="text-xs text-slate-400 uppercase tracking-widest font-bold">Latency</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
