import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding users database...');

  // Create user profiles (assuming user IDs exist in auth-service)
  const profile1 = await prisma.userProfile.upsert({
    where: { userId: '1' },
    update: {},
    create: {
      userId: '1',
      firstName: 'Admin',
      lastName: 'User',
      bio: 'System administrator',
    },
  });

  console.log('Created profile:', profile1);

  const profile2 = await prisma.userProfile.upsert({
    where: { userId: '2' },
    update: {},
    create: {
      userId: '2',
      firstName: 'Regular',
      lastName: 'User',
      bio: 'Regular user account',
    },
  });

  console.log('Created profile:', profile2);

  console.log('Seeding completed!');
}

main()
  .catch((e) => {
    console.error('Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
