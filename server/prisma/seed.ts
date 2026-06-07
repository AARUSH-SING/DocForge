import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const password = await bcrypt.hash('password123', 10);

  const alice = await prisma.user.upsert({
    where: { email: 'alice@ajaia.com' },
    update: {},
    create: {
      email: 'alice@ajaia.com',
      name: 'Alice Chen',
      password,
    },
  });

  const bob = await prisma.user.upsert({
    where: { email: 'bob@ajaia.com' },
    update: {},
    create: {
      email: 'bob@ajaia.com',
      name: 'Bob Martinez',
      password,
    },
  });

  const carol = await prisma.user.upsert({
    where: { email: 'carol@ajaia.com' },
    update: {},
    create: {
      email: 'carol@ajaia.com',
      name: 'Carol Williams',
      password,
    },
  });

  const welcomeDoc = await prisma.document.upsert({
    where: { id: 'seed-welcome-doc' },
    update: {},
    create: {
      id: 'seed-welcome-doc',
      title: 'Welcome to Ajaia Docs',
      content: `<h1>Welcome to Ajaia Docs</h1>
<p>This is a <strong>collaborative document editor</strong> built for the Ajaia assignment.</p>
<h2>Getting Started</h2>
<ul>
<li>Create a new document with the <em>+ New Document</em> button</li>
<li>Use the toolbar for <strong>bold</strong>, <em>italic</em>, <u>underline</u>, headings, and lists</li>
<li>Upload a <code>.txt</code> or <code>.md</code> file to import content</li>
<li>Share documents with teammates from the editor sidebar</li>
</ul>
<h2>Test Accounts</h2>
<p>Log in as Alice, Bob, or Carol — all use password <code>password123</code>.</p>`,
      ownerId: alice.id,
    },
  });

  await prisma.documentShare.upsert({
    where: {
      documentId_userId: { documentId: welcomeDoc.id, userId: bob.id },
    },
    update: {},
    create: {
      documentId: welcomeDoc.id,
      userId: bob.id,
    },
  });

  console.log('Seeded users:', { alice: alice.email, bob: bob.email, carol: carol.email });
  console.log('All passwords: password123');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
