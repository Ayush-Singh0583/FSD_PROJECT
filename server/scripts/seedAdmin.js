/**
 * Create or promote a user to admin.
 *
 * Usage (from server/):
 *   node scripts/seedAdmin.js                         → creates admin@eventsphere.local / Admin@123
 *   node scripts/seedAdmin.js user@example.com        → promotes existing user to admin
 *   node scripts/seedAdmin.js new@email.com "Name" pw → creates new admin with given creds
 */
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });
const mongoose = require('mongoose');
const User = require('../src/models/User');

const DEFAULT_EMAIL = 'admin@eventsphere.local';
const DEFAULT_NAME = 'System Admin';
const DEFAULT_PASS = 'Admin@123';

async function main() {
  if (!process.env.MONGODB_URI) {
    console.error('MONGODB_URI missing in server/.env');
    process.exit(1);
  }
  await mongoose.connect(process.env.MONGODB_URI);

  const email = (process.argv[2] || DEFAULT_EMAIL).toLowerCase().trim();
  const name = process.argv[3] || DEFAULT_NAME;
  const password = process.argv[4] || DEFAULT_PASS;

  const existing = await User.findOne({ email });

  if (existing) {
    existing.role = 'admin';
    await existing.save();
    console.log(`✓ Promoted existing user "${existing.name}" (${email}) → admin`);
  } else {
    const user = await User.create({
      name,
      email,
      password,
      role: 'admin',
      organization: 'EventSphere System',
    });
    console.log(`✓ Created new admin user:`);
    console.log(`  Email:    ${email}`);
    console.log(`  Password: ${password}`);
    console.log(`  Name:     ${user.name}`);
  }

  await mongoose.disconnect();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
