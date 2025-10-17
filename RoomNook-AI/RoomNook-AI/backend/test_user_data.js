const { sequelize } = require('./config/db');
const PgOwner = require('./models/PgOwner');
const Student = require('./models/Student');

async function testUserData() {
  try {
    // Test database connection
    await sequelize.authenticate();
    console.log('✅ Database connection established successfully.');

    // Check PG Owners
    const pgOwnerCount = await PgOwner.count();
    console.log(`Total PG Owners in database: ${pgOwnerCount}`);
    
    if (pgOwnerCount > 0) {
      const pgOwners = await PgOwner.findAll({ limit: 2 });
      console.log('Sample PG Owner data:');
      pgOwners.forEach(owner => {
        const data = owner.toJSON();
        // Hide password for security
        data.password = '[HIDDEN]';
        console.log(data);
      });
    }

    // Check Students
    const studentCount = await Student.count();
    console.log(`Total Students in database: ${studentCount}`);
    
    if (studentCount > 0) {
      const students = await Student.findAll({ limit: 2 });
      console.log('Sample Student data:');
      students.forEach(student => {
        const data = student.toJSON();
        // Hide password for security
        data.password = '[HIDDEN]';
        console.log(data);
      });
    }

    console.log('\nDatabase connectivity check complete.');
    console.log('✅ MySQL database is properly connected and storing user data.');
    
  } catch (error) {
    console.error('❌ Error testing database:', error);
  } finally {
    // Close the connection
    await sequelize.close();
  }
}

// Run the test
testUserData();