// Run: node tools/create-password-hash.js
// The password is not echoed to the terminal. Copy the resulting hash into Netlify.
const crypto = require('crypto');

if (!process.stdin.isTTY || typeof process.stdin.setRawMode !== 'function') {
  console.error('Run this script directly in a terminal so password input can be hidden.');
  process.exit(1);
}
process.stdout.write('Enter a strong admin password (12+ characters): ');
let password = '';
process.stdin.setRawMode(true);
process.stdin.resume();
process.stdin.on('data', chunk => {
  for (const byte of chunk) {
    if (byte === 3) { // Ctrl+C
      process.stdin.setRawMode(false);
      process.stdout.write('\nCancelled.\n');
      process.exit(130);
    }
    if (byte === 13 || byte === 10) {
      process.stdin.setRawMode(false);
      process.stdin.pause();
      process.stdout.write('\n');
      if (password.length < 12 || password.length > 128) {
        console.error('Password must be 12–128 characters. No hash created.');
        process.exitCode = 1;
        return;
      }
      const salt = crypto.randomBytes(16).toString('hex');
      const hash = crypto.scryptSync(password, salt, 64).toString('hex');
      password = '';
      console.log('SHOP_ADMIN_PASSWORD_HASH=' + `scrypt$${salt}$${hash}`);
      return;
    }
    if (byte === 8 || byte === 127) password = password.slice(0, -1);
    else if (byte >= 32 && byte <= 126) password += String.fromCharCode(byte);
  }
});
