import { NextResponse } from 'next/server'
import { supabase } from '@/lib/db'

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

// Google Geocoding API Key
const GOOGLE_GEOCODING_API_KEY = process.env.GOOGLE_GEOCODING_API_KEY || 'AIzaSyDTv7GjGmn7ZUkUbdPQZD_uo6nRmc2xZl4';

// Get coordinates from CEP using Google Geocoding API
async function getCoordinatesFromCEP(cep: string): Promise<{ lat: number, lng: number } | null> {
    try {
        const cleanCep = cep.replace(/\D/g, '')
        const encodedAddress = encodeURIComponent(`${cleanCep}, Brasil`)
        const url = `https://maps.googleapis.com/maps/api/geocode/json?address=${encodedAddress}&key=${GOOGLE_GEOCODING_API_KEY}`

        console.log(`[Geocoding] Fetching coordinates for CEP ${cleanCep}`)

        const res = await fetch(url)
        if (!res.ok) {
            console.error('[Geocoding] Google API HTTP error:', res.status)
            return null
        }

        const data = await res.json()

        if (data.status === 'OK' && data.results && data.results.length > 0) {
            const location = data.results[0].geometry.location
            console.log(`[Geocoding] Found: ${data.results[0].formatted_address} -> ${location.lat}, ${location.lng}`)
            return { lat: location.lat, lng: location.lng }
        }

        console.error(`[Geocoding] Google returned status: ${data.status}`, data.error_message || '')
        return null
    } catch (error) {
        console.error('[Geocoding] Error:', error)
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
            // Fetch Shipping Settings and Store Data (CEP)
            const { data: storeSettings } = await supabase
                .from('shipping_settings')
                .select('*')
                .eq('store_id', storeId)
                .single();

            const { data: store } = await supabase
                .from('stores')
                .select('address_zipcode')
                .eq('id', storeId)
                .single();

            const originCep = store?.address_zipcode || "74000000"

            // Default response structure
            shippingResults[storeId] = {
                options: [],
                error: null
            }

            if (!storeSettings) continue

            // 1. LOCAL DELIVERY CALCULATION
            if (storeSettings.local_delivery_active) {
                // Get Store Coordinates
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

                    // Free shipping check (Local)
                    const subtotal = itemsByStore[storeId].reduce((acc: number, item: any) => acc + (item.price * item.quantity), 0)

                    // Check Legacy or New Column + Active Flag
                    const localThreshold = storeSettings.local_free_shipping_threshold || storeSettings.free_shipping_threshold

                    if (storeSettings.local_free_shipping_active && localThreshold && subtotal >= localThreshold) {
                        price = 0
                    }

                    // Only show Local Delivery if within max distance
                    const maxRadius = storeSettings.max_delivery_radius || 50
                    if (distanceKm <= maxRadius) {
                        shippingResults[storeId].options.push({
                            type: 'local',
                            name: price === 0 ? 'Entrega Local (Grátis)' : 'Entrega Local (Motoboy)',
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
                try {
                    const isSandbox = !!storeSettings.melhor_envio_sandbox;
                    const baseUrl = isSandbox
                        ? 'https://sandbox.melhorenvio.com.br'
                        : 'https://www.melhorenvio.com.br';

                    // Prepare items for calculation
                    // We need dimensions. If not present in product, we use defaults for a standard box.
                    const products = itemsByStore[storeId].map((item: any) => ({
                        id: item.id || item.product_id,
                        width: item.width || 11,
                        height: item.height || 11,
                        length: item.length || 11,
                        weight: item.weight || 0.3,
                        insurance_value: item.price || 50,
                        quantity: item.quantity || 1
                    }));

                    const payload = {
                        from: {
                            postal_code: originCep.replace(/\D/g, '')
                        },
                        to: {
                            postal_code: destination_cep.replace(/\D/g, '')
                        },
                        products: products
                    };

                    console.log(`[Shipping] Calling Melhor Envio for store ${storeId} (${isSandbox ? 'Sandbox' : 'Prod'})`);

                    const res = await fetch(`${baseUrl}/api/v2/me/shipment/calculate`, {
                        method: 'POST',
                        headers: {
                            'Accept': 'application/json',
                            'Content-Type': 'application/json',
                            'Authorization': `Bearer ${storeSettings.melhor_envio_token}`,
                            'User-Agent': `${storeSettings.melhor_envio_app_name || 'Marketplace'} (${storeSettings.melhor_envio_email || 'contato@marketplace.com'})`
                        },
                        body: JSON.stringify(payload)
                    });

                    if (res.ok) {
                        const options = await res.json();

                        // Calculate subtotal for National threshold check
                        const subtotal = itemsByStore[storeId].reduce((acc: number, item: any) => acc + (item.price * item.quantity), 0)
                        const nationalThreshold = storeSettings.national_free_shipping_threshold

                        // Parse options into our standard format
                        if (Array.isArray(options)) {
                            options.forEach((opt: any) => {
                                if (!opt.error) {
                                    let finalPrice = parseFloat(opt.price)
                                    let finalName = opt.name

                                    // Apply Free Shipping if applicable
                                    // Must be Active AND Threshold met
                                    if (storeSettings.national_free_shipping_active && nationalThreshold && subtotal >= nationalThreshold) {
                                        finalPrice = 0
                                        finalName = `${opt.name} (Grátis)`
                                    }

                                    shippingResults[storeId].options.push({
                                        type: 'national',
                                        name: finalName,
                                        service_name: opt.company.name,
                                        service_id: opt.id,
                                        price: finalPrice,
                                        days: opt.delivery_range.max,
                                        description: `Entrega via ${opt.company.name}`
                                    });
                                }
                            });
                        }
                    } else {
                        const errData = await res.json().catch(() => ({}));
                        console.error(`[Shipping] Melhor Envio API Error:`, res.status, errData);
                        shippingResults[storeId].error = 'Falha ao conectar com Melhor Envio';
                    }
                } catch (err) {
                    console.error(`[Shipping] Melhor Envio integration error:`, err);
                    shippingResults[storeId].error = 'Erro na integração de frete nacional';
                }
            }

            // 3. COMBINE WITH SELLER (Combinar com Vendedor)
            if (storeSettings.combine_delivery_active) {
                shippingResults[storeId].options.push({
                    type: 'combine',
                    name: 'Combinar com a Loja',
                    service_name: 'Combinar com a Loja',
                    service_id: 'combine',
                    price: 0,
                    days: 0,
                    description: 'Combine a entrega/retirada via WhatsApp após a compra'
                })
            }
        }

        return NextResponse.json(shippingResults)

    } catch (error) {
        console.error('Shipping calculation error:', error)
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
    }
}
