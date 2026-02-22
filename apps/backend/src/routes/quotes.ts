import { Router, type Request, type Response, type IRouter } from 'express';
import { prisma } from '../db.js';
import { isValidEmail } from '../utils/helpers.js';

const router: IRouter = Router();

const submittedQuoteKeys = new Set<string>();

// POST /api/quotes/request - Dummy quote request endpoint
router.post('/request', async (req: Request, res: Response) => {
  try {
    const companyName =
      typeof req.body?.companyName === 'string' ? req.body.companyName.trim() : '';
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const phone = typeof req.body?.phone === 'string' ? req.body.phone.trim() : undefined;
    const message = typeof req.body?.message === 'string' ? req.body.message.trim() : '';
    const budget = typeof req.body?.budget === 'string' ? req.body.budget.trim() : undefined;
    const timeline = typeof req.body?.timeline === 'string' ? req.body.timeline.trim() : undefined;
    const adSlotId = typeof req.body?.adSlotId === 'string' ? req.body.adSlotId.trim() : undefined;

    if (!companyName) {
      res.status(400).json({ success: false, error: 'Company name is required' });
      return;
    }

    if (!email || !isValidEmail(email)) {
      res.status(400).json({ success: false, error: 'Please provide a valid contact email' });
      return;
    }

    if (!message || message.length < 12) {
      res.status(400).json({
        success: false,
        error: 'Please include a short campaign brief (at least 12 characters)',
      });
      return;
    }

    if (adSlotId) {
      const slot = await prisma.adSlot.findUnique({
        where: { id: adSlotId },
        select: { id: true },
      });
      if (!slot) {
        res.status(400).json({ success: false, error: 'Selected ad slot could not be found' });
        return;
      }
    }

    const dedupeKey = `${email}:${adSlotId ?? 'general'}:${message.toLowerCase()}`;
    if (submittedQuoteKeys.has(dedupeKey)) {
      res.json({
        success: true,
        duplicate: true,
        message: 'Quote request already received. We will follow up soon.',
      });
      return;
    }

    submittedQuoteKeys.add(dedupeKey);
    const quoteId = `qt_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;

    // This endpoint is intentionally non-persistent for take-home scope.
    res.status(201).json({
      success: true,
      quoteId,
      message: 'Quote request submitted. Expect a response within 1-2 business days.',
      summary: {
        companyName,
        email,
        phone,
        budget,
        timeline,
        adSlotId,
      },
    });
  } catch (error) {
    console.error('Error creating quote request:', error);
    res.status(500).json({ success: false, error: 'Failed to submit quote request' });
  }
});

export default router;
