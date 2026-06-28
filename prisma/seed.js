const { PrismaClient } = require('../backend/node_modules/@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('Clearing database and seeding Administrator account...');

  // Clean existing data
  await prisma.cartItem.deleteMany({});
  await prisma.orderItem.deleteMany({});
  await prisma.order.deleteMany({});
  await prisma.product.deleteMany({});
  await prisma.user.deleteMany({});

  // Create default admin user
  const adminPasswordHash = await bcrypt.hash('admin123', 10);
  const admin = await prisma.user.create({
    data: {
      email: 'admin@lohithnihalkirana.com',
      mobile: '9999999999',
      password: adminPasswordHash,
      name: 'Lohithnihal Kirana Sarakulu Admin',
      role: 'ADMIN',
    },
  });
  console.log(`Created admin user: ${admin.email} (Mobile: ${admin.mobile})`);

  console.log('Database successfully cleared of dummy products and seeded with Admin!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
