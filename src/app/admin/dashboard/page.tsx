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
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 font-heading">Dashboard Administrativo</h1>
          <p className="text-gray-500 mt-1">Visão geral da plataforma e métricas principais</p>
        </div>
        <div className="flex items-center space-x-2">
          <button className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50">
            7 dias
          </button>
          <button className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50">
            15 dias
          </button>
          <button className="px-4 py-2 text-sm font-medium text-primary-foreground bg-primary border border-primary rounded-lg hover:bg-primary/90">
            30 dias
          </button>
          <button className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50">
            90 dias
          </button>
          <button className="px-4 py-2 text-sm font-medium text-secondary-foreground bg-secondary rounded-lg hover:bg-secondary/90 ml-2">
            Verificar Alertas
          </button>
        </div>
      </div>

      {/* Stats Grid - 4 columns x 2 rows */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {dashboardStats.map((stat, index) => (
          <Card key={index} className="border-0 shadow-sm">
            <CardContent className="p-6">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-600 mb-2">{stat.title}</p>
                  <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                  {stat.change && (
                    <p className={`text-xs mt-2 ${stat.changePositive ? 'text-green-600' : 'text-red-600'}`}>
                      {stat.change}
                    </p>
                  )}
                </div>
                <div className={`p-3 rounded-lg ${stat.lightColor}`}>
                  <stat.icon className={`w-6 h-6 ${stat.iconColor}`} />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Charts Placeholder */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Pedidos Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Pedidos da Última Semana</CardTitle>
            <CardDescription>Gráfico em desenvolvimento</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] flex items-center justify-center bg-gray-50 rounded-lg">
              <div className="text-center text-gray-500">
                <BarChart3 className="w-12 h-12 mx-auto mb-2 text-gray-400" />
                <p className="text-sm">Gráfico de pedidos será implementado</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Vendas Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Vendas da Última Semana</CardTitle>
            <CardDescription>Gráfico em desenvolvimento</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] flex items-center justify-center bg-gray-50 rounded-lg">
              <div className="text-center text-gray-500">
                <TrendingUp className="w-12 h-12 mx-auto mb-2 text-gray-400" />
                <p className="text-sm">Gráfico de vendas será implementado</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
