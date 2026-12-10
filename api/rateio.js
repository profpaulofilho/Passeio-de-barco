import { neon } from '@neondatabase/serverless';
import { pinOk } from './_pin.js';

export default async function handler(req, res) {
    res.setHeader('Cache-Control', 'no-store');
    try {
        const sql = neon(process.env.DATABASE_URL);
        await sql`CREATE TABLE IF NOT EXISTS rateio_barco (id int PRIMARY KEY, dados jsonb NOT NULL)`;

        if (req.method === 'GET') {
            const rows = await sql`SELECT dados FROM rateio_barco WHERE id = 1`;
            return res.status(200).json(rows[0]?.dados ?? null);
        }
        if (req.method === 'PUT') {
            if (!pinOk(req)) return res.status(401).json({ error: 'PIN inválido' });
            const b = req.body;
            if (!b || !Array.isArray(b.pessoas) || !Array.isArray(b.itens) || JSON.stringify(b).length > 50000) {
                return res.status(400).json({ error: 'Dados inválidos' });
            }
            const json = JSON.stringify(b);
            await sql`INSERT INTO rateio_barco (id, dados) VALUES (1, ${json}::jsonb)
                      ON CONFLICT (id) DO UPDATE SET dados = EXCLUDED.dados`;
            return res.status(200).json({ ok: true });
        }
        return res.status(405).json({ error: 'Método não permitido' });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: 'Erro no servidor' });
    }
}
