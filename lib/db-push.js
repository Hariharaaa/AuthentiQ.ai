const { execSync } = require('child_process');
const path = require('path');

try {
    console.log('Running npx prisma db push...');
    const cwd = path.resolve(__dirname, '..');
    console.log('CWD:', cwd);

    execSync('npx prisma db push --accept-data-loss', {
        cwd: cwd,
        stdio: 'inherit',
        env: { ...process.env, DATABASE_URL: 'file:./dev.db' }
    });
    console.log('Success!');
} catch (error) {
    console.error('Error running prisma db push:', error.message);
    if (error.stdout) console.log('STDOUT:', error.stdout.toString());
    if (error.stderr) console.error('STDERR:', error.stderr.toString());
    process.exit(1);
}
