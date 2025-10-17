const { sequelize } = require('./config/db');
const PgListing = require('./models/PgListing');

async function testPgListings() {
  try {
    await sequelize.authenticate();
    console.log('✅ Database connection established');

    // Test simple query
    const count = await PgListing.count();
    console.log(`Total PG listings: ${count}`);

    // Test with where clause
    const verifiedCount = await PgListing.count({
      where: { verification_status: 'verified' }
    });
    console.log(`Verified PG listings: ${verifiedCount}`);

    // Test findAndCountAll
    const result = await PgListing.findAndCountAll({
      where: { verification_status: 'verified' },
      limit: 6,
      offset: 0
    });
    console.log(`Found ${result.count} listings, returning ${result.rows.length}`);

    if (result.rows.length > 0) {
      console.log('First listing:', result.rows[0].toJSON());
    }

  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await sequelize.close();
  }
}

testPgListings();
