import { Request, Response, NextFunction } from 'express';
import { ApiResponse } from '../../../utils/ApiResponse';
import { carrierQuerySchema } from './carriers.validation';
import * as CarrierService from './carriers.service';

// ── CARRIER CRUD ─────────────────────────────────────────────────────────────

export async function list(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const query = carrierQuerySchema.parse(req.query);
    const { carriers, total } = await CarrierService.listCarriers(query);
    res.status(200).json(
      ApiResponse.paginated(carriers, { page: query.page, limit: query.limit, total })
    );
  } catch (err) {
    next(err);
  }
}

export async function getById(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const carrier = await CarrierService.getCarrierById(req.params.id as string);
    res.status(200).json(ApiResponse.ok(carrier));
  } catch (err) {
    next(err);
  }
}

export async function create(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const carrier = await CarrierService.createCarrier(req.body);
    res.status(201).json(ApiResponse.created(carrier, 'Carrier created'));
  } catch (err) {
    next(err);
  }
}

export async function update(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const carrier = await CarrierService.updateCarrier(req.params.id as string, req.body);
    res.status(200).json(ApiResponse.ok(carrier));
  } catch (err) {
    next(err);
  }
}

export async function deactivate(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const carrier = await CarrierService.deactivateCarrier(req.params.id as string);
    res.status(200).json(ApiResponse.ok(carrier, 'Carrier deactivated'));
  } catch (err) {
    next(err);
  }
}

// ── CARRIER SERVICES ─────────────────────────────────────────────────────────

export async function addService(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const service = await CarrierService.addService(req.params.id as string, req.body);
    res.status(201).json(ApiResponse.created(service, 'Service added'));
  } catch (err) {
    next(err);
  }
}

export async function updateService(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const service = await CarrierService.updateService(
      req.params.id as string,
      req.params.serviceId as string,
      req.body,
    );
    res.status(200).json(ApiResponse.ok(service));
  } catch (err) {
    next(err);
  }
}

export async function deactivateService(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const service = await CarrierService.deactivateService(
      req.params.id as string,
      req.params.serviceId as string,
    );
    res.status(200).json(ApiResponse.ok(service, 'Service deactivated'));
  } catch (err) {
    next(err);
  }
}

// ── CUSTOMER-CARRIER LINKS (mounted on /customers/:id/carriers) ───────────────

export async function getCustomerCarriers(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const links = await CarrierService.getCustomerCarriers(req.params.id as string);
    res.status(200).json(ApiResponse.ok(links));
  } catch (err) {
    next(err);
  }
}

export async function linkCarrier(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const link = await CarrierService.linkCarrierToCustomer(req.params.id as string, req.body);
    res.status(201).json(ApiResponse.created(link, 'Carrier linked'));
  } catch (err) {
    next(err);
  }
}

export async function updateCarrierLink(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const link = await CarrierService.updateCarrierLink(
      req.params.id as string,
      req.params.carrierId as string,
      req.body,
    );
    res.status(200).json(ApiResponse.ok(link));
  } catch (err) {
    next(err);
  }
}

export async function unlinkCarrier(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    await CarrierService.unlinkCarrierFromCustomer(
      req.params.id as string,
      req.params.carrierId as string,
    );
    res.status(200).json(ApiResponse.ok(null, 'Carrier unlinked'));
  } catch (err) {
    next(err);
  }
}

export async function assignCarrier(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const link = await CarrierService.assignCarrierToCustomer(req.params.id as string, req.body);
    res.status(201).json(ApiResponse.created(link, 'Carrier assigned'));
  } catch (err) {
    next(err);
  }
}

export async function removeCarrierAssignment(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    await CarrierService.removeCarrierAssignment(
      req.params.id as string,
      req.params.carrierId as string,
    );
    res.status(200).json(ApiResponse.ok(null, 'Carrier removed'));
  } catch (err) {
    next(err);
  }
}
