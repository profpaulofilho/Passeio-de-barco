import { neon } from '@neondatabase/serverless';

export default async function handler(req, res) {
    // Inscrições encerradas: a lista agora é somente leitura (edições ficam em /api/rateio, com PIN).
    if (req.method !== 'GET') return res.status(403).json({ error: 'Inscrições encerradas' });
    try {
        const sql = neon(process.env.DATABASE_URL);
        const data = await sql`SELECT * FROM passeio_barco ORDER BY id ASC`;
        return res.status(200).json(data);
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: 'Erro no servidor' });
    }
}
