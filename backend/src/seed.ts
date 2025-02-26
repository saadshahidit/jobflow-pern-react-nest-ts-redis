import { PrismaClient, JobType, JobStatus } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import bcrypt from 'bcryptjs';
import * as dotenv from 'dotenv';

dotenv.config();

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

async function main() {
  const hashed = await bcrypt.hash('password123', 10);
  const user = await prisma.user.upsert({
    where: { email: 'demo@jobflow.com' },
    update: {},
    create: {
      name: 'Demo User',
      email: 'demo@jobflow.com',
      password: hashed,
    },
  });

  console.log(`Seeded user: ${user.email}`);

  await prisma.job.deleteMany({ where: { userId: user.id } });

  const jobs: Parameters<typeof prisma.job.create>[0]['data'][] = [
    {
      type: JobType.EMAIL,
      status: JobStatus.COMPLETED,
      payload: { to: 'alice@example.com', subject: 'Welcome to JobFlow', body: 'Thanks for signing up!' },
      result: { sent: true, messageId: 'msg_001' },
      attempts: 1,
      completedAt: new Date(Date.now() - 1000 * 60 * 30),
      userId: user.id,
    },
    {
      type: JobType.EXPORT,
      status: JobStatus.COMPLETED,
      payload: { format: 'csv', resource: 'users' },
      result: { rows: 142, file: 'users_export_2025.csv' },
      attempts: 1,
      completedAt: new Date(Date.now() - 1000 * 60 * 20),
      userId: user.id,
    },
    {
      type: JobType.TRANSFORM,
      status: JobStatus.COMPLETED,
      payload: { operation: 'uppercase', input: 'hello world' },
      result: { output: 'HELLO WORLD' },
      attempts: 1,
      completedAt: new Date(Date.now() - 1000 * 60 * 15),
      userId: user.id,
    },
    {
      type: JobType.EMAIL,
      status: JobStatus.FAILED,
      payload: { to: 'invalid', subject: 'Test', body: 'Test message' },
      error: 'Invalid email address',
      attempts: 3,
      userId: user.id,
    },
    {
      type: JobType.EXPORT,
      status: JobStatus.PROCESSING,
      payload: { format: 'xlsx', resource: 'users' },
      attempts: 1,
      userId: user.id,
    },
    {
      type: JobType.TRANSFORM,
      status: JobStatus.PENDING,
      payload: { operation: 'reverse', input: 'JobFlow rocks' },
      attempts: 0,
      userId: user.id,
    },
  ];

  for (const job of jobs) {
    await prisma.job.create({ data: job });
  }

  console.log(`Seeded ${jobs.length} jobs`);
  console.log('\nDemo credentials:');
  console.log('  Email:    demo@jobflow.com');
  console.log('  Password: password123');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
