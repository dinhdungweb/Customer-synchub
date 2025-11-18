// Script kiểm tra environment variables
const fs = require('fs');
const path = require('path');

console.log('🔍 Checking environment setup...\n');

// Check .env.local exists
const envPath = path.join(process.cwd(), '.env.local');
const envExists = fs.existsSync(envPath);

if (!envExists) {
  console.log('❌ File .env.local không tồn tại!');
  console.log('\n📝 Hướng dẫn:');
  console.log('1. Copy file .env.local.example thành .env.local');
  console.log('   Windows: copy .env.local.example .env.local');
  console.log('   macOS/Linux: cp .env.local.example .env.local');
  console.log('2. Chỉnh sửa .env.local và điền thông tin');
  console.log('3. Chạy lại: npm run check-env\n');
  process.exit(1);
}

console.log('✅ File .env.local tồn tại');

// Load .env.local
require('dotenv').config({ path: envPath });

// Check required variables
const required = {
  DATABASE_URL: 'PostgreSQL connection string',
  NHANH_APP_ID: 'Nhanh.vn App ID (v3.0)',
  NHANH_BUSINESS_ID: 'Nhanh.vn Business ID (v3.0)',
  NHANH_ACCESS_TOKEN: 'Nhanh.vn Access Token (v3.0)',
  SHOPIFY_STORE_URL: 'Shopify store URL',
  SHOPIFY_ACCESS_TOKEN: 'Shopify access token',
};

let allGood = true;

console.log('\n📋 Checking required variables:\n');

for (const [key, description] of Object.entries(required)) {
  const value = process.env[key];
  const exists = value && value !== `your_${key.toLowerCase()}`;
  
  if (exists) {
    console.log(`✅ ${key}: ${description}`);
    // Show partial value for security
    if (key.includes('KEY') || key.includes('TOKEN')) {
      const masked = value.substring(0, 8) + '***';
      console.log(`   Value: ${masked}`);
    } else {
      console.log(`   Value: ${value}`);
    }
  } else {
    console.log(`❌ ${key}: ${description} - MISSING or not configured`);
    allGood = false;
  }
  console.log('');
}

// Check DATABASE_URL format
if (process.env.DATABASE_URL) {
  const dbUrl = process.env.DATABASE_URL;
  if (dbUrl.startsWith('postgresql://')) {
    console.log('✅ DATABASE_URL format looks good');
  } else {
    console.log('⚠️  DATABASE_URL should start with postgresql://');
    allGood = false;
  }
}

console.log('\n' + '='.repeat(50));

if (allGood) {
  console.log('\n✅ Environment setup is complete!');
  console.log('\n📝 Next steps:');
  console.log('1. npm run db:generate');
  console.log('2. npm run db:push');
  console.log('3. npm run db:seed (optional)');
  console.log('4. npm run dev\n');
} else {
  console.log('\n❌ Environment setup is incomplete!');
  console.log('\n📝 Please:');
  console.log('1. Edit .env.local file');
  console.log('2. Fill in all required values');
  console.log('3. Run: npm run check-env again\n');
  process.exit(1);
}
