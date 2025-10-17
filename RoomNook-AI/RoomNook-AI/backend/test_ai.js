const { generateAIResponse, generateRecommendations } = require('./utils/matchScore');
const Student = require('./models/Student');
const PgListing = require('./models/PgListing');
const MessListing = require('./models/MessListing');

async function testAI() {
  try {
    console.log('Testing AI functionality...');

    // Create a test student
    const student = {
      id: 1,
      budget_min: 5000,
      budget_max: 8000,
      preferred_location: 'Central Delhi',
      food_preference: 'veg',
      cleanliness_level: 'moderate',
      lifestyle: 'flexible',
      smoking_preference: 'non_smoker'
    };

    // Get test data
    const [pgListings, students, messListings] = await Promise.all([
      PgListing.findAll({
        where: { verification_status: 'verified' }
      }),
      Student.findAll(),
      MessListing.findAll({ where: { status: 'active' } })
    ]);

    console.log(`Found ${pgListings.length} PG listings, ${students.length} students, ${messListings.length} mess listings`);

    // Test generateRecommendations
    const recommendations = generateRecommendations(student, pgListings, students, messListings, 5);
    console.log(`Generated ${recommendations.length} recommendations`);

    // Test generateAIResponse
    const aiResponse = generateAIResponse("Hi", student, recommendations);
    console.log('AI Response:', aiResponse.message);

    console.log('✅ AI functionality test completed successfully!');

  } catch (error) {
    console.error('❌ AI test error:', error);
  }
}

testAI();
