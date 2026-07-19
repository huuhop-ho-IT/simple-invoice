import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { describe, it, expect, beforeAll, afterAll } from '@jest/globals';
import request from 'supertest';
import { AppModule } from '../src/app.module';

describe('Invoices workflow (e2e)', () => {
  let app: INestApplication;
  let accessToken: string;
  let createdInvoiceId: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  // Happy path login — need a real JWT for the invoice tests below
  it('POST /auth/login — returns access token for valid credentials', async () => {
    const res = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: 'admin@simpleinvoice.com', password: 'Admin@123' })
      .expect(200);

    expect(res.body.accessToken).toBeDefined();
    accessToken = res.body.accessToken;
  });

  // Wrong password must not leak a token
  it('POST /auth/login — returns 401 for invalid credentials', async () => {
    await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: 'admin@simpleinvoice.com', password: 'wrongpassword' })
      .expect(401);
  });

  // Invoice APIs are protected; no Bearer header => reject
  it('GET /invoices — returns 401 when not authenticated', async () => {
    await request(app.getHttpServer()).get('/invoices').expect(401);
  });

  // Create one invoice and keep its id for list/detail checks
  it('POST /invoices — creates a new invoice and returns it with draft status', async () => {
    const invoiceNumber = `IV-E2E-${Date.now()}`;
    const res = await request(app.getHttpServer())
      .post('/invoices')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({
        invoiceNumber,
        invoiceDate: '2026-06-01',
        dueDate: '2026-09-01',
        currency: 'AUD',
        currencySymbol: 'AU$',
        customerFullname: 'E2E Test Customer',
        customerEmail: 'e2e@test.com',
        itemName: 'Test Service',
        itemQuantity: 2,
        itemRate: 500,
        taxPercent: 10,
        discount: 0,
      })
      .expect(201);

    expect(res.body.status).toBe('draft');
    expect(res.body.totalAmount).toBe(1100);
    expect(res.body.invoiceNumber).toBe(invoiceNumber);
    createdInvoiceId = res.body.id;
  });

  // List should include the invoice we just created
  it('GET /invoices — returns the newly created invoice in the list', async () => {
    const res = await request(app.getHttpServer())
      .get('/invoices')
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(200);

    expect(res.body.data).toBeDefined();
    expect(res.body.paging).toBeDefined();
    const found = res.body.data.find((inv: any) => inv.id === createdInvoiceId);
    expect(found).toBeDefined();
  });

  // Detail returns the line item we posted
  it('GET /invoices/:id — returns invoice detail for the created invoice', async () => {
    const res = await request(app.getHttpServer())
      .get(`/invoices/${createdInvoiceId}`)
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(200);

    expect(res.body.id).toBe(createdInvoiceId);
    expect(res.body.items).toHaveLength(1);
    expect(res.body.items[0].name).toBe('Test Service');
  });

  // Random UUID that does not exist in DB
  it('GET /invoices/:id — returns 404 for non-existent invoice', async () => {
    await request(app.getHttpServer())
      .get('/invoices/00000000-0000-0000-0000-000000000000')
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(404);
  });

  // Business rule: due date cannot be earlier than invoice date
  it('POST /invoices — returns 400 when dueDate is before invoiceDate', async () => {
    await request(app.getHttpServer())
      .post('/invoices')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({
        invoiceNumber: `IV-BAD-${Date.now()}`,
        invoiceDate: '2026-09-01',
        dueDate: '2026-06-01',
        currency: 'AUD',
        currencySymbol: 'AU$',
        customerFullname: 'Test',
        customerEmail: 'test@test.com',
        itemName: 'Item',
        itemQuantity: 1,
        itemRate: 100,
        taxPercent: 10,
        discount: 0,
      })
      .expect(400);
  });
});
