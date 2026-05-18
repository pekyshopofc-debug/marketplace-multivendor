import { z } from 'zod';

// Order Status Constants
export const ORDER_STATUSES = ['pending', 'processing', 'shipped', 'delivered', 'completed', 'cancelled'] as const;
export type OrderStatus = typeof ORDER_STATUSES[number];

// Product Validation Schema
export const ProductSchema = z.object({
    id: z.string().optional(),
    title: z.string().min(3, "O título deve ter pelo menos 3 caracteres"),
    description: z.string().optional(),
    price: z.number().min(0, "O preço deve ser maior ou igual a zero"),
    sku: z.string().nullable().optional(),
    code: z.string().nullable().optional(),
    barcode: z.string().nullable().optional(),
    category_id: z.string().nullable().optional(), // Can be string UUID or null
    stock_quantity: z.number().int().min(0).default(0),
    track_inventory: z.boolean().default(false),
    image_url: z.string().url().nullable().optional(),
});

// Order Status Update Schema
export const UpdateOrderStatusSchema = z.object({
    orderId: z.string().uuid("ID do pedido inválido"),
    delivery_status: z.enum(ORDER_STATUSES, {
        errorMap: () => ({ message: "Status de entrega inválido" })
    }),
});
