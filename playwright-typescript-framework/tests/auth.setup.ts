import { mkdir, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';
import { test as setup, member, admin, memberBook } from '../fixtures/index.js';

setup('sign in the member', async ({ context, signIn }) => {
  await signIn(member);
  await context.storageState({ path: member.authFile });
});

setup('sign in the admin', async ({ context, signIn }) => {
  await signIn(admin);
  await context.storageState({ path: admin.authFile });
});

setup("seed the member's book", async ({ signIn, seedMemberBook }) => {
  await signIn(member);
  const id = await seedMemberBook();
  await mkdir(dirname(memberBook.idFile), { recursive: true });
  await writeFile(memberBook.idFile, JSON.stringify({ id }));
});
