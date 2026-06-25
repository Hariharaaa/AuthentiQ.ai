const { execSync } = require('child_process');

try {
    console.log('Running npx prisma generate...');
    const output = execSync('npx prisma generate', {
        cwd: __dirname + '/../',
        stdio: 'inherit',
        env: { ...process.env, DATABASE_URL: 'file:./dev.db' }
    });
    console.log('Success!');
} catch (error) {
    console.error('Error running prisma generate:', error.message);
    process.exit(1);
}
