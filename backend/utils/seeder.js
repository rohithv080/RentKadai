/**
 * Database Seeder
 * Run: node utils/seeder.js
 * This will seed the database with sample vehicles and an admin user
 */

const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('../models/User');
const Vehicle = require('../models/Vehicle');

dotenv.config({ path: '../.env' });

// Sample vehicles data
const vehicles = [
  // Scooties
  {
    vehicleNumber: 'TN01AB1234',
    brand: 'Honda',
    model: 'Activa 6G',
    pricePerHour: 50,
    status: 'Available',
    description: 'Reliable and fuel-efficient scooter, perfect for city rides.',
    image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSNdOMQbNibCfjtFfXNMbY1oBWgl3EvcK50Lg&s'
  },
  {
    vehicleNumber: 'TN01CD5678',
    brand: 'TVS',
    model: 'Jupiter 125',
    pricePerHour: 45,
    status: 'Available',
    description: 'Comfortable scooter with great mileage and smooth ride.',
    image: 'https://cdn-s3.autocarindia.com/TVS/Jupiter-125/_DSC8131.JPG'
  },
  {
    vehicleNumber: 'TN01KL1122',
    brand: 'Suzuki',
    model: 'Access 125',
    pricePerHour: 45,
    status: 'Available',
    description: 'Lightweight scooter with peppy performance.',
    image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSOuFyaTVMkHwdoASuXajpLaML1xJCFCSZ8Ig&s'
  },
  {
    vehicleNumber: 'TN01QR7788',
    brand: 'Honda',
    model: 'Dio 110',
    pricePerHour: 40,
    status: 'Available',
    description: 'Sporty scooter with aggressive styling and good pickup.',
    image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTfHewFTgpFFB13qyOLw3LvqQPiwiZe37Bmkg&s'
  },
  {
    vehicleNumber: 'TN01ST9900',
    brand: 'TVS',
    model: 'Ntorq 125',
    pricePerHour: 55,
    status: 'Available',
    description: 'Feature-rich scooter with Bluetooth connectivity and sporty design.',
    image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSvAJwGY6wHh8mgCt8fPupa7EuXe-L96zRT_w&s'
  },
  {
    vehicleNumber: 'TN01UV1122',
    brand: 'Yamaha',
    model: 'Fascino 125',
    pricePerHour: 50,
    status: 'Available',
    description: 'Elegant and stylish scooter with silent start technology.',
    image: 'https://tiimg.tistatic.com/fp/1/007/616/125-cc-yamaha-scooty-with-50-5-kmpl-mileage-5-2-liter-tank-capacity-308.jpg'
  },
  
  // Commuter Bikes
  {
    vehicleNumber: 'TN01MN3344',
    brand: 'Hero',
    model: 'Splendor Plus',
    pricePerHour: 35,
    status: 'Available',
    description: 'India\'s most trusted bike with unmatched mileage.',
    image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTG53dWiWn5x4P-rQkZAYrHrD3QK2s4H2Ihlw&s'
  },
  {
    vehicleNumber: 'TN01WX3344',
    brand: 'Honda',
    model: 'Shine 125',
    pricePerHour: 40,
    status: 'Available',
    description: 'Refined commuter bike with smooth engine and great mileage.',
    image: 'https://i.ytimg.com/vi/bLfz14Hg6Io/hq720.jpg?sqp=-oaymwEhCK4FEIIDSFryq4qpAxMIARUAAAAAGAElAADIQj0AgKJD&rs=AOn4CLDfqWvpsHXIDWvnI53A72Yjfvbopw'
  },
  {
    vehicleNumber: 'TN01YZ5566',
    brand: 'Bajaj',
    model: 'Platina 110',
    pricePerHour: 35,
    status: 'Available',
    description: 'Comfortable commuter with anti-skid braking and cushioned seat.',
    image: 'https://i.cdn.newsbytesapp.com/images/l200_2741614603666.jpg'
  },
  {
    vehicleNumber: 'TN01AA7788',
    brand: 'TVS',
    model: 'Radeon',
    pricePerHour: 35,
    status: 'Booked',
    description: 'Practical commuter bike with synchronized braking technology.',
    image: 'https://cdn.bikedekho.com/processedimages/tvs/radeon/source/radeon673b36f922c30.jpg'
  },
  
  // Street/Sport Bikes
  {
    vehicleNumber: 'TN01GH3456',
    brand: 'Bajaj',
    model: 'Pulsar 150',
    pricePerHour: 60,
    status: 'Available',
    description: 'Sporty commuter bike with excellent performance.',
    image: 'https://images.91wheels.com/assets/b_images/gallery/bajaj/pulsar-150-twin-disc/bajaj-pulsar-150-twin-disc-0-1716785176.jpg?width=420&q=80'
  },
  {
    vehicleNumber: 'TN01IJ7890',
    brand: 'Yamaha',
    model: 'FZ-S V3',
    pricePerHour: 70,
    status: 'Available',
    description: 'Stylish street bike with smooth handling and LED lights.',
    image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSWMWeQXoIMADWmJ6KYVD-emREU-HaEFN2URA&s'
  },
  {
    vehicleNumber: 'TN01BB9900',
    brand: 'TVS',
    model: 'Apache RTR 160',
    pricePerHour: 65,
    status: 'Available',
    description: 'Racing-inspired bike with aggressive styling and great handling.',
    image: 'https://www.team-bhp.com/sites/default/files/styles/check_extra_large_for_review/public/rtr.jpeg'
  },
  {
    vehicleNumber: 'TN01CC1122',
    brand: 'Bajaj',
    model: 'Pulsar NS200',
    pricePerHour: 80,
    status: 'Available',
    description: 'Powerful naked street bike with liquid-cooled engine.',
    image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQMwKnE_qAaagzBvlefGlEJ4eFKe8bAsoqNGQ&s'
  },
  {
    vehicleNumber: 'TN01DD3344',
    brand: 'Honda',
    model: 'Hornet 2.0',
    pricePerHour: 75,
    status: 'Booked',
    description: 'Modern street naked with bold design and refined engine.',
    image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSySrasAaTlqg-pH3WsFZ_aRvNRgVTUHt_Fjg&s'
  },
  {
    vehicleNumber: 'TN01EE5566',
    brand: 'Yamaha',
    model: 'MT-15 V2',
    pricePerHour: 90,
    status: 'Available',
    description: 'Aggressive street fighter derived from R15 with VVA technology.',
    image: 'https://imgd.aeplcdn.com/664x374/n/cw/ec/115871/mt-15-v2-right-front-three-quarter-3.jpeg?isig=0&q=80'
  },
  
  // Sports Bikes
  {
    vehicleNumber: 'TN01OP5566',
    brand: 'KTM',
    model: 'Duke 200',
    pricePerHour: 120,
    status: 'Available',
    description: 'High-performance street bike for thrill seekers.',
    image: 'https://images.overdrive.in/wp-content/uploads/2020/02/2020-KTM-200-Duke-4.jpg'
  },
  {
    vehicleNumber: 'TN01FF7788',
    brand: 'KTM',
    model: 'RC 200',
    pricePerHour: 130,
    status: 'Available',
    description: 'Track-focused sportbike with aggressive aerodynamics.',
    image: 'https://imgcdn.oto.com/large/gallery/exterior/89/2011/ktm-rc-200-right-side-viewfull-image-283007.jpg'
  },
  {
    vehicleNumber: 'TN01GG9900',
    brand: 'Yamaha',
    model: 'R15 V4',
    pricePerHour: 110,
    status: 'Available',
    description: 'Supersport with MotoGP-inspired design and quick shifter.',
    image: 'https://i0.wp.com/automarvels.com/wp-content/uploads/2024/03/r15v4-1.jpg?resize=1024%2C620&ssl=1'
  },
  {
    vehicleNumber: 'TN01HH1122',
    brand: 'KTM',
    model: 'Duke 390',
    pricePerHour: 150,
    status: 'Available',
    description: 'Premium naked sportbike with TFT display and ride modes.',
    image: 'https://img.autocarindia.com/Reviews/2020-KTM-390-Duke.jpg?w=700&c=0'
  },
  {
    vehicleNumber: 'TN01II3344',
    brand: 'Kawasaki',
    model: 'Ninja 300',
    pricePerHour: 160,
    status: 'Maintenance',
    description: 'Twin-cylinder sportbike with excellent track capabilities.',
    image: 'https://cdni.autocarindia.com/ExtraImages/20250929014317_Kawasaki%20Ninja%20300.jpg?w=640&q=75'
  },
  {
    vehicleNumber: 'TN01JJ5566',
    brand: 'TVS',
    model: 'Apache RR 310',
    pricePerHour: 140,
    status: 'Available',
    description: 'Indian supersport with BMW-derived engine and racing DNA.',
    image: 'https://imgd.aeplcdn.com/1280x720/n/cw/ec/187327/apache-rr-310-right-side-view-10.png?isig=0'
  },
  
  // Cruisers
  {
    vehicleNumber: 'TN01EF9012',
    brand: 'Royal Enfield',
    model: 'Classic 350',
    pricePerHour: 100,
    status: 'Available',
    description: 'Iconic motorcycle with powerful engine and classic styling.',
    image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRzeKnoz1Mp32CbPKYVwcZiCjuqGFwEPS8nNw&s'
  },
  {
    vehicleNumber: 'TN01KK7788',
    brand: 'Royal Enfield',
    model: 'Meteor 350',
    pricePerHour: 110,
    status: 'Available',
    description: 'Modern cruiser with Tripper navigation and smooth ride.',
    image: 'https://imgd.aeplcdn.com/664x374/n/alh9hhb_1871289.jpg?q=80'
  },
  {
    vehicleNumber: 'TN01LL9900',
    brand: 'Royal Enfield',
    model: 'Bullet 350',
    pricePerHour: 95,
    status: 'Available',
    description: 'Legendary motorcycle with iconic thump and timeless design.',
    image: 'https://leadbrandsindia.com/wp-content/uploads/2025/11/WhatsApp-Image-2025-10-13-at-2.51.37-PM-2.jpeg'
  },
  {
    vehicleNumber: 'TN01MM1122',
    brand: 'Bajaj',
    model: 'Avenger 220',
    pricePerHour: 85,
    status: 'Available',
    description: 'Comfortable cruiser with relaxed riding position.',
    image: 'https://cdn.reviewcenter.in/wp-content/uploads/2012/01/bajaj-avenger-220-review.jpg'
  },
  {
    vehicleNumber: 'TN01NN3344',
    brand: 'Royal Enfield',
    model: 'Hunter 350',
    pricePerHour: 95,
    status: 'Booked',
    description: 'Retro-modern roadster with nimble handling and style.',
    image: 'https://cdn.bikedekho.com/upload/standoutfeatures/65e6ec8173c8f.jpg'
  },
  
  // Adventure Bikes
  {
    vehicleNumber: 'TN01OO5566',
    brand: 'Royal Enfield',
    model: 'Himalayan 450',
    pricePerHour: 130,
    status: 'Available',
    description: 'Adventure tourer built for long-distance exploration.',
    image: 'https://imgd.aeplcdn.com/664x374/n/cw/ec/110431/himalayan-450-left-front-three-quarter-2.jpeg?isig=0&q=80'
  },
  {
    vehicleNumber: 'TN01PP7788',
    brand: 'KTM',
    model: 'Adventure 390',
    pricePerHour: 170,
    status: 'Available',
    description: 'Premium adventure bike with off-road capabilities.',
    image: 'https://imgd.aeplcdn.com/1280x720/n/cw/ec/170715/390-adventure-2025-right-front-three-quarter.jpeg?isig=0'
  },
  {
    vehicleNumber: 'TN01RR9900',
    brand: 'Hero',
    model: 'Xpulse 200 4V',
    pricePerHour: 80,
    status: 'Available',
    description: 'Affordable adventure bike with genuine off-road capability.',
    image: 'https://imgd.aeplcdn.com/664x374/n/cw/ec/105184/xpulse-200-4v-right-front-three-quarter.jpeg?isig=0&q=80'
  }
];

// Admin user
const adminUser = {
  name: 'Admin User',
  email: 'admin@rentkadai.com',
  password: 'admin123',
  phone: '9876543210',
  role: 'admin'
};

// Sample regular user
const sampleUser = {
  name: 'John Doe',
  email: 'john@example.com',
  password: 'user123',
  phone: '9876543211',
  role: 'user'
};

const seedDatabase = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/rentkadai');
    console.log('MongoDB Connected');

    // Clear existing data
    await User.deleteMany();
    await Vehicle.deleteMany();
    console.log('Data cleared');

    // Create users
    await User.create(adminUser);
    await User.create(sampleUser);
    console.log('Users seeded');

    // Create vehicles
    await Vehicle.insertMany(vehicles);
    console.log('Vehicles seeded');

    console.log('Database seeding completed!');
    console.log('\nLogin Credentials:');
    console.log('Admin - Email: admin@rentkadai.com, Password: admin123');
    console.log('User  - Email: john@example.com, Password: user123');
    
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

seedDatabase();
