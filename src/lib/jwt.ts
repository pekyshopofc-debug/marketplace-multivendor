import { SignJWT, jwtVerify } from 'jose';

const secretKey = process.env.JWT_SECRET || 'super-secret-key-change-in-production';

if (!process.env.JWT_SECRET && process.env.NODE_ENV !== 'production') {
    console.warn('⚠️ JWT_SECRET não definida. Usando chave de fallback para desenvolvimento.');
}

const secret = new TextEncoder().encode(secretKey);


export interface User {
    id: string;
    email: string;
    role: 'admin' | 'seller' | 'customer';
    full_name: string;
}

export async function createToken(user: User) {
    return await new SignJWT({ user })
        .setProtectedHeader({ alg: 'HS256' })
        .setIssuedAt()
        .setExpirationTime('7d')
        .sign(secret);
}

export async function verifyToken(token: string): Promise<User | null> {
    try {
        const { payload } = await jwtVerify(token, secret);
        return payload.user as User;
    } catch (error) {
        return null;
    }
}
