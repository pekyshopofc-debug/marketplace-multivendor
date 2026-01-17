import { NextResponse } from 'next/server';
import getDb from '@/lib/db';
import { getSession } from '@/lib/auth';
import { v4 as uuidv4 } from 'uuid';

export async function POST(request: Request) {
    const session = await getSession();

    if (!session || !['seller', 'admin'].includes(session.role)) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const db = getDb();
    const body = await request.json();

    const { full_name, email, phone, cpf_cnpj } = body;

    if (!full_name) {
        return NextResponse.json({ error: 'Name is required' }, { status: 400 });
    }

    try {
        const id = uuidv4();

        // Inserir como um usuário com papel 'customer'
        // Nota: Como é um cadastro simplificado pelo PDV, não pedimos senha. 
        // Em um sistema real, poderíamos gerar uma senha aleatória ou deixar nula se permitido.
        // Aqui usaremos 'nopassword' como placeholder.
        db.prepare(`
      INSERT INTO users (id, email, password, role, full_name, phone, cpf_cnpj)
      VALUES (?, ?, ?, 'customer', ?, ?, ?)
    `).run(id, email || `pos_${id}@marketplace.com`, 'nopassword', full_name, phone, cpf_cnpj);

        return NextResponse.json({ id, full_name, email, phone, cpf_cnpj });
    } catch (error) {
        console.error('Error creating customer:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
