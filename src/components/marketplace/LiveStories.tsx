'use client'

import Link from 'next/link'
import Image from 'next/image'
import { Play } from 'lucide-react'

/* 
  In a real scenario, this data would ideally be fetched server-side 
  or passed as props to this component.
*/
interface ActiveStore {
    id: string
    name: string
    slug: string
    logo_url: string
    is_live: boolean
}

interface LiveStoriesProps {
    stores: ActiveStore[]
}

export function LiveStories({ stores }: LiveStoriesProps) {
    if (stores.length === 0) return null

    return (
        <div className="w-full overflow-x-auto pb-4 pt-2 scrollbar-hide">
            <div className="flex gap-4 px-1">
                {stores.map((store) => (
                    <Link
                        key={store.id}
                        href={`/loja/${store.slug}/live`}
                        className="flex flex-col items-center gap-2 group flex-shrink-0 cursor-pointer"
                    >
                        {/* Avatar Circle with Live Ring */}
                        <div className={`relative p-[3px] rounded-full ${store.is_live ? 'bg-gradient-to-tr from-yellow-400 via-red-500 to-purple-600 animate-pulse-slow' : 'bg-gray-200'}`}>
                            <div className="w-16 h-16 md:w-20 md:h-20 rounded-full border-2 border-white bg-gray-100 overflow-hidden relative group-hover:scale-95 transition-transform duration-200">
                                {store.logo_url ? (
                                    <Image
                                        src={store.logo_url}
                                        alt={store.name}
                                        fill
                                        className="object-cover"
                                    />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center text-xs text-gray-400 font-bold bg-white">
                                        {store.name.substring(0, 2).toUpperCase()}
                                    </div>
                                )}
                            </div>

                            {/* Live Badge */}
                            {store.is_live && (
                                <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 bg-yellow-400 text-black text-[9px] font-bold px-3 py-1 rounded-full shadow-md border-2 border-white flex items-center gap-1 animate-pulse z-20">
                                    <Play className="w-2 h-2 fill-black" />
                                    AO VIVO
                                </div>
                            )}
                        </div>

                        <span className="text-xs font-medium text-gray-700 max-w-[80px] truncate text-center group-hover:text-blue-600 transition-colors">
                            {store.name}
                        </span>
                    </Link>
                ))}
            </div>
        </div>
    )
}
