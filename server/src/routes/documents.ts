import { Router, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma';
import { AuthRequest, authMiddleware } from '../middleware/auth';

const router = Router();
router.use(authMiddleware);

const createSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200),
  content: z.string().optional(),
});

const updateSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  content: z.string().optional(),
});

const shareSchema = z.object({
  userId: z.string().min(1, 'User ID is required'),
});

function param(value: string | string[]): string {
  return Array.isArray(value) ? value[0] : value;
}

async function canAccessDocument(documentId: string, userId: string) {
  const doc = await prisma.document.findUnique({
    where: { id: documentId },
    include: { shares: true },
  });
  if (!doc) return null;
  const isOwner = doc.ownerId === userId;
  const isShared = doc.shares.some((s) => s.userId === userId);
  if (!isOwner && !isShared) return null;
  return { doc, isOwner };
}

router.get('/', async (req: AuthRequest, res: Response) => {
  const userId = req.user!.id;

  const owned = await prisma.document.findMany({
    where: { ownerId: userId },
    orderBy: { updatedAt: 'desc' },
    select: {
      id: true,
      title: true,
      updatedAt: true,
      createdAt: true,
      owner: { select: { id: true, name: true, email: true } },
    },
  });

  const shared = await prisma.document.findMany({
    where: {
      shares: { some: { userId } },
      NOT: { ownerId: userId },
    },
    orderBy: { updatedAt: 'desc' },
    select: {
      id: true,
      title: true,
      updatedAt: true,
      createdAt: true,
      owner: { select: { id: true, name: true, email: true } },
    },
  });

  res.json({
    owned: owned.map((d) => ({ ...d, access: 'owner' as const })),
    shared: shared.map((d) => ({ ...d, access: 'shared' as const })),
  });
});

router.post('/', async (req: AuthRequest, res: Response) => {
  const parsed = createSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.errors[0].message });
    return;
  }

  const doc = await prisma.document.create({
    data: {
      title: parsed.data.title,
      content: parsed.data.content ?? '',
      ownerId: req.user!.id,
    },
    include: { owner: { select: { id: true, name: true, email: true } } },
  });

  res.status(201).json({ ...doc, access: 'owner' });
});

router.get('/:id', async (req: AuthRequest, res: Response) => {
  const access = await canAccessDocument(param(req.params.id), req.user!.id);
  if (!access) {
    res.status(404).json({ error: 'Document not found' });
    return;
  }

  const full = await prisma.document.findUnique({
    where: { id: param(req.params.id) },
    include: {
      owner: { select: { id: true, name: true, email: true } },
      shares: {
        include: { user: { select: { id: true, name: true, email: true } } },
      },
    },
  });

  res.json({
    ...full,
    access: access.isOwner ? 'owner' : 'shared',
  });
});

router.put('/:id', async (req: AuthRequest, res: Response) => {
  const access = await canAccessDocument(param(req.params.id), req.user!.id);
  if (!access) {
    res.status(404).json({ error: 'Document not found' });
    return;
  }

  const parsed = updateSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.errors[0].message });
    return;
  }

  const doc = await prisma.document.update({
    where: { id: param(req.params.id) },
    data: parsed.data,
    include: { owner: { select: { id: true, name: true, email: true } } },
  });

  res.json({ ...doc, access: access.isOwner ? 'owner' : 'shared' });
});

router.delete('/:id', async (req: AuthRequest, res: Response) => {
  const access = await canAccessDocument(param(req.params.id), req.user!.id);
  if (!access) {
    res.status(404).json({ error: 'Document not found' });
    return;
  }
  if (!access.isOwner) {
    res.status(403).json({ error: 'Only the owner can delete this document' });
    return;
  }

  await prisma.document.delete({ where: { id: param(req.params.id) } });
  res.status(204).send();
});

router.post('/:id/share', async (req: AuthRequest, res: Response) => {
  const access = await canAccessDocument(param(req.params.id), req.user!.id);
  if (!access) {
    res.status(404).json({ error: 'Document not found' });
    return;
  }
  if (!access.isOwner) {
    res.status(403).json({ error: 'Only the owner can share this document' });
    return;
  }

  const parsed = shareSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.errors[0].message });
    return;
  }

  if (parsed.data.userId === req.user!.id) {
    res.status(400).json({ error: 'Cannot share with yourself' });
    return;
  }

  const targetUser = await prisma.user.findUnique({ where: { id: parsed.data.userId } });
  if (!targetUser) {
    res.status(404).json({ error: 'User not found' });
    return;
  }

  const existing = await prisma.documentShare.findUnique({
    where: {
      documentId_userId: { documentId: param(req.params.id), userId: parsed.data.userId },
    },
  });
  if (existing) {
    res.status(409).json({ error: 'Document already shared with this user' });
    return;
  }

  const share = await prisma.documentShare.create({
    data: { documentId: param(req.params.id), userId: parsed.data.userId },
    include: { user: { select: { id: true, name: true, email: true } } },
  });

  res.status(201).json(share);
});

router.delete('/:id/share/:userId', async (req: AuthRequest, res: Response) => {
  const access = await canAccessDocument(param(req.params.id), req.user!.id);
  if (!access) {
    res.status(404).json({ error: 'Document not found' });
    return;
  }
  if (!access.isOwner) {
    res.status(403).json({ error: 'Only the owner can manage sharing' });
    return;
  }

  await prisma.documentShare.deleteMany({
    where: { documentId: param(req.params.id), userId: param(req.params.userId) },
  });

  res.status(204).send();
});

export default router;
