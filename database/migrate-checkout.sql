-- Adicionar coluna de API Key do Asaas na tabela stores
ALTER TABLE stores ADD COLUMN IF NOT EXISTS asaas_api_key TEXT;

-- Tabela de Pedidos
CREATE TABLE IF NOT EXISTS orders (
    id TEXT PRIMARY KEY,
    store_id TEXT NOT NULL REFERENCES stores(id),
    customer_name TEXT NOT NULL,
    customer_email TEXT,
    customer_phone TEXT,
    customer_document TEXT,
    
    -- Endereço
    address_street TEXT,
    address_number TEXT,
    address_complement TEXT,
    address_neighborhood TEXT,
    address_city TEXT,
    address_state TEXT,
    address_zipcode TEXT,
    
    -- Valores
    items_total DECIMAL(10,2) NOT NULL,
    shipping_cost DECIMAL(10,2) DEFAULT 0,
    grand_total DECIMAL(10,2) NOT NULL,
    
    -- Status e Pagamento
    payment_method TEXT NOT NULL, -- 'whatsapp', 'online_card', 'online_pix'
    payment_status TEXT DEFAULT 'pending', -- 'pending', 'paid', 'failed', 'refunded'
    payment_link TEXT,
    transaction_id TEXT, -- ID no Asaas/Gateway
    
    -- Entrega
    delivery_method TEXT,
    delivery_status TEXT DEFAULT 'pending', -- 'pending', 'processing', 'shipped', 'delivered', 'canceled'
    tracking_code TEXT,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Índices para orders
CREATE INDEX IF NOT EXISTS idx_orders_store_id ON orders(store_id);
CREATE INDEX IF NOT EXISTS idx_orders_customer_email ON orders(customer_email);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders(created_at);

-- Tabela de Itens do Pedido
CREATE TABLE IF NOT EXISTS order_items (
    id TEXT PRIMARY KEY,
    order_id TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    product_id TEXT REFERENCES products(id), -- Pode ser null se produto for deletado, mas mantemos o registro
    product_title TEXT NOT NULL, -- Cópia do título para histórico
    quantity INTEGER NOT NULL,
    unit_price DECIMAL(10,2) NOT NULL,
    total_price DECIMAL(10,2) NOT NULL,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Índice para order_items
CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON order_items(order_id);
