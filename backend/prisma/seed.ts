import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import { faker } from '@faker-js/faker';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting seeding...');

  const adminPassword = await bcrypt.hash('admin123', 10);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@example.com' },
    update: {},
    create: {
      email: 'admin@example.com',
      passwordHash: adminPassword,
      role: 'admin',
      isActive: true,
      name: 'Admin User',
      phone: '+1234567890',
      birthDate: new Date('1990-01-01'),
      address: '123 Admin Street',
    },
  });

  await prisma.user.deleteMany();
  console.log('🗑️  Cleared existing users');

  const users = [];
  const numberOfUsers = 100;

  for (let i = 0; i < numberOfUsers; i++) {
    const firstName = faker.person.firstName();
    const lastName = faker.person.lastName();
    const email = faker.internet.email({ firstName, lastName }).toLowerCase();

    users.push({
      email,
      role: 'user',
      passwordHash: faker.internet.password(),
      name: faker.person.fullName({ firstName, lastName }),
      phone: faker.phone.number(),
      address: faker.location.streetAddress(),
      isActive: faker.datatype.boolean(0.8),
      birthDate: faker.date.birthdate({ min: 18, max: 65, mode: 'age' }),
      createdAt: faker.date.past(),
      updatedAt: faker.date.recent(),
    });
  }

  users.push(admin);

  const batchSize = 10;
  for (let i = 0; i < users.length; i += batchSize) {
    const batch = users.slice(i, i + batchSize);
    await prisma.user.createMany({ data: batch });
    console.log(`✅ Inserted batch ${i / batchSize + 1}`);
  }

  console.log(`🎉 Seeded ${users.length} users successfully!`);
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
