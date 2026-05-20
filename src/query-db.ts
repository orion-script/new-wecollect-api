import { PrismaClient } from '@prisma/client';

async function main() {
  const prisma = new PrismaClient();
  try {
    await prisma.$connect();
    
    const samples: any = await prisma.$queryRawUnsafe(`
      SELECT id, name, organization_id, parent_id,
             boundary::text AS boundary,
             center::text AS center
      FROM api.zones 
      LIMIT 3;
    `);
    console.log('Sample zones (text cast):');
    console.log(samples);

  } catch (error) {
    console.error('Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

main();
