import { Truck, ShieldCheck, RefreshCw, Headphones } from 'lucide-react'

const BADGES = [
  {
    icon: Truck,
    label: 'Frete Grátis',
    sub: 'Compras acima de R$149',
    color: 'text-emerald-600',
    bg: 'bg-emerald-50',
    border: 'border-emerald-100',
  },
  {
    icon: ShieldCheck,
    label: 'Compra Segura',
    sub: 'Dados protegidos com SSL',
    color: 'text-blue-600',
    bg: 'bg-blue-50',
    border: 'border-blue-100',
  },
  {
    icon: RefreshCw,
    label: 'Troca Fácil',
    sub: 'Até 7 dias após a entrega',
    color: 'text-violet-600',
    bg: 'bg-violet-50',
    border: 'border-violet-100',
  },
  {
    icon: Headphones,
    label: 'Suporte',
    sub: 'Atendimento via WhatsApp',
    color: 'text-amber-600',
    bg: 'bg-amber-50',
    border: 'border-amber-100',
  },
]

export function TrustBadges() {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
      {BADGES.map(({ icon: Icon, label, sub, color, bg, border }) => (
        <div
          key={label}
          className={`${bg} ${border} border rounded-2xl p-4 md:p-5 flex items-center gap-3 md:gap-4`}
        >
          <div className={`${color} flex-shrink-0`}>
            <Icon className="w-7 h-7 md:w-8 md:h-8" />
          </div>
          <div>
            <p className="text-sm md:text-base font-bold text-gray-900 leading-tight">{label}</p>
            <p className="text-xs text-gray-500 leading-tight mt-0.5 hidden md:block">{sub}</p>
          </div>
        </div>
      ))}
    </div>
  )
}
