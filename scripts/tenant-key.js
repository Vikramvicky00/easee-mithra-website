// Issue or replace a client's access key. Run on the server, in the app folder:
//   node scripts/tenant-key.js                  list tenants (keys are never listed)
//   node scripts/tenant-key.js <tenant_id> --new  give that tenant a NEW key and print it once
// The old key stops working at once. Copy the new key to the client privately.
import { db, newTenantKey } from '../server/db.js';

const [id, flag] = process.argv.slice(2);
if (!id) {
  for (const t of db.prepare('SELECT id, name FROM tenants ORDER BY id').all()) console.log(`${t.id}\t${t.name}`);
  console.log('\nTo issue a new key: node scripts/tenant-key.js <tenant_id> --new');
  process.exit(0);
}
if (flag !== '--new') {
  console.error('Add --new to replace this tenant\'s key (the old key stops working).');
  process.exit(1);
}
const t = db.prepare('SELECT id, name FROM tenants WHERE id = ?').get(id);
if (!t) { console.error(`No tenant ${id}`); process.exit(1); }
const key = newTenantKey();
db.prepare('UPDATE tenants SET api_key = ? WHERE id = ?').run(key, id);
console.log(`New access key for ${t.name} (shown once, not stored anywhere else):\n${key}`);
