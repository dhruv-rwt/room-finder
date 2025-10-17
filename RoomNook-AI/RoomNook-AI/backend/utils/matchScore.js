// Match Score Calculation Utilities

/**
 * Find compatible roommates for a student
 * @param {Object} student - Student profile
 * @param {Array} allStudents - All students array
 * @param {number} limit - Maximum number of roommates to return
 * @returns {Array} Array of compatible roommates with compatibility scores
 */
function findCompatibleRoommates(student, allStudents, limit = 10) {
  const compatibleRoommates = [];
  
  allStudents.forEach(potentialRoommate => {
    // Skip self
    if (potentialRoommate.id === student.id) return;
    
    const compatibilityScore = calculateCompatibility(student, potentialRoommate);
    
    compatibleRoommates.push({
      student: potentialRoommate,
      compatibilityScore
    });
  });
  
  // Sort by compatibility score (highest first)
  compatibleRoommates.sort((a, b) => b.compatibilityScore - a.compatibilityScore);
  
  return compatibleRoommates.slice(0, limit);
}

/**
 * Calculate compatibility score between two students
 * @param {Object} student1 - First student profile
 * @param {Object} student2 - Second student profile
 * @returns {number} Compatibility score (0-100)
 */
function calculateCompatibility(student1, student2) {
  let score = 0;
  let factors = 0;

  // Food preference compatibility (20 points)
  if (student1.food_preference === student2.food_preference || 
      student1.food_preference === 'both' || 
      student2.food_preference === 'both') {
    score += 20;
  } else if ((student1.food_preference === 'veg' && student2.food_preference === 'non-veg') ||
             (student1.food_preference === 'non-veg' && student2.food_preference === 'veg')) {
    score += 5; // Some compatibility
  }
  factors++;

  // Cleanliness level compatibility (20 points)
  if (student1.cleanliness_level === student2.cleanliness_level) {
    score += 20;
  } else if ((student1.cleanliness_level === 'very_clean' && student2.cleanliness_level === 'moderate') ||
             (student1.cleanliness_level === 'moderate' && student2.cleanliness_level === 'very_clean')) {
    score += 15;
  } else {
    score += 5;
  }
  factors++;

  // Lifestyle compatibility (20 points)
  if (student1.lifestyle === student2.lifestyle) {
    score += 20;
  } else if (student1.lifestyle === 'flexible' || student2.lifestyle === 'flexible') {
    score += 15;
  } else {
    score += 5;
  }
  factors++;

  // Smoking preference compatibility (20 points)
  if (student1.smoking_preference === student2.smoking_preference) {
    score += 20;
  } else if (student1.smoking_preference === 'okay_with_smoking' || student2.smoking_preference === 'okay_with_smoking') {
    score += 15;
  } else if ((student1.smoking_preference === 'non_smoker' && student2.smoking_preference === 'smoker') ||
             (student1.smoking_preference === 'smoker' && student2.smoking_preference === 'non_smoker')) {
    score += 0; // No compatibility
  }
  factors++;

  // Budget compatibility (20 points)
  const budgetOverlap = Math.min(student1.budget_max, student2.budget_max) - Math.max(student1.budget_min, student2.budget_min);
  if (budgetOverlap > 0) {
    score += Math.min(20, budgetOverlap / 1000 * 5); // Scale based on overlap amount
  }
  factors++;

  return Math.round(score);
}

/**
 * Calculate overall match score for a complete housing solution
 * @param {Object} student - Student profile
 * @param {Object} pgListing - PG listing
 * @param {Object} roommate - Potential roommate
 * @param {Object} messListing - Mess listing
 * @returns {Object} Complete match analysis
 */
function calculateCompleteMatchScore(student, pgListing, roommate, messListing) {
  const pgScore = calculatePgCompatibility(student, pgListing);
  const roommateScore = roommate ? calculateCompatibility(student, roommate) : 0;
  const messScore = messListing ? calculateMessCompatibility(student, messListing) : 0;
  
  const perfectScore = perfectMatchScore(pgScore, roommateScore, messScore);
  
  return {
    perfectMatchScore: perfectScore,
    pgScore,
    roommateScore,
    messScore,
    breakdown: {
      pg: { score: pgScore, weight: 0.4 },
      roommate: { score: roommateScore, weight: 0.4 },
      mess: { score: messScore, weight: 0.2 }
    }
  };
}

/**
 * Generate personalized recommendations for a student
 * @param {Object} student - Student profile
 * @param {Array} pgListings - Available PG listings
 * @param {Array} students - All students for roommate matching
 * @param {Array} messListings - Available mess listings
 * @param {number} limit - Number of recommendations
 * @returns {Array} Array of recommendations with scores
 */
function generateRecommendations(student, pgListings, students, messListings, limit = 5) {
  const recommendations = [];
  
  // Filter active PG listings
  const activePgListings = pgListings.filter(pg => pg.status === 'active' && pg.verification_status === 'verified');
  
  // Filter active mess listings
  const activeMessListings = messListings.filter(mess => mess.status === 'active');
  
  // Find compatible roommates
  const compatibleRoommates = findCompatibleRoommates(student, students, 10);
  
  // Generate combinations
  activePgListings.forEach(pg => {
    // Try with different roommates
    compatibleRoommates.forEach(({ student: roommate, compatibilityScore }) => {
      // Try with different mess options
      activeMessListings.forEach(mess => {
        const matchAnalysis = calculateCompleteMatchScore(student, pg, roommate, mess);
        
        recommendations.push({
          pg: {
            id: pg.id,
            title: pg.title,
            location: pg.location,
            rent_amount: pg.rent_amount,
            room_type: pg.room_type,
            amenities: pg.amenities
          },
          roommate: {
            id: roommate.id,
            name: roommate.name,
            university: roommate.university,
            course: roommate.course,
            bio: roommate.bio || 'No bio available'
          },
          mess: {
            id: mess.id,
            name: mess.name,
            location: mess.location,
            monthly_cost: mess.monthly_cost,
            food_type: mess.food_type,
            rating: mess.rating
          },
          perfectMatchScore: matchAnalysis.perfectMatchScore,
          breakdown: matchAnalysis.breakdown,
          totalMonthlyCost: pg.rent_amount + mess.monthly_cost
        });
      });
    });
  });
  
  // Sort by perfect match score and return top recommendations
  return recommendations
    .sort((a, b) => b.perfectMatchScore - a.perfectMatchScore)
    .slice(0, limit);
}

/**
 * Calculate budget feasibility score
 * @param {Object} student - Student profile
 * @param {number} totalCost - Total monthly cost (PG + Mess)
 * @returns {number} Budget feasibility score (0-100)
 */
function calculateBudgetFeasibility(student, totalCost) {
  const avgBudget = (student.budget_min + student.budget_max) / 2;
  
  if (totalCost <= student.budget_min) {
    return 100; // Excellent - within minimum budget
  } else if (totalCost <= avgBudget) {
    return 80; // Good - within average budget
  } else if (totalCost <= student.budget_max) {
    return 60; // Acceptable - within maximum budget
  } else {
    return Math.max(0, 100 - ((totalCost - student.budget_max) / student.budget_max) * 100);
  }
}

/**
 * Generate AI assistant response based on student query
 * @param {string} query - Student's query
 * @param {Object} student - Student profile
 * @param {Array} recommendations - Generated recommendations
 * @returns {Object} AI response with recommendations
 */
function generateAIResponse(query, student, recommendations) {
  const budget = query.match(/\d+/)?.[0] || student.budget_max;
  const location = query.match(/near (\w+)/i)?.[1] || student.preferred_location;
  
  // Filter recommendations based on query
  const filteredRecommendations = recommendations.filter(rec => 
    rec.totalMonthlyCost <= parseInt(budget) && 
    rec.pg.location.toLowerCase().includes(location.toLowerCase())
  );
  
  const topRecommendations = filteredRecommendations.slice(0, 3);
  
  return {
    message: `Here are the top PGs under ₹${budget} near ${location} with Perfect Match Scores™:`,
    recommendations: topRecommendations.map(rec => ({
      pg: rec.pg.title,
      roommate: rec.roommate.name,
      mess: rec.mess.name,
      score: rec.perfectMatchScore,
      totalCost: rec.totalMonthlyCost,
      breakdown: rec.breakdown
    })),
    totalFound: filteredRecommendations.length,
    studentProfile: {
      budget: `${student.budget_min}-${student.budget_max}`,
      location: student.preferred_location,
      foodPreference: student.food_preference,
      lifestyle: student.lifestyle
    }
  };
}

module.exports = {
  calculateCompleteMatchScore,
  generateRecommendations,
  calculateBudgetFeasibility,
  generateAIResponse
};
