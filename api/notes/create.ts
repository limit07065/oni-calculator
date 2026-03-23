import { VercelResponse } from '@vercel/node';
import { requireAuth, AuthenticatedRequest } from '../_lib/auth0';
import { prisma } from '../_lib/prisma';
import { createOrUpdateUser, logSync } from '../_lib/db';

async function handler(req: AuthenticatedRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { title, content, tags } = req.body;

    if (!title || !content) {
      return res.status(400).json({ error: 'Title and content are required' });
    }

    // Ensure user exists in database
    const user = await createOrUpdateUser({
      oktaId: req.user!.sub,
      email: req.user!.email,
      name: req.user!.name,
    });

    const note = await prisma.note.create({
      data: {
        userId: user.id,
        title,
        content,
        tags: tags || [],
      },
    });

    await logSync(user.id, note.id, 'note', 'create');

    return res.status(201).json({
      id: note.id,
      cloudId: note.id,
      createdAt: note.createdAt,
      updatedAt: note.updatedAt,
    });
  } catch (error) {
    console.error('Error creating note:', error);
    return res.status(500).json({ error: 'Failed to create note' });
  }
}

export default requireAuth(handler);
