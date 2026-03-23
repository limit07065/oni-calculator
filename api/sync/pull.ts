import { VercelResponse } from '@vercel/node';
import { requireAuth, AuthenticatedRequest } from '../_lib/auth0';
import { prisma } from '../_lib/prisma';
import { createOrUpdateUser } from '../_lib/db';

async function handler(req: AuthenticatedRequest, res: VercelResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { lastSyncTime } = req.query;
    const user = await createOrUpdateUser({
      oktaId: req.user!.sub,
      email: req.user!.email,
      name: req.user!.name,
    });

    const sinceDate = lastSyncTime
      ? new Date(lastSyncTime as string)
      : new Date(0);

    // Get all changes since last sync
    const notes = await prisma.note.findMany({
      where: {
        userId: user.id,
        updatedAt: {
          gte: sinceDate,
        },
      },
    });

    const files = await prisma.file.findMany({
      where: {
        userId: user.id,
        uploadedAt: {
          gte: sinceDate,
        },
      },
    });

    const tags = await prisma.tag.findMany({
      where: {
        userId: user.id,
      },
    });

    // Get deleted items from sync log
    const deletionLogs = await prisma.syncLog.findMany({
      where: {
        userId: user.id,
        operation: 'delete',
        timestamp: {
          gte: sinceDate,
        },
      },
    });

    const deletions = {
      notes: deletionLogs
        .filter((log) => log.entityType === 'note')
        .map((log) => log.entityId),
      files: deletionLogs
        .filter((log) => log.entityType === 'file')
        .map((log) => log.entityId),
    };

    return res.status(200).json({
      notes: notes.filter((n) => !n.deleted),
      files: files.filter((f) => !f.deleted),
      tags,
      deletions,
      syncTime: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Error pulling changes:', error);
    return res.status(500).json({ error: 'Failed to pull changes' });
  }
}

export default requireAuth(handler);
