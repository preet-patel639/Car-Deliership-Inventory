/**
 * Seed script - populates the database with an initial admin user
 * and a handful of sample vehicles so the app is usable immediately
 * after setup.
 *
 * Run with: npm run seed
 */
import 'dotenv/config';
import bcrypt from 'bcryptjs';
import * as userModel from './user.model';
import * as vehicleModel from './vehicle.model';

async function main() {
  const existingAdmin = userModel.findUserByEmail('admin@dealership.com');
  if (!existingAdmin) {
    const passwordHash = await bcrypt.hash('Admin@123', 10);
    userModel.createUser({
      email: 'admin@dealership.com',
      password: passwordHash,
      role: 'ADMIN'
    });
    console.log('Seeded admin user: admin@dealership.com (password: Admin@123)');
  } else {
    console.log('Admin user already exists, skipping.');
  }

  const sampleVehicles = [
    { make: 'Toyota', model: 'Corolla', category: 'Sedan', price: 22000, quantity: 5 },
    { make: 'Ford', model: 'F-150', category: 'Truck', price: 35000, quantity: 3 },
    { make: 'Honda', model: 'CR-V', category: 'SUV', price: 28000, quantity: 4 },
    { make: 'Tesla', model: 'Model 3', category: 'Electric', price: 42000, quantity: 2 },
    { make: 'Mahindra', model: 'Thar', category: 'SUV', price: 18000, quantity: 0 }
  ];

  const existingVehicles = vehicleModel.findAllVehicles();
  if (existingVehicles.length === 0) {
    for (const vehicle of sampleVehicles) {
      vehicleModel.createVehicle(vehicle);
    }
    console.log(`Seeded ${sampleVehicles.length} sample vehicles.`);
  } else {
    console.log('Vehicles already exist, skipping.');
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
