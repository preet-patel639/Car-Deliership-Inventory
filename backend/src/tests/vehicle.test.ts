import request from 'supertest';
import { createApp } from '../app';

const app = createApp();

const registerAndLogin = async (role: 'USER' | 'ADMIN', email: string) => {
  const res = await request(app).post('/api/auth/register').send({
    email,
    password: 'password123',
    role
  });
  return res.body.token as string;
};

describe('Vehicle API', () => {
  let userToken: string;
  let adminToken: string;

  beforeEach(async () => {
    userToken = await registerAndLogin('USER', 'user@example.com');
    adminToken = await registerAndLogin('ADMIN', 'admin@example.com');
  });

  describe('Authentication guard', () => {
    it('rejects requests without a token', async () => {
      const res = await request(app).get('/api/vehicles');
      expect(res.status).toBe(401);
    });
  });

  describe('POST /api/vehicles', () => {
    it('allows an authenticated user to add a vehicle', async () => {
      const res = await request(app)
        .post('/api/vehicles')
        .set('Authorization', `Bearer ${userToken}`)
        .send({ make: 'Toyota', model: 'Camry', category: 'Sedan', price: 25000, quantity: 5 });

      expect(res.status).toBe(201);
      expect(res.body.make).toBe('Toyota');
      expect(res.body.quantity).toBe(5);
    });

    it('rejects invalid vehicle payloads', async () => {
      const res = await request(app)
        .post('/api/vehicles')
        .set('Authorization', `Bearer ${userToken}`)
        .send({ make: 'Toyota' });

      expect(res.status).toBe(400);
    });
  });

  describe('GET /api/vehicles and /api/vehicles/search', () => {
    beforeEach(async () => {
      await request(app)
        .post('/api/vehicles')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ make: 'Honda', model: 'Civic', category: 'Sedan', price: 21000, quantity: 3 });

      await request(app)
        .post('/api/vehicles')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ make: 'Ford', model: 'Explorer', category: 'SUV', price: 33000, quantity: 2 });
    });

    it('lists all vehicles', async () => {
      const res = await request(app)
        .get('/api/vehicles')
        .set('Authorization', `Bearer ${userToken}`);

      expect(res.status).toBe(200);
      expect(res.body).toHaveLength(2);
    });

    it('searches vehicles by category', async () => {
      const res = await request(app)
        .get('/api/vehicles/search?category=SUV')
        .set('Authorization', `Bearer ${userToken}`);

      expect(res.status).toBe(200);
      expect(res.body).toHaveLength(1);
      expect(res.body[0].make).toBe('Ford');
    });

    it('searches vehicles by price range', async () => {
      const res = await request(app)
        .get('/api/vehicles/search?minPrice=25000&maxPrice=40000')
        .set('Authorization', `Bearer ${userToken}`);

      expect(res.status).toBe(200);
      expect(res.body).toHaveLength(1);
      expect(res.body[0].make).toBe('Ford');
    });
  });

  describe('PUT /api/vehicles/:id', () => {
    it('updates a vehicle', async () => {
      const created = await request(app)
        .post('/api/vehicles')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ make: 'Mazda', model: 'CX-5', category: 'SUV', price: 27000, quantity: 4 });

      const res = await request(app)
        .put(`/api/vehicles/${created.body.id}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ price: 26000 });

      expect(res.status).toBe(200);
      expect(res.body.price).toBe(26000);
    });

    it('returns 404 when updating a non-existent vehicle', async () => {
      const res = await request(app)
        .put('/api/vehicles/non-existent-id')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ price: 26000 });

      expect(res.status).toBe(404);
    });
  });

  describe('DELETE /api/vehicles/:id', () => {
    it('allows an admin to delete a vehicle', async () => {
      const created = await request(app)
        .post('/api/vehicles')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ make: 'Kia', model: 'Sportage', category: 'SUV', price: 24000, quantity: 1 });

      const res = await request(app)
        .delete(`/api/vehicles/${created.body.id}`)
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(204);
    });

    it('forbids a non-admin user from deleting a vehicle', async () => {
      const created = await request(app)
        .post('/api/vehicles')
        .set('Authorization', `Bearer ${userToken}`)
        .send({ make: 'Kia', model: 'Seltos', category: 'SUV', price: 22000, quantity: 1 });

      const res = await request(app)
        .delete(`/api/vehicles/${created.body.id}`)
        .set('Authorization', `Bearer ${userToken}`);

      expect(res.status).toBe(403);
    });
  });

  describe('POST /api/vehicles/:id/purchase', () => {
    it('decreases quantity on purchase', async () => {
      const created = await request(app)
        .post('/api/vehicles')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ make: 'Nissan', model: 'Altima', category: 'Sedan', price: 23000, quantity: 3 });

      const res = await request(app)
        .post(`/api/vehicles/${created.body.id}/purchase`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ quantity: 1 });

      expect(res.status).toBe(200);
      expect(res.body.quantity).toBe(2);
    });

    it('rejects a purchase that exceeds available stock', async () => {
      const created = await request(app)
        .post('/api/vehicles')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ make: 'Subaru', model: 'Outback', category: 'SUV', price: 29000, quantity: 1 });

      const res = await request(app)
        .post(`/api/vehicles/${created.body.id}/purchase`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ quantity: 5 });

      expect(res.status).toBe(400);
      expect(res.body.message).toMatch(/insufficient stock/i);
    });
  });

  describe('POST /api/vehicles/:id/restock', () => {
    it('allows an admin to restock a vehicle', async () => {
      const created = await request(app)
        .post('/api/vehicles')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ make: 'Chevrolet', model: 'Malibu', category: 'Sedan', price: 22000, quantity: 0 });

      const res = await request(app)
        .post(`/api/vehicles/${created.body.id}/restock`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ quantity: 10 });

      expect(res.status).toBe(200);
      expect(res.body.quantity).toBe(10);
    });

    it('forbids a non-admin user from restocking', async () => {
      const created = await request(app)
        .post('/api/vehicles')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ make: 'Buick', model: 'Encore', category: 'SUV', price: 25000, quantity: 0 });

      const res = await request(app)
        .post(`/api/vehicles/${created.body.id}/restock`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ quantity: 10 });

      expect(res.status).toBe(403);
    });
  });
});
