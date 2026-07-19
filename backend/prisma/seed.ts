import { PrismaClient, InvoiceStatus } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

function randomDate(start: Date, end: Date): Date {
  return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
}

function addDays(date: Date, days: number): Date {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

function toDateOnly(date: Date): Date {
  return new Date(date.toISOString().split('T')[0]);
}

const CUSTOMER_DATA = [
  { fullname: 'Alice Nguyen', email: 'alice@example.com', mobile: '0412345678', address: 'Sydney, Australia' },
  { fullname: 'Bob Tran', email: 'bob.tran@example.com', mobile: '0423456789', address: 'Melbourne, Australia' },
  { fullname: 'Carol Kim', email: 'carol.kim@example.com', mobile: null, address: 'Brisbane, Australia' },
  { fullname: 'David Lee', email: 'david.lee@company.com', mobile: '0445678901', address: 'Perth, Australia' },
  { fullname: 'Emma Wilson', email: 'emma.w@enterprise.io', mobile: '0456789012', address: 'Adelaide, Australia' },
  { fullname: 'Frank Chen', email: 'frank@techcorp.sg', mobile: null, address: 'Singapore' },
  { fullname: 'Grace Ho', email: 'grace.ho@fintech.io', mobile: '0478901234', address: 'Hong Kong' },
  { fullname: 'Henry Park', email: 'henry@startup.co', mobile: '0489012345', address: 'Seoul, South Korea' },
  { fullname: 'Iris Tan', email: 'iris.tan@logistics.com', mobile: '0490123456', address: 'Kuala Lumpur, Malaysia' },
  { fullname: 'James Wu', email: 'james.wu@trading.hk', mobile: null, address: 'Tokyo, Japan' },
];

const ITEM_DATA = [
  { name: 'Web Development Services', baseRate: 1500 },
  { name: 'UI/UX Design Package', baseRate: 800 },
  { name: 'Backend API Development', baseRate: 2000 },
  { name: 'Cloud Infrastructure Setup', baseRate: 1200 },
  { name: 'Mobile App Development', baseRate: 3000 },
  { name: 'Database Migration Services', baseRate: 600 },
  { name: 'Security Audit & Review', baseRate: 900 },
  { name: 'Monthly Maintenance Retainer', baseRate: 500 },
  { name: 'Data Analytics Dashboard', baseRate: 2500 },
  { name: 'E-Commerce Integration', baseRate: 1800 },
  { name: 'API Integration Services', baseRate: 1100 },
  { name: 'Performance Optimization', baseRate: 700 },
];

const CURRENCIES = [
  { currency: 'AUD', currencySymbol: 'AU$' },
  { currency: 'USD', currencySymbol: '$' },
  { currency: 'SGD', currencySymbol: 'S$' },
  { currency: 'GBP', currencySymbol: '£' },
];

const STATUSES: InvoiceStatus[] = [
  InvoiceStatus.draft,
  InvoiceStatus.draft,
  InvoiceStatus.pending,
  InvoiceStatus.pending,
  InvoiceStatus.paid,
  // Some entries will become overdue based on dueDate < today
];

async function main() {
  console.log('Checking seed status...');

  // Idempotent guard — skip if already seeded so reviewer's test data survives container restarts
  const existingUsers = await prisma.user.count();
  if (existingUsers > 0) {
    console.log('Database already contains data, skipping seed.');
    return;
  }

  console.log('Seeding database...');

  // Create default user for reviewer access
  const passwordHash = await bcrypt.hash('Admin@123', 10);
  const defaultUser = await prisma.user.create({
    data: {
      id: 'ad1e0902-1928-4345-b513-60c86c94fc91',
      email: 'admin@simpleinvoice.com',
      passwordHash,
      fullname: 'Admin User',
    },
  });
  console.log('Created default user: admin@simpleinvoice.com');

  // Seed the exact mock record from the assessment
  await prisma.invoice.create({
    data: {
      id: '099ca7da-a290-40fa-93b9-1c43ae7bb887',
      invoiceNumber: 'IV1780488206995',
      invoiceReference: '#5721662',
      invoiceDate: new Date('2026-06-03'),
      dueDate: new Date('2026-07-03'),
      currency: 'AUD',
      currencySymbol: 'AU$',
      description: 'Invoice is issued to Kanglee',
      status: InvoiceStatus.pending,
      customerFullname: 'Paul',
      customerEmail: 'paul@101digital.io',
      customerMobile: '947717364111',
      customerAddress: 'Singapore',
      invoiceSubTotal: 2000.0,
      totalTax: 200.0,
      totalDiscount: 20.0,
      totalAmount: 2180.0,
      totalPaid: 1451.34,
      balanceAmount: 728.66,
      createdAt: new Date('2026-06-03T12:03:26.995Z'),
      createdBy: defaultUser.id,
      items: {
        create: [
          {
            id: 'b1c2d3e4-0000-0000-0000-000000000001',
            name: 'Honda RC150',
            quantity: 2,
            rate: 1000,
          },
        ],
      },
    },
  });

  // Generate additional records (40 records with varied data)
  const today = new Date();
  const twoYearsAgo = new Date();
  twoYearsAgo.setFullYear(today.getFullYear() - 2);

  const generatedInvoices = [];

  for (let i = 0; i < 40; i++) {
    const customer = CUSTOMER_DATA[i % CUSTOMER_DATA.length];
    const item = ITEM_DATA[i % ITEM_DATA.length];
    const currencyInfo = CURRENCIES[i % CURRENCIES.length];

    const invoiceDate = toDateOnly(randomDate(twoYearsAgo, today));
    const dueDays = Math.floor(Math.random() * 60) + 7; // 7-67 days after invoice date
    const dueDate = toDateOnly(addDays(invoiceDate, dueDays));

    const quantity = Math.floor(Math.random() * 5) + 1;
    const rate = item.baseRate * (0.8 + Math.random() * 0.4); // ±20% variance
    const subTotal = quantity * rate;
    const taxRate = i % 5 === 0 ? 5 : 10;
    const taxAmount = subTotal * (taxRate / 100);
    const discount = i % 4 === 0 ? subTotal * 0.05 : 0;
    const totalAmount = subTotal + taxAmount - discount;

    // Determine status: some paid, some pending/draft, some will be overdue (pending + past due)
    let status: InvoiceStatus;
    if (i % 5 === 4) {
      status = InvoiceStatus.paid;
    } else if (i % 3 === 0) {
      status = InvoiceStatus.draft;
    } else {
      status = InvoiceStatus.pending;
    }

    const totalPaid = status === InvoiceStatus.paid ? totalAmount : totalAmount * (Math.random() * 0.5);
    const balanceAmount = totalAmount - totalPaid;

    const invoiceNumber = `IV${Date.now()}${i}`.slice(0, 20);

    generatedInvoices.push({
      invoiceNumber,
      invoiceReference: i % 3 === 0 ? `REF-${1000 + i}` : null,
      invoiceDate,
      dueDate,
      currency: currencyInfo.currency,
      currencySymbol: currencyInfo.currencySymbol,
      description: `Invoice for ${item.name} services`,
      status,
      customerFullname: customer.fullname,
      customerEmail: customer.email,
      customerMobile: customer.mobile,
      customerAddress: customer.address,
      invoiceSubTotal: parseFloat(subTotal.toFixed(2)),
      totalTax: parseFloat(taxAmount.toFixed(2)),
      totalDiscount: parseFloat(discount.toFixed(2)),
      totalAmount: parseFloat(totalAmount.toFixed(2)),
      totalPaid: parseFloat(totalPaid.toFixed(2)),
      balanceAmount: parseFloat(balanceAmount.toFixed(2)),
      createdBy: defaultUser.id,
      itemName: item.name,
      itemQuantity: quantity,
      itemRate: parseFloat(rate.toFixed(2)),
    });

    // Small delay to ensure unique timestamps for invoiceNumber
    await new Promise((resolve) => setTimeout(resolve, 5));
  }

  for (const inv of generatedInvoices) {
    const { itemName, itemQuantity, itemRate, ...invoiceData } = inv;
    await prisma.invoice.create({
      data: {
        ...invoiceData,
        items: {
          create: [{ name: itemName, quantity: itemQuantity, rate: itemRate }],
        },
      },
    });
  }

  const total = await prisma.invoice.count();
  console.log(`Seeding complete. Total invoices: ${total}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
