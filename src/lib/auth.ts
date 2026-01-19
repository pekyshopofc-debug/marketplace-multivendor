import { cookies } from 'next/headers';
import bcrypt from 'bcryptjs';
import { supabase } from './db';
import { type User, createToken, verifyToken } from './jwt';

export type { User };

export async function getSession(): Promise<User | null> {
  const cookieStore = cookies();
  const token = cookieStore.get('session')?.value;

  if (!token) return null;

  return await verifyToken(token);
}

export async function signIn(email: string, password: string): Promise<User | null> {
  const { data: user, error } = await supabase
    .from('users')
    .select('*')
    .eq('email', email)
    .single();

  if (error || !user) return null;

  // Em produção/migration real: a senha já estaria criptografada
  // Se o usuário veio do SQLite direto, a senha está com bcrypt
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
  const { v4: uuidv4 } = require('uuid');

  // Verificar se email já existe
  const { data: existingUser } = await supabase
    .from('users')
    .select('id')
    .eq('email', email)
    .single();

  if (existingUser) return null;

  // Verificar se CPF/CNPJ já existe (para lojistas)
  if (sellerData?.document) {
    const { data: existingDoc } = await supabase
      .from('users')
      .select('id')
      .eq('cpf_cnpj', sellerData.document)
      .single();

    if (existingDoc) return null;
  }

  // Criar novo usuário
  const userId = uuidv4();
  const hashedPassword = bcrypt.hashSync(password, 10);

  const allowed = ['seller', 'customer']
  const assignedRole = allowed.includes(String(role)) ? String(role) : 'seller'

  const { error: insertError } = await supabase
    .from('users')
    .insert({
      id: userId,
      email,
      password: hashedPassword,
      role: assignedRole,
      full_name: fullName,
      cpf_cnpj: sellerData?.document || null,
      phone: sellerData?.whatsapp ? sellerData.whatsapp.replace(/\D/g, '') : null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    });

  if (insertError) {
    console.error('Error creating user:', insertError);
    return null;
  }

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

    await supabase.from('stores').insert({
      id: storeId,
      owner_id: userId,
      name: sellerData.storeName,
      slug,
      email,
      phone: sellerData.whatsapp || null,
      status: 'pending_approval',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    });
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
    secure: process.env.NODE_ENV === 'production' || process.env.VERCEL === '1',
    sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 7, // 7 days
    path: '/',
    // Adicionamos priority para navegadores modernos garantirem que este cookie seja mantido
    priority: 'high' as any,
  });
}

export async function clearSession() {
  const cookieStore = cookies();
  cookieStore.delete('session');
}
