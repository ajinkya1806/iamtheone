// backend/create-uploads.js
const fs = require('fs');
const path = require('path');

console.log('📁 Creating uploads directories...');

const uploadsDir = path.join(__dirname, 'uploads');
const resumesDir = path.join(uploadsDir, 'resumes');

try {
    if (!fs.existsSync(uploadsDir)) {
        fs.mkdirSync(uploadsDir, { recursive: true });
        console.log('✅ Created uploads directory');
    } else {
        console.log('✅ Uploads directory already exists');
    }

    if (!fs.existsSync(resumesDir)) {
        fs.mkdirSync(resumesDir, { recursive: true });
        console.log('✅ Created resumes directory');
    } else {
        console.log('✅ Resumes directory already exists');
    }

    console.log('🎉 All directories created successfully!');
} catch (error) {
    console.error('❌ Error creating directories:', error.message);
    process.exit(1);
}
