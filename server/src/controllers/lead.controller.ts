import { Response, NextFunction } from 'express';
import { z } from 'zod';
import { Lead } from '../models/Lead';
import { AppError } from '../middleware/errorHandler.middleware';
import { AuthRequest } from '../middleware/auth.middleware';

const updateSchema = z.object({
  status: z.enum(['new', 'contacted', 'converted']).optional(),
  notes: z.string().optional(),
  name: z.string().optional(),
  phone: z.string().optional(),
  email: z.string().email().optional(),
});

export async function listLeads(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const status = req.query.status as string | undefined;
    const search = req.query.search as string | undefined;

    const filter: Record<string, unknown> = { businessId: req.businessId };
    if (status) filter.status = status;
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }

    const [leads, total] = await Promise.all([
      Lead.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
      Lead.countDocuments(filter),
    ]);

    res.json({
      success: true,
      data: leads,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (err) {
    next(err);
  }
}

export async function updateLead(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const data = updateSchema.parse(req.body);
    const lead = await Lead.findOneAndUpdate(
      { _id: req.params.id, businessId: req.businessId },
      { $set: data },
      { new: true }
    );
    if (!lead) throw new AppError('Lead not found', 404);
    res.json({ success: true, data: lead });
  } catch (err) {
    next(err);
  }
}

export async function exportLeadsCSV(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const leads = await Lead.find({ businessId: req.businessId }).sort({ createdAt: -1 });

    const header = 'Name,Phone,Email,Status,Source,Notes,Created At\n';
    const rows = leads.map((l) =>
      [
        l.name ?? '',
        l.phone ?? '',
        l.email ?? '',
        l.status,
        l.source,
        (l.notes ?? '').replace(/,/g, ';'),
        l.createdAt.toISOString(),
      ].join(',')
    );

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=leads.csv');
    res.send(header + rows.join('\n'));
  } catch (err) {
    next(err);
  }
}
