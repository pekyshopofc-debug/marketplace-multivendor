'use client'

import React from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { ShoppingBag } from 'lucide-react'

interface DesktopTrendingGridProps {
    products: any[]
}

export function DesktopTrendingGrid({ products }: DesktopTrendingGridProps) {
    // We need at least 5 products to fill the grid (1 big, 4 small)
    const mainProduct = products[0]
    const gridProducts = products.slice(1, 5)

    if (!mainProduct) return null

    return (
        <div className="container mx-auto px-6 mb-20">
            <h2 className="text-2xl font-bold text-[#1a1a1a] mb-8">Destaques</h2>

            <div className="grid grid-cols-10 gap-6 h-[600px]">
                {/* Main Feature Card (Left Column) - Takes 4 cols */}
                <div className="col-span-4 h-full">
                    <div className="bg-white rounded-[2.5rem] p-4 h-full shadow-[0_20px_50px_rgb(0,0,0,0.1)] hover:shadow-[0_20px_60px_rgb(0,0,0,0.15)] hover:-translate-y-1 transition-all duration-300 relative group border border-gray-100/50">
                        <Link href={`/bg/${mainProduct.id}`} className="block w-full h-[85%] relative rounded-[2rem] overflow-hidden bg-gray-50">
                            {mainProduct.image_url ? (
                                <Image
                                    src={mainProduct.image_url}
                                    alt={mainProduct.title}
                                    fill
                                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                                />
                            ) : (
                                <div className="w-full h-full flex items-center justify-center text-gray-300">
                                    <ShoppingBag className="w-12 h-12" />
                                </div>
                            )}

                            {/* Floating Action Button */}
                            <button className="absolute bottom-5 right-5 w-14 h-14 rounded-full bg-[#57BCA5] text-white flex items-center justify-center shadow-xl hover:bg-[#4aa892] transition-colors z-10 hover:scale-110">
                                <ShoppingBag className="w-6 h-6" />
                            </button>
                        </Link>

                        <div className="mt-5 px-3">
                            <h3 className="text-lg font-bold text-gray-800 tracking-tight">{mainProduct.title}</h3>
                            <p className="text-2xl font-extrabold text-[#1a1a1a] mt-1">
                                {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(mainProduct.price)}
                            </p>
                            <div className="flex gap-2 mt-3">
                                {/* Fake Color Swatches */}
                                <div className="w-5 h-5 rounded-full bg-[#A5D6A7] ring-2 ring-white shadow-sm cursor-pointer hover:scale-110 transition-transform"></div>
                                <div className="w-5 h-5 rounded-full bg-[#90CAF9] ring-2 ring-white shadow-sm cursor-pointer hover:scale-110 transition-transform"></div>
                                <div className="w-5 h-5 rounded-full bg-[#FFCC80] ring-2 ring-white shadow-sm cursor-pointer hover:scale-110 transition-transform"></div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Grid Items (Right Column) - Takes 6 cols, 2x2 grid */}
                <div className="col-span-6 grid grid-cols-2 gap-6 h-full">
                    {gridProducts.map((product) => (
                        <div key={product.id} className="bg-white rounded-[2.5rem] p-3 h-full shadow-[0_10px_40px_rgb(0,0,0,0.08)] hover:shadow-[0_20px_50px_rgb(0,0,0,0.12)] hover:-translate-y-1 transition-all duration-300 relative group border border-gray-100/50">
                            <Link href={`/bg/${product.id}`} className="block w-full h-[72%] relative rounded-[2rem] overflow-hidden bg-gray-50 mb-3">
                                {product.image_url ? (
                                    <Image
                                        src={product.image_url}
                                        alt={product.title}
                                        fill
                                        className="object-cover transition-transform duration-700 group-hover:scale-105"
                                    />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center text-gray-300">
                                        <ShoppingBag className="w-8 h-8" />
                                    </div>
                                )}

                                {/* Floating Action Button */}
                                <button className="absolute bottom-3 right-3 w-10 h-10 rounded-full bg-[#57BCA5] text-white flex items-center justify-center shadow-lg hover:bg-[#4aa892] transition-colors z-10 hover:scale-110">
                                    <ShoppingBag className="w-5 h-5" />
                                </button>
                            </Link>

                            <div className="px-3">
                                <h3 className="text-sm font-semibold text-gray-700 line-clamp-1 mb-1">{product.title}</h3>
                                <p className="text-xl font-bold text-[#1a1a1a]">
                                    {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(product.price)}
                                </p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    )
}
