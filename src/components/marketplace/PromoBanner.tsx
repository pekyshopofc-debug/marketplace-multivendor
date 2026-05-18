import Link from 'next/link'
import { Tag, Truck, Zap } from 'lucide-react'

export function PromoBanner() {
  return (
    <div className="w-full bg-gradient-to-r from-[#1B5E20] via-[#2E7D32] to-[#388E3C] text-white text-xs py-2 overflow-hidden">
      <div className="flex items-center gap-0 animate-marquee whitespace-nowrap">
        {[...Array(4)].map((_, i) => (
          <span key={i} className="flex items-center gap-8 px-8">
            <span className="flex items-center gap-1.5">
              <Truck className="w-3.5 h-3.5 flex-shrink-0" />
              Frete grátis em compras acima de R$149
            </span>
            <span className="flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 flex-shrink-0 fill-[#FFC107] text-[#FFC107]" />
              Novidades das lojas de Goiânia toda semana
            </span>
            <span className="flex items-center gap-1.5">
              <Tag className="w-3.5 h-3.5 flex-shrink-0 text-[#FFC107]" />
              Conectando histórias · Criando oportunidades
            </span>
            <span className="text-[#FFC107] font-semibold">✦</span>
          </span>
        ))}
      </div>
    </div>
  )
}
