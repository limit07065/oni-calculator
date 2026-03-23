import { VercelResponse } from '@vercel/node';
import { requireAuth, AuthenticatedRequest } from '../_lib/auth0';
import { prisma } from '../_lib/prisma';
import { createOrUpdateUser } from '../_lib/db';

async function handler(req: AuthenticatedRequest, res: VercelResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    // Ensure user exists in database
    const user = await createOrUpdateUser({
      oktaId: req.user!.sub,
      email: req.user!.email,
      name: req.user!.name,
    });

    const notes = await prisma.note.findMany({
      where: {
        userId: user.id,
        deleted: false,
      },
      orderBy: {
        updatedAt: 'desc',
      },
    });

    return res.status(200).json({ notes });
  } catch (error) {
    console.error('Error fetching notes:', error);
    return res.status(500).json({ error: 'Failed to fetch notes' });
  }
}

export default requireAuth(handler);
