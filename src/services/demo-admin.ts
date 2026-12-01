import bcrypt from 'bcrypt';
import { randomBytes } from 'node:crypto';
import { User } from '../models/userRepository.js';
import { seedDemoUsers } from '../models/demoUserRepository.js';

// Dirección reservada, distinta de @example.com para impedir su registro público.
export const DEMO_ADMIN_EMAIL = 'portfolio-admin@demo.invalid';

export const ensureDemoAdmin = async (): Promise<void> => {
    if (process.env.DEMO_MODE !== 'true') return;

    const existing = await User.findOne({ email: DEMO_ADMIN_EMAIL });
    if (existing && existing.accountType !== 'demo-admin') {
        throw new Error('Conflicto con la cuenta reservada de demostración');
    }

    // No se publica ninguna contraseña. El acceso demo usa un botón con CSRF.
    // Se rota en cada inicio para inutilizar claves antiguas.
    const randomPassword = randomBytes(32).toString('hex');
    const hash = await bcrypt.hash(randomPassword, Number(process.env.SALT_ROUNDS || '12'));

    if (existing) {
        await User.updateOne(
            { _id: existing._id, accountType: 'demo-admin' },
            { $set: { role: 'admin', password: hash } }
        );
    } else {
        await User.create({
            username: 'portfolio_demo_admin',
            email: DEMO_ADMIN_EMAIL,
            password: hash,
            role: 'admin',
            accountType: 'demo-admin'
        });
    }
    await seedDemoUsers();
};

export const getDemoAdmin = async () => User.findOne({
    email: DEMO_ADMIN_EMAIL,
    role: 'admin',
    accountType: 'demo-admin'
});
