import { PrismaClient, Role } from '@shared/prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

const createUserObject = async ({
  email,
  firstName,
  lastName,
  password,
  role,
}: {
  email: string;
  firstName: string;
  lastName: string;
  password: string;
  role: Role;
}) => {
  const hashedPassword = await bcrypt.hash(password, 10);

  return {
    email,
    firstName,
    lastName,
    passwordHash: hashedPassword,
    role,
  };
};

async function main() {
  const adminUser = await createUserObject({
    email: 'admin@localhost',
    firstName: 'Admin',
    lastName: 'Admin',
    password: 'Admin',
    role: 'Admin',
  });

  const memberUser = await createUserObject({
    email: 'member@localhost',
    firstName: 'Member',
    lastName: 'Member',
    password: 'Member',
    role: 'Member',
  });

  await prisma.user.upsert({
    where: { email: adminUser.email },
    update: {},
    create: adminUser,
  });

  await prisma.user.upsert({
    where: { email: memberUser.email },
    update: {},
    create: memberUser,
  });
}

main()
  .then(() => console.log('✅ Seeded Admin & Member users'))
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
