/**
 * La autorización administrativa consulta el estado ACTUAL de la cuenta en MongoDB,
 * no los roles almacenados anteriormente en un JWT o una sesión.
 */
export type AdminScope = 'normal' | 'demo' | null;

export const getAdminScope = (
    user: { role: string; accountType?: 'normal' | 'demo-admin' },
    demoMode: boolean
): AdminScope => {
    if (user.role !== 'admin') return null;
    if (demoMode) return user.accountType === 'demo-admin' ? 'demo' : null;
    return user.accountType === 'demo-admin' ? null : 'normal';
};
