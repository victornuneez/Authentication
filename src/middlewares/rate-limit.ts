/*
Limitador de intentos de login.
*/

import rateLimit from 'express-rate-limit';

export const loginLimiter = rateLimit({
    windowMs: 10 * 60 * 1000, // Tenes una ventana de 10 minutos para intentar loguearte desde el primer intento de logueo.
    max: 3, // intentos de loguearte permitidos
    standardHeaders: true,
    handler: (req, res) => {
        res.status(429).render('login', {
            error: 'Llegaste a los 3 intentos permitidos. Por seguridad, tu acceso ha sido bloqueado, intenta nuevamente en un rato'
        });
    }
});


// Limita el alta de cuentas para proteger los recursos de la demo pública.
export const registerLimiter = rateLimit({
    windowMs: 10 * 60 * 1000,
    max: 5,
    standardHeaders: true,
    handler: (_req, res) => {
        res.status(429).render('register', { error: 'Demasiados registros. Intentá más tarde.' });
    }
});

// Sólo para la identidad de demostración (POST con token CSRF).
export const demoLoginLimiter = rateLimit({
    windowMs: 10 * 60 * 1000,
    max: 30,
    standardHeaders: true,
    handler: (_req, res) => res.status(429).render('login', {
        error: 'Hay muchas sesiones de demo. Probá más tarde.'
    })
});
