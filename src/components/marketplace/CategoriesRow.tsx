'use client'

import Link from 'next/link'

interface Category {
  id: string
  name: string
  slug: string
}

const ICONS: Record<string, string> = {
  'Moda': '👗',
  'Eletrônicos': '📱',
  'Casa e Decoração': '🏠',
  'Esportes': '⚽',
  'Beleza': '💄',
  'Livros': '📚',
  'Brinquedos': '🧸',
  'Alimentos': '🍎',
  'Alimentação': '🍎',
}

// Brand-safe palette — zero roxo/violeta
const GRADIENTS = [
  'from-rose-500 to-pink-400',
  'from-orange-500 to-amber-400',
  'from-emerald-600 to-green-500',
  'from-sky-500 to-cyan-400',
  'from-red-600 to-rose-500',
  'from-teal-600 to-emerald-500',
  'from-amber-600 to-yellow-500',
  'from-green-700 to-emerald-600',
]

export function CategoriesRow({ categories }: { categories: Category[] }) {
  if (!categories || categories.length === 0) return null

  return (
    <section className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
      {/* Section header — brand green */}
      <div className="bg-gradient-to-r from-[#2E7D32] to-[#43A047] px-5 py-3 flex items-center justify-between">
        <h2 className="text-sm md:text-base font-bold text-white tracking-wide uppercase">
          Comprar por categoria
        </h2>
        <Link
          href="/lojas"
          className="text-xs font-semibold text-[#FFC107] hover:text-amber-300 transition-colors"
        >
          Ver todas →
        </Link>
      </div>

      {/* Icons strip */}
      <div
        className="flex gap-4 md:gap-5 overflow-x-auto px-5 py-4"
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
      >
        {categories.map((cat, i) => (
          <Link
            key={cat.id}
            href={`/search?categoria=${cat.slug}`}
            className="flex flex-col items-center gap-2 flex-shrink-0 group min-w-[60px] md:min-w-[72px]"
          >
            <div
              className={`
                w-14 h-14 md:w-16 md:h-16 rounded-xl
                bg-gradient-to-br ${GRADIENTS[i % GRADIENTS.length]}
                flex items-center justify-center
                shadow group-hover:scale-110 group-hover:shadow-lg
                transition-all duration-200
              `}
            >
              <span className="text-xl md:text-2xl select-none">
                {ICONS[cat.name] ?? '🛍️'}
              </span>
            </div>
            <span className="text-[10px] md:text-xs font-medium text-gray-700 text-center leading-tight">
              {cat.name}
            </span>
          </Link>
        ))}

        <Link
          href="/lojas"
          className="flex flex-col items-center gap-2 flex-shrink-0 group min-w-[60px] md:min-w-[72px]"
        >
          <div className="w-14 h-14 md:w-16 md:h-16 rounded-xl bg-gradient-to-br from-gray-300 to-gray-400 flex items-center justify-center shadow group-hover:scale-110 transition-all duration-200">
            <span className="text-xl md:text-2xl select-none">🛒</span>
          </div>
          <span className="text-[10px] md:text-xs font-medium text-gray-700 text-center leading-tight">
            Ver Todas
          </span>
        </Link>
      </div>
    </section>
  )
}
