import { Request, Response, NextFunction } from 'express';
import { OAuth2Client } from 'google-auth-library';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { User } from '../models/User';
import { Business } from '../models/Business';
import { env } from '../config/env';
import { AppError } from '../middleware/errorHandler.middleware';

const client = new OAuth2Client(env.GOOGLE_CLIENT_ID);

const googleSchema = z.object({
  credential: z.string().min(1),
});

function signTokens(userId: string, businessId?: string) {
  const accessToken = jwt.sign({ userId, businessId }, env.JWT_SECRET, { expiresIn: '15m' });
  const refreshToken = jwt.sign({ userId }, env.JWT_REFRESH_SECRET, { expiresIn: '30d' });
  return { accessToken, refreshToken };
}

export async function googleAuth(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { credential } = googleSchema.parse(req.body);

    const ticket = await client.verifyIdToken({
      idToken: credential,
      audience: env.GOOGLE_CLIENT_ID,
    });

    const payload = ticket.getPayload();
    if (!payload?.email) throw new AppError('Invalid Google token', 401);

    const { email, given_name, family_name, sub: googleId } = payload;

    let user = await User.findOne({ email: email.toLowerCase() });

    if (!user) {
      // New user — create account with Google
      user = new User({
        email: email.toLowerCase(),
        passwordHash: `google:${googleId}`, // placeholder — not used for Google users
        firstName: given_name ?? email.split('@')[0],
        lastName: family_name ?? '',
        role: 'owner',
      });
      await user.save();

      const business = await Business.create({
        ownerId: user._id,
        name: `${user.firstName}'s Business`,
        industry: 'Other',
        email: email.toLowerCase(),
        phone: '0000000000',
      });

      user.businessId = business._id as typeof user.businessId;
    }

    const { accessToken, refreshToken } = signTokens(
      user._id.toString(),
      user.businessId?.toString()
    );

    user.refreshToken = refreshToken;
    await user.save();

    res.json({
      success: true,
      data: {
        user: {
          _id: user._id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          businessId: user.businessId,
          role: user.role,
        },
        accessToken,
        refreshToken,
      },
    });
  } catch (err) {
    next(err);
  }
}
