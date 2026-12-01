import type { Request, Response } from "express";
import { getUsers } from "./admin-controller.js";
import { randomUUID } from "node:crypto";


// Metodo para renderizar la vista de login como vista principal de la aplicacion.
export const loginView = (req: Request, res: Response) => {
    if (process.env.DEMO_MODE === 'true' && !req.session.csrfToken) {
        req.session.csrfToken = randomUUID();
    }
    return res.render('login', { error: null, demoCsrfToken: req.session.csrfToken });
}

// Metodo que renderiza la vista de register
export const registerView = (req: Request, res: Response) => {
    return res.render('register', { error: null });
}

// Metodo que renderiza la vista de admin
export const adminView = getUsers;

export const userView = (req: Request, res: Response) => {
    return res.render('user', { error: null });
}