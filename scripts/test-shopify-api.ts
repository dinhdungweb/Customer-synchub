// Quick test script for Shopify API
import * as dotenv from 'dotenv';

// Load environment variables
dotenv.config({ path: '.env.local' });
dotenv.config({ path: '.env' });

const SHOPIFY_STORE_URL = process.env.SHOPIFY_STORE_URL || '';
const SHOPIFY_ACCESS_TOKEN = process.env.SHOPIFY_ACCESS_TOKEN || '';
const SHOPIFY_API_VERSION = process.env.SHOPIFY_API_VERSION || '2024-01';

async function testShopifyAPI() {
  console.log('🧪 Testing Shopify API...\n');
  
  console.log('Config:');
  console.log(`  Store: ${SHOPIFY_STORE_URL}`);
  console.log(`  Token: ${SHOPIFY_ACCESS_TOKEN ? '***' + SHOPIFY_ACCESS_TOKEN.slice(-4) : 'NOT SET'}`);
  console.log(`  Version: ${SHOPIFY_API_VERSION}\n`);

  // Test with a customer ID (replace with your actual customer ID)
  const testCustomerId = '9640600109367'; // From your screenshot
  
  try {
    console.log(`Fetching customer ${testCustomerId}...`);
    
    const url = `https://${SHOPIFY_STORE_URL}/admin/api/${SHOPIFY_API_VERSION}/customers/${testCustomerId}.json`;
    
    const response = await fetch(url, {
      headers: {
        'Content-Type': 'application/json',
        'X-Shopify-Access-Token': SHOPIFY_ACCESS_TOKEN,
      },
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`HTTP ${response.status}: ${error}`);
    }

    const result = await response.json();
    const customer = result.customer;
    
    console.log('\n✅ Success! Customer data:');
    console.log(`  ID: ${customer.id}`);
    console.log(`  Email: ${customer.email}`);
    console.log(`  First Name: ${customer.first_name}`);
    console.log(`  Last Name: ${customer.last_name}`);
    console.log(`  Phone: ${customer.phone}`);
    console.log(`  Total Spent: ${customer.total_spent}`);
    
    // Test transformation
    const transformed = {
      firstName: customer.first_name,
      lastName: customer.last_name,
    };
    
    const fullName = [transformed.firstName, transformed.lastName]
      .filter(Boolean)
      .join(' ')
      .trim() || customer.email || 'Unknown';
    
    console.log(`\n  Transformed Name: ${fullName}`);
    
  } catch (error) {
    console.error('\n❌ Error:', error instanceof Error ? error.message : error);
  }
}

testShopifyAPI();
