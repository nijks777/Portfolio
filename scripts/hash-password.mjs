#!/usr/bin/env node
/**
 * Prints an ADMIN_PASSWORD_HASH value for the admin login.
 *
 *   npm run admin:hash-password
 *
 * Type the password when asked (it isn't echoed). Paste the printed line into
 * the server's .env. The password itself is never stored anywhere.
 * For scripts, the password can also be piped in on stdin.
 */
import { randomBytes, scryptSync } from 'node:crypto';
import { createInterface } from 'node:readline';

const N = 16384;
const r = 8;
const p = 1;

function hash(password) {
  const salt = randomBytes(16);
  const key = scryptSync(password, salt, 64, { N, r, p });
  return `scrypt:${N}:${r}:${p}:${salt.toString('base64url')}:${key.toString('base64url')}`;
}

async function readPassword() {
  if (!process.stdin.isTTY) {
    let data = '';
    for await (const chunk of process.stdin) data += chunk;
    return data.replace(/\r?\n$/, '');
  }
  const rl = createInterface({ input: process.stdin, output: process.stdout, terminal: true });
  const ask = (q) =>
    new Promise((resolve) => {
      // Hide what's typed.
      rl._writeToOutput = (s) => {
        if (s.startsWith(q)) rl.output.write(q);
      };
      rl.question(q, (answer) => {
        rl.output.write('\n');
        resolve(answer);
      });
    });
  const first = await ask('New admin password: ');
  const second = await ask('Type it again: ');
  rl.close();
  if (first !== second) {
    console.error('The two passwords did not match. Nothing was printed.');
    process.exit(1);
  }
  return first;
}

const password = await readPassword();
if (password.length < 10) {
  console.error('Use at least 10 characters.');
  process.exit(1);
}
console.log(`ADMIN_PASSWORD_HASH=${hash(password)}`);
