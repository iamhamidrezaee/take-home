import { Router, type Request, type Response, type IRouter } from 'express';
import { prisma } from '../db.js';
import { clampValue, getParam, parsePagination } from '../utils/helpers.js';
import { authMiddleware, type AuthRequest } from '../auth.js';

const router: IRouter = Router();

// GET /api/ad-slots - List ad slots (public for marketplace browsing)
router.get('/', async (req: Request, res: Response) => {
  try {
    const { publisherId, type, available, search, category, sort, page, limit } = req.query;

    const rawSearch = getParam(search).trim();
    const rawCategory = getParam(category).trim();
    const rawSort = getParam(sort).trim();

    const where = {
      ...(publisherId && { publisherId: getParam(publisherId) }),
      ...(type && {
        type: type as string as 'DISPLAY' | 'VIDEO' | 'NATIVE' | 'NEWSLETTER' | 'PODCAST',
      }),
      ...(available === 'true' && { isAvailable: true }),
      ...(rawCategory && {
        publisher: {
          category: {
            equals: rawCategory,
            mode: 'insensitive' as const,
          },
        },
      }),
      ...(rawSearch && {
        OR: [
          { name: { contains: rawSearch, mode: 'insensitive' as const } },
          { description: { contains: rawSearch, mode: 'insensitive' as const } },
          {
            publisher: {
              name: { contains: rawSearch, mode: 'insensitive' as const },
            },
          },
        ],
      }),
    };

    const orderBy =
      rawSort === 'price_asc'
        ? { basePrice: 'asc' as const }
        : rawSort === 'newest'
          ? { createdAt: 'desc' as const }
          : rawSort === 'most_placements'
            ? { placements: { _count: 'desc' as const } }
            : { basePrice: 'desc' as const };

    // Keep backwards compatibility for existing dashboard calls that expect an array.
    const isMarketplaceQuery = [search, category, sort, page, limit].some((param) => !!param);
    if (!isMarketplaceQuery) {
      const adSlots = await prisma.adSlot.findMany({
        where,
        include: {
          publisher: {
            select: {
              id: true,
              name: true,
              category: true,
              monthlyViews: true,
              subscriberCount: true,
              isVerified: true,
            },
          },
          _count: { select: { placements: true } },
        },
        orderBy,
      });

      res.json(adSlots);
      return;
    }

    const pagination = parsePagination({
      page: getParam(page) || undefined,
      limit: getParam(limit) || undefined,
    });
    const safeLimit = clampValue(pagination.limit, 1, 24);
    const safePage = Math.max(1, pagination.page);
    const skip = (safePage - 1) * safeLimit;

    const [adSlots, total] = await Promise.all([
      prisma.adSlot.findMany({
        where,
        include: {
          publisher: {
            select: {
              id: true,
              name: true,
              category: true,
              monthlyViews: true,
              subscriberCount: true,
              isVerified: true,
            },
          },
          _count: { select: { placements: true } },
        },
        orderBy,
        skip,
        take: safeLimit,
      }),
      prisma.adSlot.count({ where }),
    ]);

    const totalPages = Math.max(1, Math.ceil(total / safeLimit));
    res.json({
      data: adSlots,
      meta: {
        total,
        page: safePage,
        limit: safeLimit,
        totalPages,
        hasNextPage: safePage < totalPages,
        hasPreviousPage: safePage > 1,
      },
    });
  } catch (error) {
    console.error('Error fetching ad slots:', error);
    res.status(500).json({ error: 'Failed to fetch ad slots' });
  }
});

// GET /api/ad-slots/:id - Get single ad slot (public for marketplace detail view)
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const id = getParam(req.params.id);
    const adSlot = await prisma.adSlot.findUnique({
      where: { id },
      include: {
        publisher: true,
        placements: {
          include: {
            campaign: { select: { id: true, name: true, status: true } },
          },
        },
      },
    });

    if (!adSlot) {
      res.status(404).json({ error: 'Ad slot not found' });
      return;
    }

    res.json(adSlot);
  } catch (error) {
    console.error('Error fetching ad slot:', error);
    res.status(500).json({ error: 'Failed to fetch ad slot' });
  }
});

// POST /api/ad-slots - Create new ad slot (auth required, publisher only)
router.post('/', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    if (req.user?.role !== 'PUBLISHER' || !req.user.publisherId) {
      res.status(403).json({ error: 'Only publishers can create ad slots' });
      return;
    }

    const { name, description, type, position, width, height, basePrice } = req.body;

    if (!name || !type || !basePrice) {
      res.status(400).json({
        error: 'Name, type, and basePrice are required',
      });
      return;
    }

    if (typeof basePrice !== 'number' || basePrice <= 0) {
      res.status(400).json({ error: 'basePrice must be a positive number' });
      return;
    }

    const validTypes = ['DISPLAY', 'VIDEO', 'NATIVE', 'NEWSLETTER', 'PODCAST'];
    if (!validTypes.includes(type)) {
      res.status(400).json({ error: `type must be one of: ${validTypes.join(', ')}` });
      return;
    }

    const adSlot = await prisma.adSlot.create({
      data: {
        name,
        description,
        type,
        position,
        width,
        height,
        basePrice,
        publisherId: req.user.publisherId,
      },
      include: {
        publisher: { select: { id: true, name: true } },
      },
    });

    res.status(201).json(adSlot);
  } catch (error) {
    console.error('Error creating ad slot:', error);
    res.status(500).json({ error: 'Failed to create ad slot' });
  }
});

// POST /api/ad-slots/:id/book - Book an ad slot (auth required, sponsor only)
router.post('/:id/book', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    if (req.user?.role !== 'SPONSOR' || !req.user.sponsorId) {
      res.status(403).json({ error: 'Only sponsors can book ad slots' });
      return;
    }

    const id = getParam(req.params.id);
    const { message } = req.body;

    const adSlot = await prisma.adSlot.findUnique({
      where: { id },
      include: { publisher: true },
    });

    if (!adSlot) {
      res.status(404).json({ error: 'Ad slot not found' });
      return;
    }

    if (!adSlot.isAvailable) {
      res.status(400).json({ error: 'Ad slot is no longer available' });
      return;
    }

    const updatedSlot = await prisma.adSlot.update({
      where: { id },
      data: { isAvailable: false },
      include: {
        publisher: { select: { id: true, name: true } },
      },
    });

    console.log(
      `Ad slot ${id} booked by sponsor ${req.user.sponsorId}. Message: ${message || 'None'}`,
    );

    res.json({
      success: true,
      message: 'Ad slot booked successfully!',
      adSlot: updatedSlot,
    });
  } catch (error) {
    console.error('Error booking ad slot:', error);
    res.status(500).json({ error: 'Failed to book ad slot' });
  }
});

// PUT /api/ad-slots/:id - Update ad slot (auth required, publisher only)
router.put('/:id', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    if (req.user?.role !== 'PUBLISHER' || !req.user.publisherId) {
      res.status(403).json({ error: 'Only publishers can update ad slots' });
      return;
    }

    const id = getParam(req.params.id);

    const existing = await prisma.adSlot.findFirst({
      where: { id, publisherId: req.user.publisherId },
    });

    if (!existing) {
      res.status(404).json({ error: 'Ad slot not found' });
      return;
    }

    const { name, description, type, position, width, height, basePrice, cpmFloor, isAvailable } =
      req.body;

    if (basePrice !== undefined && (typeof basePrice !== 'number' || basePrice <= 0)) {
      res.status(400).json({ error: 'basePrice must be a positive number' });
      return;
    }

    const validTypes = ['DISPLAY', 'VIDEO', 'NATIVE', 'NEWSLETTER', 'PODCAST'];
    if (type !== undefined && !validTypes.includes(type)) {
      res.status(400).json({ error: `type must be one of: ${validTypes.join(', ')}` });
      return;
    }

    const adSlot = await prisma.adSlot.update({
      where: { id },
      data: {
        ...(name !== undefined && { name }),
        ...(description !== undefined && { description }),
        ...(type !== undefined && { type }),
        ...(position !== undefined && { position }),
        ...(width !== undefined && { width }),
        ...(height !== undefined && { height }),
        ...(basePrice !== undefined && { basePrice }),
        ...(cpmFloor !== undefined && { cpmFloor }),
        ...(isAvailable !== undefined && { isAvailable }),
      },
      include: {
        publisher: { select: { id: true, name: true } },
      },
    });

    res.json(adSlot);
  } catch (error) {
    console.error('Error updating ad slot:', error);
    res.status(500).json({ error: 'Failed to update ad slot' });
  }
});

// DELETE /api/ad-slots/:id - Delete ad slot (auth required, publisher only)
router.delete('/:id', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    if (req.user?.role !== 'PUBLISHER' || !req.user.publisherId) {
      res.status(403).json({ error: 'Only publishers can delete ad slots' });
      return;
    }

    const id = getParam(req.params.id);

    const existing = await prisma.adSlot.findFirst({
      where: { id, publisherId: req.user.publisherId },
    });

    if (!existing) {
      res.status(404).json({ error: 'Ad slot not found' });
      return;
    }

    await prisma.adSlot.delete({ where: { id } });
    res.status(204).send();
  } catch (error) {
    console.error('Error deleting ad slot:', error);
    res.status(500).json({ error: 'Failed to delete ad slot' });
  }
});

// POST /api/ad-slots/:id/unbook - Reset ad slot to available (for testing)
router.post('/:id/unbook', async (req: Request, res: Response) => {
  try {
    const id = getParam(req.params.id);

    const updatedSlot = await prisma.adSlot.update({
      where: { id },
      data: { isAvailable: true },
      include: {
        publisher: { select: { id: true, name: true } },
      },
    });

    res.json({
      success: true,
      message: 'Ad slot is now available again',
      adSlot: updatedSlot,
    });
  } catch (error) {
    console.error('Error unbooking ad slot:', error);
    res.status(500).json({ error: 'Failed to unbook ad slot' });
  }
});

export default router;
