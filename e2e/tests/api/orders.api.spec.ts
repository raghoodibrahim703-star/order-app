import { test, expect } from '@playwright/test';

// Student ID: 202310785

test.describe('Orders API', () => {
  test('valid request returns 201 with id, status and total (202310785)', async ({ request }) => {
    const response = await request.post('/api/orders', {
      data: { customerId: 'C-202310785', quantity: 2, unitPrice: 30 },
    });

    expect(response.status()).toBe(201);
    const body = await response.json();
    expect(typeof body.id).toBe('string');
    expect(body.id.length).toBeGreaterThan(0);
    expect(body.status).toBe('PAID');
    expect(body.total).toBeCloseTo(60, 2);
  });

  test('total has no discount at a subtotal of exactly 100', async ({ request }) => {
    const response = await request.post('/api/orders', {
      data: { customerId: 'C-1', quantity: 4, unitPrice: 25 },
    });

    expect(response.status()).toBe(201);
    const body = await response.json();
    expect(body.total).toBeCloseTo(100, 2);
  });

  test('total has a 10% discount when the subtotal is above 100', async ({ request }) => {
    const response = await request.post('/api/orders', {
      data: { customerId: 'C-1', quantity: 5, unitPrice: 30 },
    });

    expect(response.status()).toBe(201);
    const body = await response.json();
    expect(body.total).toBeCloseTo(135, 2);
  });

  test('empty customer id returns 400', async ({ request }) => {
    const response = await request.post('/api/orders', {
      data: { customerId: '', quantity: 1, unitPrice: 10 },
    });

    expect(response.status()).toBe(400);
    expect(await response.text()).toContain('Customer id');
  });

  test('quantity of zero returns 400', async ({ request }) => {
    const response = await request.post('/api/orders', {
      data: { customerId: 'C-1', quantity: 0, unitPrice: 10 },
    });

    expect(response.status()).toBe(400);
    expect(await response.text()).toContain('Quantity');
  });

  test('reading an unknown order id returns 404', async ({ request }) => {
    const response = await request.get('/api/orders/does-not-exist');

    expect(response.status()).toBe(404);
  });

  test('a created order can be read back with GET', async ({ request }) => {
    const created = await request.post('/api/orders', {
      data: { customerId: 'C-readback', quantity: 3, unitPrice: 10 },
    });
    expect(created.status()).toBe(201);
    const createdBody = await created.json();

    const fetched = await request.get(`/api/orders/${createdBody.id}`);

    expect(fetched.status()).toBe(200);
    const fetchedBody = await fetched.json();
    expect(fetchedBody.id).toBe(createdBody.id);
    expect(fetchedBody.customerId).toBe('C-readback');
    expect(fetchedBody.quantity).toBe(3);
    expect(fetchedBody.total).toBeCloseTo(30, 2);
    expect(fetchedBody.status).toBe('PAID');
  });
});