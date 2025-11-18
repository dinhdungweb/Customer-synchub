#!/usr/bin/env node

// Script tự động tạo .env.local từ .env
const fs = require('fs');
const path = require('path');
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function question(query) {
  return new Promise(resolve => rl.question(query, resolve));
}

async function main() {
  console.log('🔧 Setup Environment Variables\n');

  const envPath = path.join(process.cwd(), '.env');
  const envLocalPath = path.join(process.cwd(), '.env.local');

  // Check if .env.local already exists
  if (fs.existsSync(envLocalPath)) {
    const overwrite = await question('.env.local already exists. Overwrite? (y/N): ');
    if (overwrite.toLowerCase() !== 'y') {
      console.log('\n✅ Keeping existing .env.local');
      rl.close();
      return;
    }
  }

  // Read .env template
  if (!fs.existsSync(envPath)) {
    console.log('❌ .env template not found!');
    rl.close();
    process.exit(1);
  }

  console.log('\n📝 Please provide the following information:\n');

  // Ask for PostgreSQL password
  const pgPassword = await question('PostgreSQL password (default: postgres): ');
  const password = pgPassword || 'postgres';

  // Ask for Nhanh.vn credentials (v3.0)
  console.log('\n🔑 Nhanh.vn API Credentials (v3.0):');
  const nhanhAppId = await question('App ID: ');
  const nhanhBusinessId = await question('Business ID: ');
  const nhanhAccessToken = await question('Access Token: ');

  // Ask for Shopify credentials
  console.log('\n🛍️  Shopify API Credentials:');
  const shopifyStore = await question('Store URL (e.g., your-store.myshopify.com): ');
  const shopifyToken = await question('Access Token: ');

  // Create .env.local content
  const envContent = `# Environment Variables
# Generated on ${new Date().toISOString()}

# Database
DATABASE_URL="postgresql://postgres:${password}@localhost:5432/nhanh_shopify_sync?schema=public"

# Nhanh.vn API (v3.0)
NHANH_API_URL=https://pos.open.nhanh.vn
NHANH_APP_ID=${nhanhAppId}
NHANH_BUSINESS_ID=${nhanhBusinessId}
NHANH_ACCESS_TOKEN=${nhanhAccessToken}

# Shopify API
SHOPIFY_STORE_URL=${shopifyStore}
SHOPIFY_ACCESS_TOKEN=${shopifyToken}
SHOPIFY_API_VERSION=2024-01
`;

  // Write .env.local
  fs.writeFileSync(envLocalPath, envContent);

  console.log('\n✅ .env.local created successfully!');
  console.log('\n📋 Summary:');
  console.log(`   Database: postgresql://postgres:***@localhost:5432/nhanh_shopify_sync`);
  console.log(`   Nhanh App ID: ${nhanhAppId}`);
  console.log(`   Nhanh Business ID: ${nhanhBusinessId}`);
  console.log(`   Shopify Store: ${shopifyStore}`);
  
  console.log('\n🚀 Next steps:');
  console.log('1. npm run check-env');
  console.log('2. npm run db:generate');
  console.log('3. npm run db:push');
  console.log('4. npm run dev\n');

  rl.close();
}

main().catch(err => {
  console.error('Error:', err);
  rl.close();
  process.exit(1);
});
