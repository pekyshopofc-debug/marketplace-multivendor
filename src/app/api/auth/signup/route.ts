import { NextRequest, NextResponse } from 'next/server';
import { signUp, setSession } from '@/lib/auth';
import { validateCPF, validateCNPJ } from '@/lib/validators';

export async function POST(request: NextRequest) {
  try {
    const {
      email,
      password,
      fullName,
      role,
      // Campos extras para lojistas
      storeName,
      whatsapp,
      documentType,
      document
    } = await request.json();

    // Validar documento para lojistas
    if (role === 'seller' && document) {
      const isValid = documentType === 'cpf'
        ? validateCPF(document)
        : validateCNPJ(document);

      if (!isValid) {
        return NextResponse.json(
          { error: `${documentType?.toUpperCase()} inválido` },
          { status: 400 }
        );
      }
    }

    const user = await signUp(email, password, fullName, role, {
      storeName,
      whatsapp,
      documentType,
      document
    });

    if (!user) {
      return NextResponse.json(
        { error: 'Email ou CPF/CNPJ já cadastrado' },
        { status: 400 }
      );
    }

    await setSession(user);

    return NextResponse.json({ user });
  } catch (error) {
    console.error('Signup error:', error);
    return NextResponse.json(
      { error: 'Erro ao criar conta' },
      { status: 500 }
    );
  }
}
