import prisma from "../lib/prisma";

export const createTenant = async (name: string) => {
  const tenant = await prisma.tenant.create({
    data: {
      name,
    },
  });

  return tenant;
};

export const getTenantById = async (id: string) => {
  return prisma.tenant.findUnique({
    where: {
      id,
    },
  });
};
