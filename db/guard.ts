/**
 * Import tego pliku jako PIERWSZEGO w skrypcie bazy danych (seed, migracje, drizzle-kit)
 * przerywa działanie, jeśli DATABASE_URL nie wskazuje dozwolonej bazy testowej.
 *
 * Działa bez łączenia się z bazą — sprawdza tylko adres.
 */
import { config } from 'dotenv';
import { checkDatabaseTarget } from '../lib/db-guard';

config({ path: '.env.local', quiet: true });

const result = checkDatabaseTarget(
  process.env.DATABASE_URL,
  process.env.ALLOWED_DB_HOSTS
);

if (!result.ok) {
  console.error(`\n[straż bazy] ${result.reason}\n`);
  process.exit(1);
}
