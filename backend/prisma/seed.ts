import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';
// import { faker } from '@faker-js/faker';

const prisma = new PrismaClient();

// addmin user seeding
async function main() {
  // Create admin user
  const adminPassword = await bcrypt.hash('admin123', 10);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@example.com' },
    update: {},
    create: {
      email: 'admin@example.com',
      passwordHash: adminPassword,
      isActive: true,
      fullName: 'Admin User',
      phone: '+1234567890',
      address: '123 Admin Street',
    },
  });

  console.log('Created admin user:', admin);

  console.log('Seeding finished.');
}

// dummy users seeding
// async function main() {
//   console.log('🌱 Starting seeding...');

//   // Clear existing data (optional)
//   await prisma.user.deleteMany();
//   console.log('🗑️  Cleared existing users');

//   // Generate fake users
//   const users = [];
//   const numberOfUsers = 50; // Adjust as needed

//   for (let i = 0; i < numberOfUsers; i++) {
//     const firstName = faker.person.firstName();
//     const lastName = faker.person.lastName();
//     const email = faker.internet.email({ firstName, lastName }).toLowerCase();

//     users.push({
//       email,
//       passwordHash: faker.internet.password(), // In real app, hash this
//       fullName: faker.person.fullName({ firstName, lastName }),
//       phone: faker.phone.number(),
//       address: faker.location.streetAddress(),
//       isActive: faker.datatype.boolean(0.8), // 80% chance of being active
//       createdAt: faker.date.past(),
//       updatedAt: faker.date.recent(),
//     });
//   }

//   // Insert users in batches for better performance
//   const batchSize = 10;
//   for (let i = 0; i < users.length; i += batchSize) {
//     const batch = users.slice(i, i + batchSize);
//     await prisma.user.createMany({ data: batch });
//     console.log(`✅ Inserted batch ${i / batchSize + 1}`);
//   }

//   console.log(`🎉 Seeded ${users.length} users successfully!`);
// }

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
