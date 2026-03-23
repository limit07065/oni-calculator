import { prisma } from './prisma';

export async function getUserByOktaId(oktaId: string) {
  return await prisma.user.findUnique({
    where: { oktaId },
  });
}

export async function createOrUpdateUser(userData: {
  oktaId: string;
  email: string;
  name: string;
  picture?: string;
}) {
  return await prisma.user.upsert({
    where: { oktaId: userData.oktaId },
    update: {
      lastLoginAt: new Date(),
      name: userData.name,
      picture: userData.picture,
    },
    create: {
      oktaId: userData.oktaId,
      email: userData.email,
      name: userData.name,
      picture: userData.picture,
    },
  });
}

export async function logSync(
  userId: string,
  entityId: string,
  entityType: string,
  operation: string
) {
  await prisma.syncLog.create({
    data: {
      userId,
      entityId,
      entityType,
      operation,
    },
  });
}
