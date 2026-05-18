const fs = require('fs');

const base = 'http://localhost:3000';

async function run() {
  try {
    console.log('Logging in...')
    const loginRes = await fetch(`${base}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@marketplace.com', password: 'admin123' }),
      redirect: 'manual'
    });

    const loginText = await loginRes.text();
    console.log('Login status', loginRes.status);
    console.log('Login body:', loginText);

    const setCookie = loginRes.headers.get('set-cookie') || loginRes.headers.get('Set-Cookie');
    console.log('Set-Cookie header:', setCookie);

    const cookieHeader = setCookie ? setCookie.split(';')[0] : '';

    console.log('\nFetching products...');
    const prodRes = await fetch(`${base}/api/seller/products`, { headers: { Cookie: cookieHeader } });
    const prodJson = await prodRes.text();
    console.log('Products status', prodRes.status);
    fs.writeFileSync('products.json', prodJson);
    console.log('Products saved to products.json');

    if (prodRes.status === 200) {
      const products = JSON.parse(prodJson);
      if (products.length > 0) {
        const product = products[0];
        console.log('Using product', product.id, product.title, product.price);

        console.log('Creating customer...');
        const custRes = await fetch(`${base}/api/seller/customers`, { method: 'POST', headers: { 'Content-Type': 'application/json', Cookie: cookieHeader }, body: JSON.stringify({ full_name: 'Smoke Test Customer', email: 'smoketest@example.com', phone: '999999999' }) });
        const custJson = await custRes.text();
        console.log('Create customer status', custRes.status, custJson);
        fs.writeFileSync('customer.json', custJson);

        if (custRes.status === 200) {
          const cust = JSON.parse(custJson);
          const items = [{ product_id: product.id, quantity: 1, unit_price: product.price, total_price: product.price }];
          const orderBody = { customer_id: cust.id, items, total_amount: product.price, discount_amount: 0, payment_method: 'cash' };
          console.log('Creating order...');
          const orderRes = await fetch(`${base}/api/seller/orders`, { method: 'POST', headers: { 'Content-Type': 'application/json', Cookie: cookieHeader }, body: JSON.stringify(orderBody) });
          const orderJson = await orderRes.text();
          console.log('Create order status', orderRes.status, orderJson);
          fs.writeFileSync('order.json', orderJson);
        } else {
          console.log('Failed to create customer; cannot create order.');
        }
      } else {
        console.log('No products available for the logged user.');
      }
    } else {
      console.log('Failed to fetch products (status', prodRes.status, ')');
    }
  } catch (err) {
    console.error('Error during smoke run:', err);
  }
}

run();
