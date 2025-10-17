const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { InferenceClient } = require('@huggingface/inference');

// Load environment variables
dotenv.config();

// Initialize Hugging Face client (optional for mock server)
let hfClient = null;
if (process.env.HF_TOKEN && process.env.HF_TOKEN !== 'your_huggingface_token_here') {
  hfClient = new InferenceClient(process.env.HF_TOKEN);
}

// Mock data
const mockData = {
  students: [
    {
      id: 1,
      name: 'Rohan Sharma',
      email: 'rohan@email.com',
      password: '$2b$10$rQZ8K9vL2mN3pO4qR5sT6uV7wX8yZ9aB0cD1eF2gH3iJ4kL5mN6oP7qR8sT9uV',
      phone: '9876543210',
      university: 'DIT University',
      course: 'Computer Science',
      year_of_study: 3,
      budget_min: 4000,
      budget_max: 8000,
      preferred_location: 'Clement Town',
      food_preference: 'veg',
      cleanliness_level: 'very_clean',
      lifestyle: 'early_bird',
      smoking_preference: 'non_smoker',
      role: 'student'
    },
    {
      id: 2,
      name: 'Arjun Negi',
      email: 'arjun@email.com',
      password: '$2b$10$rQZ8K9vL2mN3pO4qR5sT6uV7wX8yZ9aB0cD1eF2gH3iJ4kL5mN6oP7qR8sT9uV',
      phone: '9876543211',
      university: 'DIT University',
      course: 'Electronics',
      year_of_study: 2,
      budget_min: 5000,
      budget_max: 10000,
      preferred_location: 'Clement Town',
      food_preference: 'non-veg',
      cleanliness_level: 'moderate',
      lifestyle: 'night_owl',
      smoking_preference: 'okay_with_smoking',
      role: 'student'
    }
  ],
  pgOwners: [
    {
      id: 1,
      name: 'Rajesh Gupta',
      email: 'rajesh@email.com',
      password: '$2b$10$rQZ8K9vL2mN3pO4qR5sT6uV7wX8yZ9aB0cD1eF2gH3iJ4kL5mN6oP7qR8sT9uV',
      phone: '9876543220',
      address: '123 Clement Town, Dehradun',
      verification_status: 'verified',
      role: 'owner'
    }
  ],
  admins: [
    {
      id: 1,
      name: 'Admin User',
      email: 'admin@roomnook.com',
      password: '$2b$10$rQZ8K9vL2mN3pO4qR5sT6uV7wX8yZ9aB0cD1eF2gH3iJ4kL5mN6oP7qR8sT9uV',
      role: 'super_admin'
    }
  ],
  pgListings: [
    {
      id: 1,
      owner_id: 1,
      title: 'GE Comfort Stay',
      description: 'Comfortable PG near DIT University with all modern amenities. Perfect for students who want a clean and peaceful environment.',
      address: '123 Clement Town, Dehradun',
      location: 'Clement Town',
      rent_amount: 5500,
      deposit_amount: 10000,
      room_type: 'double',
      gender_preference: 'any',
      available_from: '2024-01-01',
      amenities: '["WiFi", "AC", "Geyser", "Washing Machine", "Parking", "Security"]',
      rules: 'No smoking, No pets, Maintain cleanliness, No loud music after 10 PM',
      status: 'active',
      verification_status: 'verified',
      avgRating: 4.5
    },
    {
      id: 2,
      owner_id: 1,
      title: 'Hillside PG',
      description: 'Beautiful PG with mountain view and modern facilities. Great for students who love nature and quiet study environment.',
      address: '456 Clement Town, Dehradun',
      location: 'Clement Town',
      rent_amount: 6500,
      deposit_amount: 12000,
      room_type: 'single',
      gender_preference: 'any',
      available_from: '2024-01-15',
      amenities: '["WiFi", "AC", "Geyser", "Washing Machine", "Parking", "Garden", "Security"]',
      rules: 'No smoking, No pets, Maintain cleanliness',
      status: 'active',
      verification_status: 'verified',
      avgRating: 4.2
    }
  ],
  messListings: [
    {
      id: 1,
      name: 'Annapurna Veg Mess',
      description: 'Pure vegetarian mess with home-style cooking. Fresh vegetables and traditional recipes.',
      address: '123 Clement Town, Dehradun',
      location: 'Clement Town',
      monthly_cost: 2500,
      food_type: 'veg',
      meal_timing: 'Breakfast: 7-9AM, Lunch: 12-2PM, Dinner: 7-9PM',
      contact_number: '9876543300',
      rating: 4.5,
      status: 'active'
    },
    {
      id: 2,
      name: 'Tasty Bites',
      description: 'Multi-cuisine mess with both veg and non-veg options. Variety of dishes and good quality food.',
      address: '456 Clement Town, Dehradun',
      location: 'Clement Town',
      monthly_cost: 3000,
      food_type: 'both',
      meal_timing: 'Breakfast: 7-9AM, Lunch: 12-2PM, Dinner: 7-9PM',
      contact_number: '9876543301',
      rating: 4.2,
      status: 'active'
    }
  ],
  bookmarks: [
    { id: 1, student_id: 1, pg_listing_id: 1, bookmark_type: 'pg' },
    { id: 2, student_id: 1, mess_listing_id: 1, bookmark_type: 'mess' }
  ]
};

const app = express();

// Middleware
app.use(cors({
  origin: 'http://localhost:3000',
  credentials: true
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Health check
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    message: 'RoomNook AI Backend running with mock data',
    timestamp: new Date().toISOString()
  });
});

// Mock authentication routes
app.post('/api/auth/login', (req, res) => {
  const { email, password, userType } = req.body;
  
  let user = null;
  if (userType === 'student') {
    user = mockData.students.find(s => s.email === email);
  } else if (userType === 'owner') {
    user = mockData.pgOwners.find(o => o.email === email);
  } else if (userType === 'admin') {
    user = mockData.admins.find(a => a.email === email);
  }
  
  if (user && password === 'password123') {
    const token = 'mock-jwt-token-' + Date.now();
    res.json({
      success: true,
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role || userType
      }
    });
  } else {
    res.status(401).json({ success: false, message: 'Invalid credentials' });
  }
});

app.post('/api/auth/register', (req, res) => {
  const { name, email, password, userType } = req.body;
  
  // Check if user already exists
  let existingUser = null;
  if (userType === 'student') {
    existingUser = mockData.students.find(s => s.email === email);
  } else if (userType === 'owner') {
    existingUser = mockData.pgOwners.find(o => o.email === email);
  }
  
  if (existingUser) {
    return res.status(400).json({ success: false, message: 'User already exists' });
  }
  
  // Create new user
  const newUser = {
    id: Date.now(),
    name,
    email,
    password: '$2b$10$rQZ8K9vL2mN3pO4qR5sT6uV7wX8yZ9aB0cD1eF2gH3iJ4kL5mN6oP7qR8sT9uV',
    role: userType
  };
  
  if (userType === 'student') {
    mockData.students.push(newUser);
  } else if (userType === 'owner') {
    mockData.pgOwners.push(newUser);
  }
  
  const token = 'mock-jwt-token-' + Date.now();
  res.json({
    success: true,
    token,
    user: {
      id: newUser.id,
      name: newUser.name,
      email: newUser.email,
      role: newUser.role
    }
  });
});

// Mock PG listings
app.get('/api/students/pg-listings', (req, res) => {
  res.json({
    success: true,
    data: mockData.pgListings
  });
});

// Mock mess listings
app.get('/api/students/mess-listings', (req, res) => {
  res.json({
    success: true,
    data: mockData.messListings
  });
});

// Mock bookmarks
app.get('/api/students/bookmarks', (req, res) => {
  res.json({
    success: true,
    data: mockData.bookmarks
  });
});

// AI assistant with Hugging Face integration
app.post('/api/ai/assistant', async (req, res) => {
  try {
    const { query } = req.body;
    
    if (!query) {
      return res.status(400).json({ message: 'Query required' });
    }

    let aiMessage;
    
    if (hfClient) {
      try {
        // Use Hugging Face API with text generation
        const prompt = `You are RoomNook AI, a helpful assistant for finding PG accommodations, roommates, and mess services in Dehradun, India.

User Query: "${query}"

Response: I can help you find the perfect accommodation! `;

        const response = await hfClient.textGeneration({
          model: "gpt2",
          inputs: prompt,
          parameters: {
            max_new_tokens: 50,
            temperature: 0.7,
            return_full_text: false
          }
        });

        aiMessage = response.generated_text;
      } catch (hfError) {
        console.error('Hugging Face API error:', hfError);
        // Fallback to contextual response
        aiMessage = getContextualResponse(query);
      }
    } else {
      // Fallback to contextual response
      aiMessage = getContextualResponse(query);
    }
    
    const recommendations = [
      {
        pg: 'GE Comfort Stay',
        roommate: 'Rohan Sharma',
        mess: 'Annapurna Veg Mess',
        score: 92,
        totalCost: 8000
      },
      {
        pg: 'Hillside PG',
        roommate: 'Arjun Negi',
        mess: 'Tasty Bites',
        score: 88,
        totalCost: 9500
      }
    ];
    
    res.json({
      message: aiMessage,
      recommendations,
      totalFound: recommendations.length,
      studentProfile: {
        budget: '₹3000-₹8000',
        location: 'Clement Town',
        foodPreference: 'both',
        lifestyle: 'flexible'
      },
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('AI assistant error:', error);
    res.status(500).json({ message: 'AI assistant is temporarily unavailable' });
  }
});

// Helper function for contextual responses
function getContextualResponse(query) {
  const input = query.toLowerCase();
  
  // PG related queries
  if (input.includes('pg') || input.includes('paying guest') || input.includes('accommodation')) {
    if (input.includes('price') || input.includes('cost') || input.includes('budget')) {
      return "PG prices in Dehradun typically range from ₹3,000 to ₹15,000 per month depending on location, room type, and facilities. Single rooms cost more (₹6,000-₹15,000) while shared rooms are more affordable (₹3,000-₹8,000).";
    }
    if (input.includes('location') || input.includes('area') || input.includes('where')) {
      return "Popular PG areas in Dehradun include Clement Town, Rajpur Road, Dharampur, and Sahastradhara. These areas offer good connectivity to universities and tech parks with various amenities.";
    }
    if (input.includes('facility') || input.includes('amenity') || input.includes('wifi') || input.includes('ac')) {
      return "Most PGs offer WiFi, RO water, food services, and security. Premium PGs also provide AC rooms, parking, laundry, and gym facilities. You can filter PGs by specific amenities on our listings page.";
    }
    return "I can help you find the perfect PG! You can search by location, budget, room type, and facilities. Would you like to know about specific areas, prices, or amenities?";
  }
  
  // Roommate related queries
  if (input.includes('roommate') || input.includes('flatmate') || input.includes('sharing')) {
    if (input.includes('find') || input.includes('search') || input.includes('looking')) {
      return "You can find compatible roommates on our platform! We match based on lifestyle, preferences, and compatibility. Visit the roommate listings page to see profiles and connect with potential roommates.";
    }
    if (input.includes('compatible') || input.includes('match') || input.includes('suitable')) {
      return "Our roommate matching considers factors like lifestyle, cleanliness preferences, noise tolerance, and daily routines. We help you find roommates who share similar values and living habits.";
    }
    return "Looking for a roommate? I can help you find compatible roommates based on your preferences. You can filter by location, age, occupation, and lifestyle preferences.";
  }
  
  // Mess related queries
  if (input.includes('mess') || input.includes('food') || input.includes('meal')) {
    if (input.includes('price') || input.includes('cost')) {
      return "Mess services in Dehradun typically cost ₹2,000-₹4,000 per month. Prices vary based on food type (veg/non-veg), meal frequency, and quality. Some messes offer flexible plans.";
    }
    if (input.includes('vegetarian') || input.includes('veg') || input.includes('non-veg')) {
      return "You can find both vegetarian and non-vegetarian mess services. Many messes offer both options or specialize in one type. You can filter mess listings by food type preference.";
    }
    return "I can help you find the perfect mess service! You can search by location, food type, price range, and meal timings. Most messes offer breakfast, lunch, and dinner with good quality food.";
  }
  
  // General help
  if (input.includes('help') || input.includes('how') || input.includes('what')) {
    return "I'm your RoomNook AI assistant! I can help you with:\n• Finding PGs by location, price, and facilities\n• Connecting with compatible roommates\n• Discovering mess services\n• Understanding our Perfect Match Score™\n\nWhat would you like to know?";
  }
  
  // Greetings
  if (input.includes('hello') || input.includes('hi') || input.includes('hey')) {
    return "Hello! Welcome to RoomNook AI. I'm here to help you find the perfect accommodation, roommates, and mess services. How can I assist you today?";
  }
  
  // Default response
  return "I'm here to help you with PG accommodations, roommate matching, and mess services. You can ask me about locations, prices, facilities, or how to find the perfect match. What specific information do you need?";
}

// Mock profile
app.get('/api/auth/profile', (req, res) => {
  res.json({
    success: true,
    user: {
      id: 1,
      name: 'Rohan Sharma',
      email: 'rohan@email.com',
      role: 'student'
    }
  });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log('🚀 RoomNook AI Backend running with MOCK DATA on port', PORT);
  console.log('📊 Health check: http://localhost:' + PORT + '/api/health');
  console.log('🧪 Using mock data - no MySQL required!');
  console.log('🎯 Test credentials:');
  console.log('   Student: rohan@email.com / password123');
  console.log('   Owner: rajesh@email.com / password123');
  console.log('   Admin: admin@roomnook.com / password123');
});
