// backend/setup.js
const fs = require('fs');
const path = require('path');
const mysql = require('mysql2');
require('dotenv').config();

console.log('🚀 TNP Portal Setup Script');
console.log('==========================\n');

// Check if .env file exists
if (!fs.existsSync('.env')) {
    console.log('❌ .env file not found!');
    console.log('Please create a .env file based on env.example');
    console.log('Then run this script again.\n');
    process.exit(1);
}

// Validate environment variables
const requiredEnvVars = ['DB_HOST', 'DB_USER', 'DB_PASSWORD', 'DB_NAME'];
const missingVars = requiredEnvVars.filter(varName => !process.env[varName]);

if (missingVars.length > 0) {
    console.log('❌ Missing required environment variables:', missingVars);
    console.log('Please check your .env file configuration\n');
    process.exit(1);
}

console.log('✅ Environment variables validated');

// Create uploads directory if it doesn't exist
const uploadsDir = path.join(__dirname, 'uploads');
const resumesDir = path.join(uploadsDir, 'resumes');

if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
    console.log('✅ Created uploads directory');
}

if (!fs.existsSync(resumesDir)) {
    fs.mkdirSync(resumesDir, { recursive: true });
    console.log('✅ Created resumes directory');
}

// Test database connection
console.log('\n🔌 Testing database connection...');

const connection = mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    port: process.env.DB_PORT || 3306
});

connection.connect((err) => {
    if (err) {
        console.log('❌ Database connection failed:', err.message);
        console.log('Please check your database configuration and ensure MySQL is running\n');
        process.exit(1);
    }
    
    console.log('✅ Database connection successful');
    
    // Create database if it doesn't exist
    connection.query(`CREATE DATABASE IF NOT EXISTS ${process.env.DB_NAME}`, (err) => {
        if (err) {
            console.log('❌ Failed to create database:', err.message);
            connection.end();
            process.exit(1);
        }
        
        console.log(`✅ Database '${process.env.DB_NAME}' ready`);
        
        // Use the database
        connection.query(`USE ${process.env.DB_NAME}`, (err) => {
            if (err) {
                console.log('❌ Failed to use database:', err.message);
                connection.end();
                process.exit(1);
            }
            
            console.log('✅ Database selected');
            
            // Read and execute database schema
            const schemaPath = path.join(__dirname, 'database.sql');
            if (fs.existsSync(schemaPath)) {
                const schema = fs.readFileSync(schemaPath, 'utf8');
                
                // Split schema into individual statements and filter out comments and empty lines
                const statements = schema
                    .split(';')
                    .map(stmt => stmt.trim())
                    .filter(stmt => {
                        const cleanStmt = stmt.replace(/--.*$/gm, '').trim();
                        return cleanStmt.length > 0 && 
                               !cleanStmt.startsWith('--') && 
                               !cleanStmt.startsWith('/*') &&
                               !cleanStmt.startsWith('*/');
                    });
                
                console.log(`📋 Found ${statements.length} SQL statements to execute`);
                
                let executedCount = 0;
                let errorCount = 0;
                const errors = [];
                
                // Execute statements sequentially to avoid dependency issues
                const executeStatements = async (index) => {
                    if (index >= statements.length) {
                        // All statements processed
                        console.log(`\n📊 Setup Summary:`);
                        console.log(`✅ Successfully executed: ${executedCount} statements`);
                        if (errorCount > 0) {
                            console.log(`❌ Failed: ${errorCount} statements`);
                            console.log('\n❌ Errors encountered:');
                            errors.forEach((error, i) => {
                                console.log(`   ${i + 1}. Statement ${error.statementIndex + 1}: ${error.message}`);
                                console.log(`      SQL: ${error.sql.substring(0, 100)}...`);
                            });
                        }
                        
                        if (errorCount === 0) {
                            console.log('\n🎉 Setup completed successfully!');
                            console.log('\n📝 Next steps:');
                            console.log('1. Start the backend server: npm run dev');
                            console.log('2. Start the frontend: cd ../frontend && npm run dev');
                            console.log('3. Access the application at http://localhost:5173');
                            console.log('\n🔑 Default credentials:');
                            console.log('   Admin: admin / admin123');
                            console.log('   Student: student / student123');
                        } else {
                            console.log('\n⚠️  Setup completed with errors. Please check the logs above.');
                            console.log('\n💡 Tips to resolve errors:');
                            console.log('   - Check if MySQL version supports the syntax used');
                            console.log('   - Ensure all required MySQL privileges are granted');
                            console.log('   - Try running the failed statements manually in MySQL');
                        }
                        
                        connection.end();
                        process.exit(errorCount > 0 ? 1 : 0);
                    }
                    
                    const statement = statements[index];
                    if (statement.trim()) {
                        console.log(`   Executing statement ${index + 1}...`);
                        
                        connection.query(statement, (err) => {
                            if (err) {
                                console.log(`   ❌ Error executing statement ${index + 1}: ${err.message}`);
                                errorCount++;
                                errors.push({
                                    statementIndex: index,
                                    message: err.message,
                                    sql: statement
                                });
                            } else {
                                console.log(`   ✅ Statement ${index + 1} executed successfully`);
                                executedCount++;
                            }
                            
                            // Execute next statement
                            executeStatements(index + 1);
                        });
                    } else {
                        // Skip empty statements
                        executeStatements(index + 1);
                    }
                };
                
                // Start executing statements
                executeStatements(0);
                
            } else {
                console.log('❌ database.sql file not found!');
                console.log('Please ensure the database schema file exists');
                connection.end();
                process.exit(1);
            }
        });
    });
});

// Handle process termination
process.on('SIGINT', () => {
    console.log('\n\n🛑 Setup interrupted by user');
    if (connection) {
        connection.end();
    }
    process.exit(0);
});
