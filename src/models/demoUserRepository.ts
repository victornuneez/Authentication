import { Schema, model, isValidObjectId } from 'mongoose';

/** Colección distinta de User, con registros ficticios y sin credenciales. */
interface DemoUserData {
    username: string;
    email: string;
    role: 'user';
}

const demoUserSchema = new Schema<DemoUserData>({
    username: { type: String, required: true },
    email: { type: String, required: true },
    role: { type: String, required: true, enum: ['user'] }
}, { timestamps: true, collection: 'portfolio_demo_users' });

const DemoUser = model<DemoUserData>('PortfolioDemoUser', demoUserSchema);

const FIXTURES: DemoUserData[] = [
    { username: 'ana_demo', email: 'ana@example.com', role: 'user' },
    { username: 'carlos_demo', email: 'carlos@example.com', role: 'user' },
    { username: 'maria_demo', email: 'maria@example.com', role: 'user' }
];

export const getDemoUsers = async () => DemoUser.find().sort({ username: 1 });

export const deleteDemoUserById = async (id: string): Promise<boolean> => {
    if (!isValidObjectId(id)) return false;
    return (await DemoUser.findByIdAndDelete(id)) !== null;
};

export const seedDemoUsers = async (): Promise<void> => {
    if (await DemoUser.countDocuments() === 0) {
        await DemoUser.insertMany(FIXTURES);
    }
};

export const resetDemoUsers = async (): Promise<void> => {
    // No se toca la colección User ni ninguna cuenta de autenticación.
    await DemoUser.deleteMany({});
    await DemoUser.insertMany(FIXTURES);
};
