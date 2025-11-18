// Script to update shopifyName from Shopify API
import { PrismaClient } from '@prisma/client';
import * as dotenv from 'dotenv';

// Load environment variables
dotenv.config({ path: '.env.local' });
dotenv.config({ path: '.env' });

const prisma = new PrismaClient();

// Shopify API config
const SHOPIFY_STORE_URL = process.env.SHOPIFY_STORE_URL || '';
const SHOPIFY_ACCESS_TOKEN = process.env.SHOPIFY_ACCESS_TOKEN || '';
const SHOPIFY_API_VERSION = process.env.SHOPIFY_API_VERSION || '2024-01';

async function getShopifyCustomer(customerId: string) {
  const url = `https://${SHOPIFY_STORE_URL}/admin/api/${SHOPIFY_API_VERSION}/customers/${customerId}.json`;
  
  const response = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      'X-Shopify-Access-Token': SHOPIFY_ACCESS_TOKEN,
    },
  });

  if (!response.ok) {
    throw new Error(`Shopify API error: ${response.status}`);
  }

  const result = await response.json();
  const customer = result.customer;
  
  return {
    id: customer.id,
    email: customer.email,
    phone: customer.phone,
    firstName: customer.first_name,
    lastName: customer.last_name,
  };
}

async function updateShopifyNames() {
  console.log('🔍 Finding mappings to update...');

  // Get all mappings that have shopifyCustomerId
  const mappings = await prisma.customerMapping.findMany({
    where: {
      shopifyCustomerId: {
        not: '',
      },
    },
  });

  console.log(`Found ${mappings.length} mappings to check`);

  let updated = 0;
  let failed = 0;

  for (const mapping of mappings) {
    try {
      console.log(`\nChecking mapping ${mapping.id}:`);
      console.log(`  Current name: ${mapping.shopifyName}`);
      console.log(`  Shopify ID: ${mapping.shopifyCustomerId}`);

      // Fetch customer from Shopify
      const shopifyCustomer = await getShopifyCustomer(
        mapping.shopifyCustomerId
      );

      // Build new name
      const newName = [shopifyCustomer.firstName, shopifyCustomer.lastName]
        .filter(Boolean)
        .join(' ')
        .trim() || shopifyCustomer.email || 'Unknown';

      console.log(`  New name: ${newName}`);

      // Update if different
      if (newName !== mapping.shopifyName) {
        await prisma.customerMapping.update({
          where: { id: mapping.id },
          data: {
            shopifyName: newName,
            shopifyEmail: shopifyCustomer.email,
            shopifyPhone: shopifyCustomer.phone,
          },
        });
        console.log(`  ✅ Updated!`);
        updated++;
      } else {
        console.log(`  ⏭️  No change needed`);
      }

      // Delay to avoid rate limit
      await new Promise((resolve) => setTimeout(resolve, 500));
    } catch (error) {
      console.error(`  ❌ Error:`, error instanceof Error ? error.message : error);
      failed++;
    }
  }

  console.log('\n✨ Done!');
  console.log(`  Updated: ${updated}`);
  console.log(`  Failed: ${failed}`);
  console.log(`  Unchanged: ${mappings.length - updated - failed}`);
}

updateShopifyNames()
  .catch((error) => {
    console.error('Error:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
