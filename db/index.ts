import { neon } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-http';
import * as schema from './schema'; // <--- 1. Importujemy schemat
import { checkDatabaseTarget } from '../lib/db-guard';

if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL is not defined');
}

// Straż środowiska (tylko `npm run dev`): serwer deweloperski nie wystartuje na bazie spoza listy
// ALLOWED_DB_HOSTS. Gdy lista nie jest ustawiona, tylko ostrzegamy (żeby nie zablokować pracy).
if (process.env.NODE_ENV === 'development') {
  if (process.env.ALLOWED_DB_HOSTS) {
    const guard = checkDatabaseTarget(
      process.env.DATABASE_URL,
      process.env.ALLOWED_DB_HOSTS
    );
    if (!guard.ok) {
      throw new Error(`[straż bazy] ${guard.reason}`);
    }
  } else {
    console.warn(
      '[straż bazy] ALLOWED_DB_HOSTS nie jest ustawione w .env.local — serwer deweloperski nie sprawdza, z jaką bazą się łączy.'
    );
  }
}

const sql = neon(process.env.DATABASE_URL);
// 2. Przekazujemy schemat do Drizzle, żeby wiedział o tabelach
const db = drizzle(sql, { schema });

export default db;