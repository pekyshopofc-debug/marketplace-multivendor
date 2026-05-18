/**
 * Utilitário para validação e formatação de CPF e CNPJ
 */

/**
 * Remove caracteres não numéricos
 */
export function onlyNumbers(value: string): string {
    return value.replace(/\D/g, '')
}

/**
 * Valida CPF usando algoritmo oficial
 */
export function validateCPF(cpf: string): boolean {
    cpf = onlyNumbers(cpf)

    if (cpf.length !== 11) return false

    // Verifica se todos os dígitos são iguais
    if (/^(\d)\1+$/.test(cpf)) return false

    // Validação primeiro dígito
    let sum = 0
    for (let i = 0; i < 9; i++) {
        sum += parseInt(cpf.charAt(i)) * (10 - i)
    }
    let remainder = (sum * 10) % 11
    if (remainder === 10 || remainder === 11) remainder = 0
    if (remainder !== parseInt(cpf.charAt(9))) return false

    // Validação segundo dígito
    sum = 0
    for (let i = 0; i < 10; i++) {
        sum += parseInt(cpf.charAt(i)) * (11 - i)
    }
    remainder = (sum * 10) % 11
    if (remainder === 10 || remainder === 11) remainder = 0
    if (remainder !== parseInt(cpf.charAt(10))) return false

    return true
}

/**
 * Valida CNPJ usando algoritmo oficial
 */
export function validateCNPJ(cnpj: string): boolean {
    cnpj = onlyNumbers(cnpj)

    if (cnpj.length !== 14) return false

    // Verifica se todos os dígitos são iguais
    if (/^(\d)\1+$/.test(cnpj)) return false

    // Validação primeiro dígito
    let size = cnpj.length - 2
    let numbers = cnpj.substring(0, size)
    const digits = cnpj.substring(size)
    let sum = 0
    let pos = size - 7

    for (let i = size; i >= 1; i--) {
        sum += parseInt(numbers.charAt(size - i)) * pos--
        if (pos < 2) pos = 9
    }

    let result = sum % 11 < 2 ? 0 : 11 - (sum % 11)
    if (result !== parseInt(digits.charAt(0))) return false

    // Validação segundo dígito
    size = size + 1
    numbers = cnpj.substring(0, size)
    sum = 0
    pos = size - 7

    for (let i = size; i >= 1; i--) {
        sum += parseInt(numbers.charAt(size - i)) * pos--
        if (pos < 2) pos = 9
    }

    result = sum % 11 < 2 ? 0 : 11 - (sum % 11)
    if (result !== parseInt(digits.charAt(1))) return false

    return true
}

/**
 * Valida CPF ou CNPJ baseado no tipo
 */
export function validateDocument(value: string, type: 'cpf' | 'cnpj'): boolean {
    if (type === 'cpf') {
        return validateCPF(value)
    }
    return validateCNPJ(value)
}

/**
 * Formata CPF: 000.000.000-00
 */
export function formatCPF(cpf: string): string {
    cpf = onlyNumbers(cpf)
    if (cpf.length > 11) cpf = cpf.slice(0, 11)

    return cpf
        .replace(/(\d{3})(\d)/, '$1.$2')
        .replace(/(\d{3})(\d)/, '$1.$2')
        .replace(/(\d{3})(\d{1,2})$/, '$1-$2')
}

/**
 * Formata CNPJ: 00.000.000/0000-00
 */
export function formatCNPJ(cnpj: string): string {
    cnpj = onlyNumbers(cnpj)
    if (cnpj.length > 14) cnpj = cnpj.slice(0, 14)

    return cnpj
        .replace(/(\d{2})(\d)/, '$1.$2')
        .replace(/(\d{3})(\d)/, '$1.$2')
        .replace(/(\d{3})(\d)/, '$1/$2')
        .replace(/(\d{4})(\d{1,2})$/, '$1-$2')
}

/**
 * Formata documento baseado no tipo
 */
export function formatDocument(value: string, type: 'cpf' | 'cnpj'): string {
    if (type === 'cpf') {
        return formatCPF(value)
    }
    return formatCNPJ(value)
}

/**
 * Formata número de telefone/WhatsApp: (00) 00000-0000
 */
export function formatPhone(phone: string): string {
    phone = onlyNumbers(phone)
    if (phone.length > 11) phone = phone.slice(0, 11)

    if (phone.length <= 10) {
        return phone
            .replace(/(\d{2})(\d)/, '($1) $2')
            .replace(/(\d{4})(\d{1,4})$/, '$1-$2')
    }

    return phone
        .replace(/(\d{2})(\d)/, '($1) $2')
        .replace(/(\d{5})(\d{1,4})$/, '$1-$2')
}
