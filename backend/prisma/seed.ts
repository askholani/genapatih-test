import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('Start seeding...');

  // Create admin user
  const adminPassword = await bcrypt.hash('admin123', 10);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@example.com' },
    update: {},
    create: {
      email: 'admin@example.com',
      passwordHash: adminPassword,
      role: 'admin',
      isActive: true,
      profile: {
        create: {
          fullName: 'Admin User',
          phone: '+1234567890',
          address: '123 Admin Street',
        },
      },
    },
  });

  console.log('Created admin user:', admin);

  // Create regular users
  const user1Password = await bcrypt.hash('password123', 10);
  const user1 = await prisma.user.upsert({
    where: { email: 'john@example.com' },
    update: {},
    create: {
      email: 'john@example.com',
      passwordHash: user1Password,
      role: 'user',
      isActive: true,
      profile: {
        create: {
          fullName: 'John Doe',
          phone: '+1234567891',
          address: '456 User Avenue',
        },
      },
    },
  });

  console.log('Created user 1:', user1);

  const user2Password = await bcrypt.hash('password123', 10);
  const user2 = await prisma.user.upsert({
    where: { email: 'jane@example.com' },
    update: {},
    create: {
      email: 'jane@example.com',
      passwordHash: user2Password,
      role: 'user',
      isActive: true,
      profile: {
        create: {
          fullName: 'Jane Smith',
          phone: '+1234567892',
          address: '789 Developer Road',
        },
      },
    },
  });

  console.log('Created user 2:', user2);

  console.log('Seeding finished.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
