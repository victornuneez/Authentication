import type { Request, Response, NextFunction } from 'express';
import { findUserById } from '../models/userRepository.js';
import { getAdminScope } from '../utils/admin-scope.js';

/**
 * Evita confiar en roles antiguos de un JWT/sesión.
 * En DEMO_MODE sólo se autoriza la identidad demo con un alcance aislado.
 */
export const loadCurrentAdmin = async (req: Request, res: Response, next: NextFunction) => {
    if (!req.user?._id) {
        return res.status(401).render('login', { error: 'Iniciá sesión para continuar' });
    }
    try {
        const current = await findUserById(req.user._id);
        if (!current) {
            return res.status(403).render('login', { error: 'Cuenta no disponible' });
        }
        const scope = getAdminScope(current, process.env.DEMO_MODE === 'true');
        if (!scope) {
            return res.status(403).render('login', { error: 'No tenés permiso para administrar este entorno' });
        }
        req.user = { _id: current._id.toString(), role: current.role };
        req.adminIsDemo = scope === 'demo';
        return next();
    } catch (error) {
        console.error('Error al validar administración:', error);
        return res.status(500).render('login', { error: 'No pudimos comprobar los permisos' });
    }
};
