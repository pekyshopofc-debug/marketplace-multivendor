import { cookies } from 'next/headers';
import bcrypt from 'bcryptjs';
import getDb from './db';
import { type User, createToken, verifyToken } from './jwt';

export type { User };

export async function getSession(): Promise<User | null> {
  const cookieStore = cookies();
  const token = cookieStore.get('session')?.value;

  if (!token) return null;

  return await verifyToken(token);
}

export async function signIn(email: string, password: string): Promise<User | null> {
  const db = getDb();

  const res = await db.query('SELECT * FROM users WHERE email = $1', [email]);
  const user = res.rows[0];

  if (!user) return null;

  const passwordMatch = bcrypt.compareSync(password, user.password);
  if (!passwordMatch) return null;

  return {
    id: user.id,
    email: user.email,
    role: user.role,
    full_name: user.full_name,
  };
}

interface SellerData {
  storeName?: string;
  whatsapp?: string;
  documentType?: 'cpf' | 'cnpj';
  document?: string;
}

export async function signUp(
  email: string,
  password: string,
  fullName: string,
  role?: string,
  sellerData?: SellerData
): Promise<User | null> {
  const db = getDb();
  const { v4: uuidv4 } = require('uuid');

  // Verificar se email já existe
  const existingEmailRes = await db.query('SELECT id FROM users WHERE email = $1', [email]);

  if (existingEmailRes.rows.length > 0) return null;

  // Verificar se CPF/CNPJ já existe (para lojistas)
  if (sellerData?.document) {
    const existingDocRes = await db.query('SELECT id FROM users WHERE cpf_cnpj = $1', [sellerData.document]);

    if (existingDocRes.rows.length > 0) return null;
  }

  // Criar novo usuário
  const userId = uuidv4();
  const hashedPassword = bcrypt.hashSync(password, 10);

  // Apenas roles permitidas via signup: 'seller' (logista) ou 'customer' (cliente final)
  const allowed = ['seller', 'customer']
  const assignedRole = allowed.includes(String(role)) ? String(role) : 'seller'

  await db.query(`
    INSERT INTO users (id, email, password, role, full_name, cpf_cnpj, phone, created_at, updated_at)
    VALUES ($1, $2, $3, $4, $5, $6, $7, NOW(), NOW())
  `, [
    userId,
    email,
    hashedPassword,
    assignedRole,
    fullName,
    sellerData?.document || null,
    sellerData?.whatsapp || null
  ]);

  // Se for lojista, criar a loja automaticamente
  if (assignedRole === 'seller' && sellerData?.storeName) {
    const storeId = uuidv4();
    const slug = sellerData.storeName
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      + '-' + Date.now().toString(36);

    await db.query(`
      INSERT INTO stores (id, owner_id, name, slug, email, phone, status, created_at, updated_at)
      VALUES ($1, $2, $3, $4, $5, $6, 'pending_approval', NOW(), NOW())
    `, [
      storeId,
      userId,
      sellerData.storeName,
      slug,
      email,
      sellerData.whatsapp || null
    ]);
  }

  return {
    id: userId,
    email,
    role: assignedRole as any,
    full_name: fullName,
  };
}

export async function setSession(user: User) {
  const token = await createToken(user);
  const cookieStore = cookies();

  cookieStore.set('session', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 7, // 7 days
    path: '/',
  });
}

export async function clearSession() {
  const cookieStore = cookies();
  cookieStore.delete('session');
}
