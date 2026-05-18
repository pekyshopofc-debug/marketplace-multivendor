const GOOGLE_API_KEY = 'AIzaSyDTv7GjGmn7ZUkUbdPQZD_uo6nRmc2xZl4';

async function testGeocode() {
    const cep = '74496344';
    const url = `https://maps.googleapis.com/maps/api/geocode/json?address=${cep},Brasil&key=${GOOGLE_API_KEY}`;

    console.log('🔍 Testando Google Geocoding API...');
    console.log('CEP:', cep);

    const res = await fetch(url);
    const data = await res.json();

    console.log('\nStatus:', data.status);

    if (data.status === 'OK' && data.results?.length > 0) {
        const result = data.results[0];
        console.log('✅ Endereço encontrado:', result.formatted_address);
        console.log('📍 Coordenadas:', result.geometry.location.lat, ',', result.geometry.location.lng);
    } else {
        console.log('❌ Erro:', data.error_message || data.status);
    }
}

testGeocode();
