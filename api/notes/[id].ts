import { VercelResponse } from '@vercel/node';
import { requireAuth, AuthenticatedRequest } from '../_lib/auth0';
import { prisma } from '../_lib/prisma';
import { createOrUpdateUser, logSync } from '../_lib/db';

async function handler(req: AuthenticatedRequest, res: VercelResponse) {
  const { id } = req.query;

  if (!id || typeof id !== 'string') {
    return res.status(400).json({ error: 'Note ID is required' });
  }

  try {
    const user = await createOrUpdateUser({
      oktaId: req.user!.sub,
      email: req.user!.email,
      name: req.user!.name,
    });

    if (req.method === 'GET') {
      const note = await prisma.note.findFirst({
        where: {
          id,
          userId: user.id,
          deleted: false,
        },
      });

      if (!note) {
        return res.status(404).json({ error: 'Note not found' });
      }

      return res.status(200).json({ note });
    }

    if (req.method === 'PUT') {
      const { title, content, tags } = req.body;

      const note = await prisma.note.updateMany({
        where: {
          id,
          userId: user.id,
        },
        data: {
          ...(title && { title }),
          ...(content && { content }),
          ...(tags && { tags }),
        },
      });

      if (note.count === 0) {
        return res.status(404).json({ error: 'Note not found' });
      }

      await logSync(user.id, id, 'note', 'update');

      return res.status(200).json({ success: true });
    }

    if (req.method === 'DELETE') {
      const note = await prisma.note.updateMany({
        where: {
          id,
          userId: user.id,
        },
        data: {
          deleted: true,
        },
      });

      if (note.count === 0) {
        return res.status(404).json({ error: 'Note not found' });
      }

      await logSync(user.id, id, 'note', 'delete');

      return res.status(200).json({ success: true });
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (error) {
    console.error('Error handling note:', error);
    return res.status(500).json({ error: 'Failed to process request' });
  }
}

export default requireAuth(handler);
