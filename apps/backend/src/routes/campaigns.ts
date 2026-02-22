import { Router, type Response, type IRouter } from 'express';
import { prisma } from '../db.js';
import { getParam } from '../utils/helpers.js';
import { authMiddleware, type AuthRequest } from '../auth.js';

const router: IRouter = Router();

// All campaign routes require authentication
router.use(authMiddleware);

// GET /api/campaigns - List campaigns scoped to the authenticated sponsor
router.get('/', async (req: AuthRequest, res: Response) => {
  try {
    const { status, sponsorId } = req.query;

    // Sponsors can only see their own campaigns; ignore any supplied sponsorId
    const effectiveSponsorId = req.user?.role === 'SPONSOR' ? req.user.sponsorId : getParam(sponsorId);

    const campaigns = await prisma.campaign.findMany({
      where: {
        ...(status && { status: status as string as 'ACTIVE' | 'PAUSED' | 'COMPLETED' }),
        ...(effectiveSponsorId && { sponsorId: effectiveSponsorId }),
      },
      include: {
        sponsor: { select: { id: true, name: true, logo: true } },
        _count: { select: { creatives: true, placements: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json(campaigns);
  } catch (error) {
    console.error('Error fetching campaigns:', error);
    res.status(500).json({ error: 'Failed to fetch campaigns' });
  }
});

// GET /api/campaigns/:id - Get single campaign (ownership enforced)
router.get('/:id', async (req: AuthRequest, res: Response) => {
  try {
    const id = getParam(req.params.id);
    const campaign = await prisma.campaign.findUnique({
      where: { id },
      include: {
        sponsor: true,
        creatives: true,
        placements: {
          include: {
            adSlot: true,
            publisher: { select: { id: true, name: true, category: true } },
          },
        },
      },
    });

    if (!campaign) {
      res.status(404).json({ error: 'Campaign not found' });
      return;
    }

    if (req.user?.role === 'SPONSOR' && campaign.sponsorId !== req.user.sponsorId) {
      res.status(403).json({ error: 'You do not have access to this campaign' });
      return;
    }

    res.json(campaign);
  } catch (error) {
    console.error('Error fetching campaign:', error);
    res.status(500).json({ error: 'Failed to fetch campaign' });
  }
});

// POST /api/campaigns - Create new campaign (sponsorId forced from session)
router.post('/', async (req: AuthRequest, res: Response) => {
  try {
    if (req.user?.role !== 'SPONSOR' || !req.user.sponsorId) {
      res.status(403).json({ error: 'Only sponsors can create campaigns' });
      return;
    }

    const { name, description, budget, cpmRate, cpcRate, startDate, endDate, targetCategories, targetRegions } =
      req.body;

    if (!name || !budget || !startDate || !endDate) {
      res.status(400).json({
        error: 'Name, budget, startDate, and endDate are required',
      });
      return;
    }

    const campaign = await prisma.campaign.create({
      data: {
        name,
        description,
        budget,
        cpmRate,
        cpcRate,
        startDate: new Date(startDate),
        endDate: new Date(endDate),
        targetCategories: targetCategories || [],
        targetRegions: targetRegions || [],
        sponsorId: req.user.sponsorId,
      },
      include: {
        sponsor: { select: { id: true, name: true } },
      },
    });

    res.status(201).json(campaign);
  } catch (error) {
    console.error('Error creating campaign:', error);
    res.status(500).json({ error: 'Failed to create campaign' });
  }
});

// PUT /api/campaigns/:id - Update campaign (ownership enforced)
router.put('/:id', async (req: AuthRequest, res: Response) => {
  try {
    if (req.user?.role !== 'SPONSOR' || !req.user.sponsorId) {
      res.status(403).json({ error: 'Only sponsors can update campaigns' });
      return;
    }

    const id = getParam(req.params.id);

    // Ownership check: returns null for both "not found" and "not owned"
    const existing = await prisma.campaign.findFirst({
      where: { id, sponsorId: req.user.sponsorId },
    });

    if (!existing) {
      res.status(404).json({ error: 'Campaign not found' });
      return;
    }

    const { name, description, budget, cpmRate, cpcRate, startDate, endDate, targetCategories, targetRegions, status } =
      req.body;

    const campaign = await prisma.campaign.update({
      where: { id },
      data: {
        ...(name !== undefined && { name }),
        ...(description !== undefined && { description }),
        ...(budget !== undefined && { budget }),
        ...(cpmRate !== undefined && { cpmRate }),
        ...(cpcRate !== undefined && { cpcRate }),
        ...(startDate !== undefined && { startDate: new Date(startDate) }),
        ...(endDate !== undefined && { endDate: new Date(endDate) }),
        ...(targetCategories !== undefined && { targetCategories }),
        ...(targetRegions !== undefined && { targetRegions }),
        ...(status !== undefined && { status }),
      },
      include: {
        sponsor: { select: { id: true, name: true } },
      },
    });

    res.json(campaign);
  } catch (error) {
    console.error('Error updating campaign:', error);
    res.status(500).json({ error: 'Failed to update campaign' });
  }
});

// DELETE /api/campaigns/:id - Delete campaign (ownership enforced)
router.delete('/:id', async (req: AuthRequest, res: Response) => {
  try {
    if (req.user?.role !== 'SPONSOR' || !req.user.sponsorId) {
      res.status(403).json({ error: 'Only sponsors can delete campaigns' });
      return;
    }

    const id = getParam(req.params.id);

    const existing = await prisma.campaign.findFirst({
      where: { id, sponsorId: req.user.sponsorId },
    });

    if (!existing) {
      res.status(404).json({ error: 'Campaign not found' });
      return;
    }

    await prisma.campaign.delete({ where: { id } });
    res.status(204).send();
  } catch (error) {
    console.error('Error deleting campaign:', error);
    res.status(500).json({ error: 'Failed to delete campaign' });
  }
});

export default router;
