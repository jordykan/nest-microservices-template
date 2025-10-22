import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding products database...');

  // Create categories
  const electronics = await prisma.category.upsert({
    where: { name: 'Electronics' },
    update: {},
    create: { name: 'Electronics', description: 'Electronic devices and gadgets' },
  });

  const clothing = await prisma.category.upsert({
    where: { name: 'Clothing' },
    update: {},
    create: { name: 'Clothing', description: 'Apparel and fashion' },
  });

  const books = await prisma.category.upsert({
    where: { name: 'Books' },
    update: {},
    create: { name: 'Books', description: 'Books and literature' },
  });

  console.log('Created categories');

  // Create products
  const laptop = await prisma.product.upsert({
    where: { id: '1' },
    update: {},
    create: {
      id: '1',
      name: 'Laptop Pro 15',
      description: 'High-performance laptop',
      price: 1299.99,
      stock: 50,
      categories: {
        create: [{ categoryId: electronics.id }],
      },
    },
  });

  const smartphone = await prisma.product.upsert({
    where: { id: '2' },
    update: {},
    create: {
      id: '2',
      name: 'Smartphone X',
      description: 'Latest smartphone model',
      price: 899.99,
      stock: 100,
      categories: {
        create: [{ categoryId: electronics.id }],
      },
    },
  });

  const tshirt = await prisma.product.upsert({
    where: { id: '3' },
    update: {},
    create: {
      id: '3',
      name: 'Cotton T-Shirt',
      description: 'Comfortable cotton t-shirt',
      price: 29.99,
      stock: 200,
      categories: {
        create: [{ categoryId: clothing.id }],
      },
    },
  });

  console.log('Created products');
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
