import { Request, Response, NextFunction } from 'express';
import { ApiResponse } from '../../../utils/ApiResponse';
import { customerQuerySchema } from './customers.validation';
import * as CustomerService from './customers.service';

export async function list(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const query = customerQuerySchema.parse(req.query);
    const { customers, total } = await CustomerService.listCustomers(query);
    res.status(200).json(
      ApiResponse.paginated(customers, { page: query.page, limit: query.limit, total })
    );
  } catch (err) {
    next(err);
  }
}

export async function getById(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const customer = await CustomerService.getCustomerDetail(req.params.id as string);
    res.status(200).json(ApiResponse.ok(customer));
  } catch (err) {
    next(err);
  }
}

export async function create(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const customer = await CustomerService.createCustomer(req.body);
    res.status(201).json(ApiResponse.created(customer, 'Customer created'));
  } catch (err) {
    next(err);
  }
}

export async function update(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const customer = await CustomerService.updateCustomer(req.params.id as string, req.body);
    res.status(200).json(ApiResponse.ok(customer));
  } catch (err) {
    next(err);
  }
}

export async function deactivate(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const customer = await CustomerService.deactivateCustomer(req.params.id as string);
    res.status(200).json(ApiResponse.ok(customer, 'Customer deactivated'));
  } catch (err) {
    next(err);
  }
}

export async function activate(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const customer = await CustomerService.activateCustomer(req.params.id as string);
    res.status(200).json(ApiResponse.ok(customer, 'Customer setup complete'));
  } catch (err) {
    next(err);
  }
}
