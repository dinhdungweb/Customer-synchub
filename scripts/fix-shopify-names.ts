// Script to fix "undefined undefined" shopifyName in database
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function fixShopifyNames() {
  console.log('🔍 Finding mappings with invalid shopifyName...');

  // Find mappings with "undefined undefined" or null shopifyName
  const invalidMappings = await prisma.customerMapping.findMany({
    where: {
      OR: [
        { shopifyName: 'undefined undefined' },
        { shopifyName: null },
        { shopifyName: '' },
      ],
    },
  });

  console.log(`Found ${invalidMappings.length} mappings to fix`);

  for (const mapping of invalidMappings) {
    console.log(`\nFixing mapping ${mapping.id}:`);
    console.log(`  Nhanh: ${mapping.nhanhName}`);
    console.log(`  Shopify: ${mapping.shopifyName}`);

    // Use email as fallback name
    const newName = mapping.shopifyEmail || mapping.nhanhName || 'Unknown';

    await prisma.customerMapping.update({
      where: { id: mapping.id },
      data: { shopifyName: newName },
    });

    console.log(`  ✅ Updated to: ${newName}`);
  }

  console.log('\n✨ Done! Fixed', invalidMappings.length, 'mappings');
}

fixShopifyNames()
  .catch((error) => {
    console.error('Error:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
