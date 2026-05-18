'use client'

import Link from 'next/link'
import Image from 'next/image'
import { ArrowRight, MapPin, ShoppingBag } from 'lucide-react'
import { storeCanonicalUrl } from '@/lib/tenant'

interface StoreData {
  id: string
  name: string
  slug: string
  description?: string
  logo_url?: string
  banner_url?: string
  address_city?: string
  address_state?: string
  total_sales?: number
}

// Fallback banner images per slug (Unsplash fashion)
const FALLBACK_BANNERS: Record<string, string> = {
  'para-elas-closet': 'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?w=400&q=80',
  'veridico':         'https://images.unsplash.com/photo-1539008835657-9e8e9680c956?w=400&q=80',
  'larissa':          'https://images.unsplash.com/photo-1548681528-6a5c45b66b42?w=400&q=80',
  'agapman':          'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&q=80',
  'marca-da-fe':      'https://images.unsplash.com/photo-1564257631407-4deb1f99d992?w=400&q=80',
}

// Brand-safe gradient fallbacks (no purple)
const GRADIENTS = [
  'from-rose-600 to-pink-500',
  'from-amber-600 to-orange-500',
  'from-emerald-700 to-green-600',
  'from-sky-600 to-cyan-500',
  'from-teal-700 to-emerald-600',
]

const BADGE_COLORS = [
  'bg-rose-100 text-rose-700',
  'bg-amber-100 text-amber-700',
  'bg-emerald-100 text-emerald-700',
  'bg-sky-100 text-sky-700',
  'bg-teal-100 text-teal-700',
]

export function FeaturedStores({ stores }: { stores: StoreData[] }) {
  if (!stores || stores.length === 0) return null

  return (
    <section className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
      {/* Header — brand green */}
      <div className="bg-gradient-to-r from-[#2E7D32] to-[#43A047] px-5 py-3 flex items-center justify-between">
        <div>
          <h2 className="text-sm md:text-base font-bold text-white uppercase tracking-wide">
            Lojas em Destaque
          </h2>
          <p className="text-[11px] text-green-200">Parceiros de Goiânia</p>
        </div>
        <Link
          href="/lojas"
          className="text-xs font-semibold text-[#FFC107] hover:text-amber-300 transition-colors hidden md:block"
        >
          Ver todas →
        </Link>
      </div>

      {/* Store cards */}
      <div
        className="flex gap-4 overflow-x-auto px-4 py-4"
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
      >
        {stores.map((store, i) => {
          const url = storeCanonicalUrl(store.slug)
          const bannerSrc = store.banner_url ?? FALLBACK_BANNERS[store.slug]
          const hasBanner = !!bannerSrc

          return (
            <Link
              key={store.id}
              href={url}
              className="min-w-[175px] md:min-w-[200px] flex-shrink-0 bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-lg hover:-translate-y-1 overflow-hidden group transition-all duration-300"
            >
              {/* Banner */}
              <div className={`relative h-[100px] ${!hasBanner ? `bg-gradient-to-br ${GRADIENTS[i % GRADIENTS.length]}` : ''}`}>
                {hasBanner ? (
                  <Image
                    src={bannerSrc!}
                    alt={store.name}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <ShoppingBag className="w-10 h-10 text-white/60" />
                  </div>
                )}
                {/* Dark overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />

                {/* Store name on banner */}
                <div className="absolute bottom-2 left-3 right-3">
                  <p className="text-white font-bold text-sm leading-tight drop-shadow line-clamp-1">
                    {store.name}
                  </p>
                </div>
              </div>

              {/* Body */}
              <div className="p-3">
                {(store.address_city || store.address_state) && (
                  <div className="flex items-center gap-1 text-[10px] text-gray-400 mb-2">
                    <MapPin className="w-3 h-3 flex-shrink-0" />
                    <span>{[store.address_city, store.address_state].filter(Boolean).join(' — ')}</span>
                  </div>
                )}

                <p className="text-[11px] text-gray-500 leading-relaxed line-clamp-2 min-h-[2rem] mb-3">
                  {store.description ?? 'Loja parceira PekyShop'}
                </p>

                <div className={`inline-flex items-center gap-1.5 text-[10px] font-bold px-2 py-1 rounded-full ${BADGE_COLORS[i % BADGE_COLORS.length]}`}>
                  Ver loja
                  <ArrowRight className="w-3 h-3" />
                </div>
              </div>
            </Link>
          )
        })}
      </div>

      <div className="px-4 pb-4 md:hidden">
        <Link
          href="/lojas"
          className="flex items-center justify-center gap-2 text-xs font-semibold text-[#FFC107]"
        >
          Ver todas as lojas <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </section>
  )
}
