import type { Request, Response } from 'express';
import { getAllUsers, deleteUserById, findUserById } from '../models/userRepository.js';
import { getDemoUsers, deleteDemoUserById, resetDemoUsers } from '../models/demoUserRepository.js';

const renderPanel = async (req: Request, res: Response, error?: string) => {
    const isDemo = req.adminIsDemo === true;
    const users = isDemo ? await getDemoUsers() : await getAllUsers();
    return res.render('admin', {
        users,
        csrfToken: req.session.csrfToken,
        adminIsDemo: isDemo,
        error: error ?? null
    });
};

export const getUsers = async (req: Request, res: Response) => {
    try {
        return await renderPanel(req, res);
    } catch (error) {
        console.error('Error al obtener usuarios:', error);
        return res.status(500).render('admin', {
            users: [], csrfToken: req.session.csrfToken,
            adminIsDemo: req.adminIsDemo === true,
            error: 'No se pudieron cargar los usuarios'
        });
    }
};

export const deleteUser = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        if (typeof id !== 'string') return res.status(400).send('Identificador inválido');

        if (req.adminIsDemo === true) {
            // La demo únicamente modifica registros de portfolio_demo_users.
            if (!await deleteDemoUserById(id)) {
                return res.status(404).send('Usuario ficticio no encontrado');
            }
        } else {
            const user = await findUserById(id);
            if (!user || user.accountType === 'demo-admin') {
                return res.status(404).send('Usuario no encontrado');
            }
            await deleteUserById(id);
        }
        return res.redirect('/admin');
    } catch (error) {
        console.error('Error al eliminar usuario:', error);
        return res.status(500).send('Error al eliminar usuario');
    }
};

export const resetDemo = async (req: Request, res: Response) => {
    if (req.adminIsDemo !== true) return res.status(403).send('Operación exclusiva de la demo');
    try {
        await resetDemoUsers();
        return res.redirect('/admin');
    } catch (error) {
        console.error('Error al reiniciar demo:', error);
        return res.status(500).send('No se pudo restaurar la demo');
    }
};
