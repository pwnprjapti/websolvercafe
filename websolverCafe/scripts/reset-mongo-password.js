import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DB_PATH = path.join(__dirname, '..', 'data', 'database.json');

const newPassword = process.argv[2];
const mongoUri = process.argv[3] || process.env.MONGODB_URI;

if (!newPassword || newPassword.trim().length < 6) {
  console.log('\n======================================================');
  console.log('❌ Error: Password must be at least 6 characters.');
  console.log('Usage: node scripts/reset-mongo-password.js <newPassword> [mongodb_uri]');
  console.log('Example: node scripts/reset-mongo-password.js "MyNewSecretPassword" "mongodb+srv://user:pass@cluster.mongodb.net/websolvercafe"');
  console.log('======================================================\n');
  process.exit(1);
}

if (!mongoUri || (!mongoUri.startsWith('mongodb://') && !mongoUri.startsWith('mongodb+srv://'))) {
  console.log('\n======================================================');
  console.log('❌ Error: Valid MONGODB_URI not found.');
  console.log('Please provide your MongoDB Atlas connection string as the second argument:');
  console.log('node scripts/reset-mongo-password.js <newPassword> "mongodb+srv://..."');
  console.log('======================================================\n');
  process.exit(1);
}

async function runReset() {
  const safeUri = mongoUri.replace(/:([^@]+)@/, ':****@');
  console.log(`🔄 Connecting to MongoDB (${safeUri})...`);

  try {
    await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 10000 });
    console.log('✅ Connected to MongoDB successfully.');

    const hashedPassword = await bcrypt.hash(newPassword.trim(), 12);
    const newVersion = Date.now();

    // Direct atomic update to MongoDB settings collection
    const result = await mongoose.connection.collection('settings').updateOne(
      { key: 'global_settings' },
      {
        $set: {
          adminPassword: hashedPassword,
          passwordVersion: newVersion
        }
      },
      { upsert: true }
    );

    console.log('🎉 Admin password successfully updated in MongoDB `settings` collection!');
    console.log(`   Documents Matched: ${result.matchedCount}, Modified: ${result.modifiedCount}, Upserted: ${result.upsertedCount}`);

    // Synchronize local database.json if present
    if (fs.existsSync(DB_PATH)) {
      try {
        const raw = fs.readFileSync(DB_PATH, 'utf8');
        const local = JSON.parse(raw);
        local.adminPassword = hashedPassword;
        local.passwordVersion = newVersion;
        fs.writeFileSync(DB_PATH, JSON.stringify(local, null, 2), 'utf8');
        console.log('✅ Local data/database.json synced.');
      } catch (e) {
        console.warn('⚠️ Local file sync skipped:', e.message);
      }
    }

    console.log('\n======================================================');
    console.log(`✅ Success! New MongoDB Admin Password: ${newPassword.trim()}`);
    console.log('======================================================\n');
    process.exit(0);
  } catch (err) {
    console.error('❌ MongoDB Update Failed:', err.message);
    process.exit(1);
  }
}

runReset();
