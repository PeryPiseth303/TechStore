import { PrismaClient, UserRole } from "@prisma/client";
import * as argon2 from "argon2";

const prisma = new PrismaClient();

async function main() {
  const hash = await argon2.hash("AdminPassword123!", {
    type: argon2.argon2id,
    memoryCost: 65536,
    timeCost: 3,
    parallelism: 4,
  });

  const customerHash = await argon2.hash("CustomerPassword123!#", {
    type: argon2.argon2id,
    memoryCost: 65536,
    timeCost: 3,
    parallelism: 4,
  });

  // 1. Ensure admin@techstore.com exists as SUPER_ADMIN
  await prisma.user.upsert({
    where: { email: "admin@techstore.com" },
    update: {
      role: UserRole.SUPER_ADMIN,
      passwordHash: hash,
      twoFactorEnabled: false,
      twoFactorSecret: null,
      failedLoginAttempts: 0,
      lockoutUntil: null,
    },
    create: {
      email: "admin@techstore.com",
      name: "Super Admin",
      passwordHash: hash,
      role: UserRole.SUPER_ADMIN,
      isEmailVerified: true,
      twoFactorEnabled: false,
    },
  });

  // 2. Ensure superadmin@techstore.com exists and twoFactorEnabled is false
  await prisma.user.upsert({
    where: { email: "superadmin@techstore.com" },
    update: {
      role: UserRole.SUPER_ADMIN,
      passwordHash: hash,
      twoFactorEnabled: false,
      twoFactorSecret: null,
      failedLoginAttempts: 0,
      lockoutUntil: null,
    },
    create: {
      email: "superadmin@techstore.com",
      name: "Marcus Vance",
      passwordHash: hash,
      role: UserRole.SUPER_ADMIN,
      isEmailVerified: true,
      twoFactorEnabled: false,
    },
  });

  // 3. Ensure manager@techstore.com
  await prisma.user.upsert({
    where: { email: "manager@techstore.com" },
    update: {
      role: UserRole.MANAGER,
      passwordHash: hash,
      twoFactorEnabled: false,
      twoFactorSecret: null,
      failedLoginAttempts: 0,
      lockoutUntil: null,
    },
    create: {
      email: "manager@techstore.com",
      name: "Elena Rostova",
      passwordHash: hash,
      role: UserRole.MANAGER,
      isEmailVerified: true,
      twoFactorEnabled: false,
    },
  });

  // 4. Ensure customer@techstore.com
  await prisma.user.upsert({
    where: { email: "customer@techstore.com" },
    update: {
      role: UserRole.CUSTOMER,
      passwordHash: customerHash,
      twoFactorEnabled: false,
      twoFactorSecret: null,
      failedLoginAttempts: 0,
      lockoutUntil: null,
    },
    create: {
      email: "customer@techstore.com",
      name: "Alexander Wright",
      passwordHash: customerHash,
      role: UserRole.CUSTOMER,
      isEmailVerified: true,
      twoFactorEnabled: false,
    },
  });

  console.log("Users synced successfully!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
