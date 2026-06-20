import prisma from '../../../lib/prisma';
import { ApiError } from '../../../utils/ApiError';
import type {
  CreateCarrierInput,
  UpdateCarrierInput,
  CarrierQuery,
  CreateCarrierServiceInput,
  UpdateCarrierServiceInput,
  LinkCarrierInput,
  UpdateCarrierLinkInput,
  AssignCarrierInput,
} from './carriers.validation';

async function generateCarrierCode(): Promise<string> {
  const last = await prisma.carrier.findFirst({
    orderBy: { carrierCode: 'desc' },
    select: { carrierCode: true },
  });
  const num = last ? parseInt(last.carrierCode.split('-')[1], 10) + 1 : 1;
  return `CARR-${String(num).padStart(3, '0')}`;
}

const CARRIER_SELECT = {
  id:          true,
  carrierCode: true,
  name:        true,
  scac:        true,
  country:     true,
  province:    true,
  status:      true,
  createdAt:   true,
  _count: { select: { customerCarriers: true } },
} as const;

// ── CARRIERS ─────────────────────────────────────────────────────────────────

export async function listCarriers(filters: CarrierQuery) {
  const { status, search, page, limit, withServices } = filters;
  const skip = (page - 1) * limit;

  const where = {
    ...(status ? { status } : {}),
    ...(search
      ? {
          OR: [
            { name:        { contains: search, mode: 'insensitive' as const } },
            { carrierCode: { contains: search, mode: 'insensitive' as const } },
            { scac:        { contains: search, mode: 'insensitive' as const } },
          ],
        }
      : {}),
  };

  const baseQuery = { where, skip, take: limit, orderBy: { createdAt: 'desc' as const } };

  const [carriers, total] = await Promise.all([
    withServices
      ? prisma.carrier.findMany({
          ...baseQuery,
          include: {
            services: {
              where:   { isActive: true },
              orderBy: { serviceCode: 'asc' as const },
              select:  { id: true, serviceCode: true, serviceName: true, serviceType: true, transitDays: true },
            },
            _count: { select: { customerCarriers: true } },
          },
        })
      : prisma.carrier.findMany({ ...baseQuery, select: CARRIER_SELECT }),
    prisma.carrier.count({ where }),
  ]);

  return { carriers, total };
}

export async function getCarrierById(id: string) {
  const carrier = await prisma.carrier.findUnique({
    where: { id },
    include: {
      services: { orderBy: { serviceCode: 'asc' } },
      _count:   { select: { customerCarriers: true } },
    },
  });
  if (!carrier) throw ApiError.notFound('CARRIER_NOT_FOUND');
  return carrier;
}

export async function createCarrier(data: CreateCarrierInput) {
  if (data.scac) {
    const existing = await prisma.carrier.findFirst({ where: { scac: data.scac } });
    if (existing) throw new ApiError('CARRIER_SCAC_CONFLICT');
  }

  const carrierCode = await generateCarrierCode();
  return prisma.carrier.create({ data: { ...data, carrierCode } });
}

export async function updateCarrier(id: string, data: UpdateCarrierInput) {
  await getCarrierById(id);

  if (data.scac) {
    const existing = await prisma.carrier.findFirst({ where: { scac: data.scac, NOT: { id } } });
    if (existing) throw new ApiError('CARRIER_SCAC_CONFLICT');
  }

  return prisma.carrier.update({ where: { id }, data });
}

export async function deactivateCarrier(id: string) {
  await getCarrierById(id);
  return prisma.carrier.update({ where: { id }, data: { status: 'INACTIVE' } });
}

// ── CARRIER SERVICES ─────────────────────────────────────────────────────────

export async function addService(carrierId: string, data: CreateCarrierServiceInput) {
  await getCarrierById(carrierId);

  const existing = await prisma.carrierService.findUnique({
    where: { carrierId_serviceCode: { carrierId, serviceCode: data.serviceCode } },
  });
  if (existing) throw new ApiError('CARRIER_SERVICE_CODE_CONFLICT');

  return prisma.carrierService.create({ data: { ...data, carrierId } });
}

export async function updateService(
  carrierId: string,
  serviceId: string,
  data: UpdateCarrierServiceInput,
) {
  const service = await prisma.carrierService.findFirst({ where: { id: serviceId, carrierId } });
  if (!service) throw ApiError.notFound('CARRIER_SERVICE_NOT_FOUND');
  return prisma.carrierService.update({ where: { id: serviceId }, data });
}

export async function deactivateService(carrierId: string, serviceId: string) {
  return updateService(carrierId, serviceId, { isActive: false });
}

// ── CUSTOMER-CARRIER LINKS ────────────────────────────────────────────────────

export async function getCustomerCarriers(customerId: string) {
  return prisma.customerCarrier.findMany({
    where: { customerId },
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
  });
}

export async function linkCarrierToCustomer(customerId: string, data: LinkCarrierInput) {
  const carrier = await prisma.carrier.findUnique({ where: { id: data.carrierId } });
  if (!carrier) throw ApiError.notFound('CARRIER_NOT_FOUND');

  const existing = await prisma.customerCarrier.findUnique({
    where: { customerId_carrierId: { customerId, carrierId: data.carrierId } },
  });
  if (existing) throw new ApiError('CUSTOMER_CARRIER_CONFLICT');

  return prisma.customerCarrier.create({
    data: {
      customerId,
      carrierId:     data.carrierId,
      accountNumber: data.accountNumber,
      isPreferred:   data.isPreferred,
      notes:         data.notes,
    },
    include: {
      carrier: {
        select: { id: true, carrierCode: true, name: true, scac: true, status: true },
      },
    },
  });
}

export async function updateCarrierLink(
  customerId: string,
  carrierId: string,
  data: UpdateCarrierLinkInput,
) {
  const link = await prisma.customerCarrier.findUnique({
    where: { customerId_carrierId: { customerId, carrierId } },
  });
  if (!link) throw ApiError.notFound('CUSTOMER_CARRIER_NOT_FOUND');

  return prisma.customerCarrier.update({
    where: { customerId_carrierId: { customerId, carrierId } },
    data,
    include: {
      carrier: {
        select: { id: true, carrierCode: true, name: true, scac: true, status: true },
      },
    },
  });
}

export async function unlinkCarrierFromCustomer(customerId: string, carrierId: string) {
  const link = await prisma.customerCarrier.findUnique({
    where: { customerId_carrierId: { customerId, carrierId } },
  });
  if (!link) throw ApiError.notFound('CUSTOMER_CARRIER_NOT_FOUND');

  await prisma.customerCarrier.delete({
    where: { customerId_carrierId: { customerId, carrierId } },
  });
}

// ── STEPPER: assign carrier + services atomically ─────────────────────────────

const CUSTOMER_CARRIER_DETAIL = {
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
} as const;

export async function assignCarrierToCustomer(customerId: string, data: AssignCarrierInput) {
  const carrier = await prisma.carrier.findUnique({ where: { id: data.carrierId } });
  if (!carrier) throw ApiError.notFound('CARRIER_NOT_FOUND');

  const existing = await prisma.customerCarrier.findUnique({
    where: { customerId_carrierId: { customerId, carrierId: data.carrierId } },
  });
  if (existing) throw new ApiError('CUSTOMER_CARRIER_CONFLICT');

  return prisma.$transaction(async (tx) => {
    const link = await tx.customerCarrier.create({
      data: {
        customerId,
        carrierId:     data.carrierId,
        accountNumber: data.accountNumber ?? null,
        isPreferred:   data.isPreferred,
        notes:         data.notes ?? null,
      },
    });

    if (data.serviceIds.length > 0) {
      const validServices = await tx.carrierService.findMany({
        where: { id: { in: data.serviceIds }, carrierId: data.carrierId, isActive: true },
        select: { id: true },
      });
      if (validServices.length !== data.serviceIds.length) {
        throw new ApiError('CUSTOMER_CARRIER_SERVICE_NOT_FOUND');
      }

      await tx.customerCarrierService.createMany({
        data: data.serviceIds.map(carrierServiceId => ({
          customerCarrierId: link.id,
          carrierServiceId,
        })),
      });
    }

    return tx.customerCarrier.findUnique({
      where:   { id: link.id },
      include: CUSTOMER_CARRIER_DETAIL,
    });
  });
}

export async function removeCarrierAssignment(customerId: string, carrierId: string) {
  const link = await prisma.customerCarrier.findUnique({
    where: { customerId_carrierId: { customerId, carrierId } },
  });
  if (!link) throw ApiError.notFound('CUSTOMER_CARRIER_NOT_FOUND');

  await prisma.$transaction(async (tx) => {
    await tx.customerCarrierService.deleteMany({ where: { customerCarrierId: link.id } });
    await tx.customerCarrier.delete({ where: { id: link.id } });
  });
}
