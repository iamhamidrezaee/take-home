import { Router, type Request, type Response, type IRouter } from 'express';
import { isValidEmail } from '../utils/helpers.js';

const router: IRouter = Router();

const subscribedEmails = new Set<string>();

// POST /api/newsletter/subscribe - Dummy newsletter signup endpoint
router.post('/subscribe', (req: Request, res: Response) => {
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';

  if (!email) {
    res.status(400).json({ success: false, error: 'Email is required' });
    return;
  }

  if (!isValidEmail(email)) {
    res.status(400).json({ success: false, error: 'Please enter a valid email address' });
    return;
  }

  if (subscribedEmails.has(email)) {
    res.json({
      success: true,
      duplicate: true,
      message: "You're already subscribed. We'll keep you on the list.",
    });
    return;
  }

  subscribedEmails.add(email);
  res.status(201).json({
    success: true,
    message: 'Thanks for subscribing! We will share new marketplace opportunities.',
  });
});

export default router;
