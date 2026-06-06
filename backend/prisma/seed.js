import { PrismaClient } from '@prisma/client';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const prisma = new PrismaClient();
const DB_FILE = path.join(__dirname, '..', 'database.json');

async function main() {
  console.log('Seeding SQLite database...');

  if (!fs.existsSync(DB_FILE)) {
    console.log('No database.json found to seed from.');
    return;
  }

  const fileData = JSON.parse(fs.readFileSync(DB_FILE, 'utf-8'));
  const users = fileData.users || [];
  const invoices = fileData.invoices || [];

  console.log(`Migrating ${users.length} users and ${invoices.length} invoices...`);

  // Migrate users
  for (const user of users) {
    await prisma.user.upsert({
      where: { email: user.email },
      update: {
        name: user.name,
        password: user.password,
        createdAt: new Date(user.createdAt),
      },
      create: {
        id: user.id,
        name: user.name,
        email: user.email,
        password: user.password,
        createdAt: new Date(user.createdAt),
      },
    });
  }

  console.log('Users migrated successfully.');

  // Migrate invoices
  // Clear existing invoices in SQLite first to avoid primary key collisions on multiple runs
  await prisma.invoice.deleteMany({});

  for (const inv of invoices) {
    await prisma.invoice.create({
      data: {
        id: inv._id,
        companyName: inv.companyName || '',
        companyEmail: inv.companyEmail || '',
        companyAddress: inv.companyAddress || '',
        customerName: inv.customerName || '',
        customerEmail: inv.customerEmail || '',
        customerAddress: inv.customerAddress || '',
        invoiceNumber: inv.invoiceNumber || '',
        invoiceDate: inv.invoiceDate || '',
        dueDate: inv.dueDate || '',
        taxPercentage: Number(inv.taxPercentage) || 0,
        status: inv.status || 'draft',
        subtotal: Number(inv.subtotal) || 0,
        taxAmount: Number(inv.taxAmount) || 0,
        grandTotal: Number(inv.grandTotal) || 0,
        pdfUrl: inv.pdfUrl || null,
        userId: inv.userId,
        items: inv.items, // Prisma client maps JS array to Json column automatically
        createdAt: new Date(inv.createdAt),
      },
    });
  }

  console.log('Invoices migrated successfully.');
  console.log('Database seeding complete!');
}

main()
  .catch((e) => {
    console.error('Error during database seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
