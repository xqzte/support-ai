import { Response, NextFunction } from 'express';
import { z } from 'zod';
import { Business } from '../models/Business';
import { AppError } from '../middleware/errorHandler.middleware';
import { AuthRequest } from '../middleware/auth.middleware';

const updateSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  industry: z.string().optional(),
  email: z.string().email().optional(),
  phone: z.string().optional(),
  website: z.string().url().optional().or(z.literal('')),
  address: z.string().optional(),
});

export async function getProfile(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const business = await Business.findById(req.businessId);
    if (!business) throw new AppError('Business not found', 404);
    res.json({ success: true, data: business });
  } catch (err) {
    next(err);
  }
}

export async function updateProfile(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const data = updateSchema.parse(req.body);
    const business = await Business.findByIdAndUpdate(
      req.businessId,
      { $set: data },
      { new: true, runValidators: true }
    );
    if (!business) throw new AppError('Business not found', 404);
    res.json({ success: true, data: business });
  } catch (err) {
    next(err);
  }
}
