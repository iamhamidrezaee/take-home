import { type Request, type Response, type NextFunction } from 'express';
import { betterAuth } from 'better-auth';
import { fromNodeHeaders } from 'better-auth/node';
import { Pool } from 'pg';
import { prisma } from './db.js';

// ---------------------------------------------------------------------------
// Better Auth instance (shared secret + DB with the frontend auth provider)
// Used exclusively for server-side session validation in API middleware.
// ---------------------------------------------------------------------------
const connectionString = process.env.DATABASE_URL!;

export const auth = betterAuth({
  database: new Pool({ connectionString }),
  secret: process.env.BETTER_AUTH_SECRET,
  baseURL: process.env.BETTER_AUTH_URL || 'http://localhost:3847',
  emailAndPassword: { enabled: true },
  advanced: { disableCSRFCheck: true },
});

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface AuthRequest extends Request {
  user?: {
    id: string;
    email: string;
    role: 'SPONSOR' | 'PUBLISHER';
    sponsorId?: string;
    publisherId?: string;
  };
}

// ---------------------------------------------------------------------------
// Authentication middleware
// Validates the session cookie via Better Auth, looks up the user's role
// (sponsor or publisher) and attaches it to `req.user`.
// Returns 401 if no valid session exists.
// ---------------------------------------------------------------------------
export async function authMiddleware(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const session = await auth.api.getSession({
      headers: fromNodeHeaders(req.headers),
    });

    if (!session?.user) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const userId = session.user.id;
    const email = session.user.email;

    // Determine whether the authenticated user is a sponsor or publisher
    const sponsor = await prisma.sponsor.findUnique({
      where: { userId },
      select: { id: true },
    });

    if (sponsor) {
      req.user = { id: userId, email, role: 'SPONSOR', sponsorId: sponsor.id };
      next();
      return;
    }

    const publisher = await prisma.publisher.findUnique({
      where: { userId },
      select: { id: true },
    });

    if (publisher) {
      req.user = { id: userId, email, role: 'PUBLISHER', publisherId: publisher.id };
      next();
      return;
    }

    // User is authenticated but has no role assigned
    req.user = { id: userId, email, role: 'SPONSOR' };
    next();
  } catch {
    res.status(401).json({ error: 'Unauthorized' });
  }
}

// ---------------------------------------------------------------------------
// Role-based authorization middleware
// Must be applied AFTER authMiddleware. Returns 403 if the user's role is
// not in the allowedRoles list.
// ---------------------------------------------------------------------------
export function roleMiddleware(allowedRoles: Array<'SPONSOR' | 'PUBLISHER'>) {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      res.status(403).json({ error: 'Insufficient permissions' });
      return;
    }
    next();
  };
}
