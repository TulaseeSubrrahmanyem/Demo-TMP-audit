import prisma from '../../../lib/prisma';
import { ApiError } from '../../../utils/ApiError';
import type { CreateCustomerInput, UpdateCustomerInput } from './customers.validation';
import type { CustomerFilters } from './customers.types';

async function generateCustomerCode(): Promise<string> {
  const last = await prisma.customer.findFirst({
    orderBy: { createdAt: 'desc' },
    select: { customerCode: true },
  });
  const num = last ? parseInt(last.customerCode.split('-')[1], 10) + 1 : 1024;
  return `CUST-${num}`;
}

export async function listCustomers(filters: CustomerFilters) {
  const { status, search, page, limit } = filters;
  const skip = (page - 1) * limit;

  const where = {
    ...(status ? { status } : {}),
    ...(search
      ? {
          OR: [
            { name:          { contains: search, mode: 'insensitive' as const } },
            { customerCode:  { contains: search, mode: 'insensitive' as const } },
            { contactEmail:  { contains: search, mode: 'insensitive' as const } },
            { contactName:   { contains: search, mode: 'insensitive' as const } },
          ],
        }
      : {}),
  };

  const [customers, total] = await Promise.all([
    prisma.customer.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
      select: {
        id:           true,
        customerCode: true,
        name:         true,
        status:       true,
        contactName:  true,
        contactEmail: true,
        province:     true,
        industry:     true,
        createdAt:    true,
        _count: { select: { customerCarriers: true } },
      },
    }),
    prisma.customer.count({ where }),
  ]);

  return { customers, total };
}

export async function getCustomerById(id: string) {
  const customer = await prisma.customer.findUnique({ where: { id } });
  if (!customer) throw ApiError.notFound('CUSTOMER_NOT_FOUND');
  return customer;
}

export async function getCustomerDetail(id: string) {
  const customer = await prisma.customer.findUnique({
    where: { id },
    include: {
      customerCarriers: {
        include: {
          carrier: {
            select: { id: true, carrierCode: true, name: true, scac: true, status: true },
          },
          customerCarrierServices: {
            where:   { isActive: true },
            include: {
              carrierService: {
                select: { id: true, serviceCode: true, serviceName: true, serviceType: true, isActive: true },
              },
            },
          },
        },
        orderBy: [{ isPreferred: 'desc' }, { createdAt: 'asc' }],
      },
    },
  });
  if (!customer) throw ApiError.notFound('CUSTOMER_NOT_FOUND');

  // Derive which stepper step is pending so the frontend can resume correctly.
  // null means setup is complete (status ACTIVE).
  const setupStep =
    customer.status === 'ACTIVE'
      ? null
      : customer.customerCarriers.length === 0
        ? 2
        : 3;

  return { ...customer, setupStep };
}

export async function createCustomer(data: CreateCustomerInput) {
  const customerCode = await generateCustomerCode();

  return prisma.customer.create({
    data: { ...data, customerCode },
  });
}

export async function updateCustomer(id: string, data: UpdateCustomerInput) {
  await getCustomerById(id);

  return prisma.customer.update({
    where: { id },
    data,
  });
}

export async function deactivateCustomer(id: string) {
  await getCustomerById(id);

  return prisma.customer.update({
    where: { id },
    data: { status: 'INACTIVE' },
  });
}

export async function activateCustomer(id: string) {
  const customer = await getCustomerById(id);
  if (customer.status === 'ACTIVE') throw new ApiError('CUSTOMER_ALREADY_ACTIVE');

  return prisma.customer.update({
    where: { id },
    data: { status: 'ACTIVE' },
  });
}
