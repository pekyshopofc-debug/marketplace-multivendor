import { NextResponse } from 'next/server'
import getDb from '@/lib/db'

// Helper to calculate distance in KM between two coordinates (Haversine formula)
function getDistanceFromLatLonInKm(lat1: number, lon1: number, lat2: number, lon2: number) {
    var R = 6371; // Radius of the earth in km
    var dLat = deg2rad(lat2 - lat1);  // deg2rad below
    var dLon = deg2rad(lon2 - lon1);
    var a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) *
        Math.sin(dLon / 2) * Math.sin(dLon / 2)
        ;
    var c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    var d = R * c; // Distance in km
    return d;
}

function deg2rad(deg: number) {
    return deg * (Math.PI / 180)
}

// Function to get coordinates from BrasilAPI
async function getCoordinatesFromCEP(cep: string): Promise<{ lat: number, lng: number } | null> {
    try {
        const cleanCep = cep.replace(/\D/g, '')
        const res = await fetch(`https://brasilapi.com.br/api/cep/v2/${cleanCep}`)

        if (!res.ok) return null

        const data = await res.json()

        if (data.location && data.location.coordinates) {
            return {
                lat: parseFloat(data.location.coordinates.latitude),
                lng: parseFloat(data.location.coordinates.longitude)
            }
        }
        return null
    } catch (error) {
        console.error('Error fetching CEP coordinates:', error)
        return null
    }
}

export async function POST(request: Request) {
    try {
        const body = await request.json()
        const { destination_cep, items } = body

        if (!destination_cep || !items || !Array.isArray(items)) {
            return NextResponse.json({ error: 'Invalid request' }, { status: 400 })
        }

        const db = getDb()

        // Group items by store
        const itemsByStore: Record<string, any[]> = {}
        items.forEach((item: any) => {
            if (!itemsByStore[item.store_id]) itemsByStore[item.store_id] = []
            itemsByStore[item.store_id].push(item)
        })

        const shippingResults: Record<string, any> = {}

        // Get Destination Coordinates once
        const destCoords = await getCoordinatesFromCEP(destination_cep)

        // Calculate for each store
        for (const storeId of Object.keys(itemsByStore)) {
            const storeSettings = db.prepare('SELECT * FROM shipping_settings WHERE store_id = ?').get(storeId) as any

            // Default response structure
            shippingResults[storeId] = {
                options: [],
                error: null
            }

            if (!storeSettings) continue

            // 1. LOCAL DELIVERY CALCULATION
            if (storeSettings.local_delivery_active) {
                // Ideally we should get store CEP from 'stores' table.
                // For MVP we can assume the store has a 'cep' field or we fetch it from settings if we added it there.
                // Assuming we can get it from somewhere. Let's try to get from store record.
                const store = db.prepare('SELECT * FROM stores WHERE id = ?').get(storeId) as any
                const originCep = store?.address_zipcode || "74000000" // Fallback to Goiania Central if not set

                // Get Store Coordinates
                // Optimization: In production content, cache this in DB column 'lat'/'lng'
                const originCoords = await getCoordinatesFromCEP(originCep)

                if (destCoords && originCoords) {
                    // Calculate linear distance
                    const rawDistance = getDistanceFromLatLonInKm(originCoords.lat, originCoords.lng, destCoords.lat, destCoords.lng)

                    // Add 30% safety margin for street routes
                    const distanceKm = parseFloat((rawDistance * 1.30).toFixed(1))

                    console.log(`[Shipping] Store ${storeId} -> Client ${destination_cep}: ${distanceKm}km (Raw: ${rawDistance.toFixed(1)}km)`)

                    let price = storeSettings.local_base_price

                    // Calculate extra KM price if applicable
                    if (distanceKm > storeSettings.local_base_km) {
                        const extraKm = distanceKm - storeSettings.local_base_km
                        price += extraKm * storeSettings.local_price_per_km
                    }

                    // Free shipping check
                    const subtotal = itemsByStore[storeId].reduce((acc: number, item: any) => acc + (item.price * item.quantity), 0)
                    if (storeSettings.free_shipping_threshold && subtotal >= storeSettings.free_shipping_threshold) {
                        price = 0
                    }

                    // Only show Local Delivery if within a reasonable max distance (e.g. 50km)
                    // or if the calculated price is reasonable.
                    // Let's assume 30km max radius for motorbike.
                    if (distanceKm <= 30) {
                        shippingResults[storeId].options.push({
                            type: 'local',
                            name: 'Entrega Local (Motoboy/Uber)',
                            service_name: 'Motoboy',
                            price: parseFloat(price.toFixed(2)),
                            days: 1, // Same day
                            description: `Distância estimada: ${distanceKm}km`
                        })
                    }
                }
            }

            // 2. NATIONAL DELIVERY (Melhor Envio)
            if (storeSettings.national_delivery_active && storeSettings.melhor_envio_token) {
                // Here we would call Melhor Envio API
                // POST /api/v2/me/shipment/calculate

                // MOCKING the response for MVP to avoid external API failure without valid token
                shippingResults[storeId].options.push({
                    type: 'national',
                    name: 'SEDEX (Correios)',
                    service_name: 'SEDEX',
                    price: 25.50,
                    days: 3,
                    description: 'Entrega rápida'
                })
                shippingResults[storeId].options.push({
                    type: 'national',
                    name: 'PAC (Correios)',
                    service_name: 'PAC',
                    price: 18.90,
                    days: 7,
                    description: 'Econômica'
                })
            }
        }

        return NextResponse.json(shippingResults)

    } catch (error) {
        console.error('Shipping calculation error:', error)
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
    }
}
