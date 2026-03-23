import { VercelResponse } from '@vercel/node';
import { requireAuth, AuthenticatedRequest } from '../_lib/auth0';
import { prisma } from '../_lib/prisma';
import { createOrUpdateUser, logSync } from '../_lib/db';

async function handler(req: AuthenticatedRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { notes, files, tags, deletions } = req.body;
    const user = await createOrUpdateUser({
      oktaId: req.user!.sub,
      email: req.user!.email,
      name: req.user!.name,
    });

    const results = {
      notes: [] as any[],
      files: [] as any[],
      tags: [] as any[],
    };

    // Process note updates
    if (notes && Array.isArray(notes)) {
      for (const note of notes) {
        const created = await prisma.note.upsert({
          where: {
            id: note.cloudId || 'new',
          },
          update: {
            title: note.title,
            content: note.content,
            tags: note.tags,
          },
          create: {
            userId: user.id,
            title: note.title,
            content: note.content,
            tags: note.tags,
          },
        });

        results.notes.push({
          localId: note.id,
          cloudId: created.id,
        });

        await logSync(user.id, created.id, 'note', note.cloudId ? 'update' : 'create');
      }
    }

    // Process file uploads
    if (files && Array.isArray(files)) {
      for (const file of files) {
        // Convert base64 data to Buffer
        const buffer = Buffer.from(file.data, 'base64');

        const created = await prisma.file.upsert({
          where: {
            id: file.cloudId || 'new',
          },
          update: {
            name: file.name,
            type: file.type,
            size: file.size,
            data: buffer,
          },
          create: {
            userId: user.id,
            name: file.name,
            type: file.type,
            size: file.size,
            data: buffer,
          },
        });

        results.files.push({
          localId: file.id,
          cloudId: created.id,
        });

        await logSync(user.id, created.id, 'file', file.cloudId ? 'update' : 'create');
      }
    }

    // Process tag updates
    if (tags && Array.isArray(tags)) {
      for (const tag of tags) {
        const created = await prisma.tag.upsert({
          where: {
            userId_name: {
              userId: user.id,
              name: tag.name,
            },
          },
          update: {
            color: tag.color,
          },
          create: {
            userId: user.id,
            name: tag.name,
            color: tag.color,
          },
        });

        results.tags.push({
          localId: tag.id,
          cloudId: created.id,
        });
      }
    }

    // Process deletions
    if (deletions) {
      if (deletions.notes && Array.isArray(deletions.notes)) {
        await prisma.note.updateMany({
          where: {
            id: { in: deletions.notes },
            userId: user.id,
          },
          data: { deleted: true },
        });

        for (const noteId of deletions.notes) {
          await logSync(user.id, noteId, 'note', 'delete');
        }
      }

      if (deletions.files && Array.isArray(deletions.files)) {
        await prisma.file.updateMany({
          where: {
            id: { in: deletions.files },
            userId: user.id,
          },
          data: { deleted: true },
        });

        for (const fileId of deletions.files) {
          await logSync(user.id, fileId, 'file', 'delete');
        }
      }
    }

    return res.status(200).json({
      success: true,
      results,
      syncTime: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Error pushing changes:', error);
    return res.status(500).json({ error: 'Failed to push changes' });
  }
}

export default requireAuth(handler);
