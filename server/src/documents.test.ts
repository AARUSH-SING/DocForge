import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import bcrypt from 'bcryptjs';
import app from './index';
import { prisma } from './lib/prisma';

describe('Document API', () => {
  let ownerToken: string;
  let otherToken: string;
  let ownerId: string;
  let otherId: string;
  let documentId: string;

  beforeAll(async () => {
    const password = await bcrypt.hash('testpass', 10);

    const owner = await prisma.user.upsert({
      where: { email: 'test-owner@example.com' },
      update: { password },
      create: {
        email: 'test-owner@example.com',
        name: 'Test Owner',
        password,
      },
    });

    const other = await prisma.user.upsert({
      where: { email: 'test-other@example.com' },
      update: { password },
      create: {
        email: 'test-other@example.com',
        name: 'Test Other',
        password,
      },
    });

    ownerId = owner.id;
    otherId = other.id;

    const ownerLogin = await request(app)
      .post('/api/auth/login')
      .send({ email: 'test-owner@example.com', password: 'testpass' });
    ownerToken = ownerLogin.body.token;

    const otherLogin = await request(app)
      .post('/api/auth/login')
      .send({ email: 'test-other@example.com', password: 'testpass' });
    otherToken = otherLogin.body.token;
  });

  afterAll(async () => {
    await prisma.documentShare.deleteMany({
      where: { document: { ownerId } },
    });
    await prisma.document.deleteMany({ where: { ownerId } });
    await prisma.user.deleteMany({
      where: { email: { in: ['test-owner@example.com', 'test-other@example.com'] } },
    });
    await prisma.$disconnect();
  });

  it('creates a document for authenticated user', async () => {
    const res = await request(app)
      .post('/api/documents')
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({ title: 'Test Doc', content: '<p>Hello</p>' });

    expect(res.status).toBe(201);
    expect(res.body.title).toBe('Test Doc');
    expect(res.body.content).toBe('<p>Hello</p>');
    expect(res.body.access).toBe('owner');
    documentId = res.body.id;
  });

  it('rejects unauthenticated document creation', async () => {
    const res = await request(app)
      .post('/api/documents')
      .send({ title: 'No Auth' });

    expect(res.status).toBe(401);
  });

  it('allows owner to share document with another user', async () => {
    const res = await request(app)
      .post(`/api/documents/${documentId}/share`)
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({ userId: otherId });

    expect(res.status).toBe(201);
    expect(res.body.user.email).toBe('test-other@example.com');
  });

  it('allows shared user to read and edit document', async () => {
    const getRes = await request(app)
      .get(`/api/documents/${documentId}`)
      .set('Authorization', `Bearer ${otherToken}`);

    expect(getRes.status).toBe(200);
    expect(getRes.body.access).toBe('shared');

    const updateRes = await request(app)
      .put(`/api/documents/${documentId}`)
      .set('Authorization', `Bearer ${otherToken}`)
      .send({ content: '<p>Updated by shared user</p>' });

    expect(updateRes.status).toBe(200);
    expect(updateRes.body.content).toBe('<p>Updated by shared user</p>');
  });

  it('shows document in shared list for recipient', async () => {
    const res = await request(app)
      .get('/api/documents')
      .set('Authorization', `Bearer ${otherToken}`);

    expect(res.status).toBe(200);
    expect(res.body.shared.some((d: { id: string }) => d.id === documentId)).toBe(true);
  });

  it('prevents non-owner from sharing', async () => {
    const res = await request(app)
      .post(`/api/documents/${documentId}/share`)
      .set('Authorization', `Bearer ${otherToken}`)
      .send({ userId: ownerId });

    expect(res.status).toBe(403);
  });
});
