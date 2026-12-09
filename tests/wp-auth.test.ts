import test from 'node:test';
import assert from 'node:assert/strict';
import { wordpressAuthHeader } from '../scripts/wordpress-auth.mjs';

test('WordPress publisher refuses missing credentials', () => {
  assert.throws(() => wordpressAuthHeader({}), /NEXILO_WP_USER/);
  assert.throws(() => wordpressAuthHeader({ NEXILO_WP_USER: 'editor' }), /NEXILO_WP_APP_PASSWORD/);
});

test('WordPress publisher uses configured credentials', () => {
  const header = wordpressAuthHeader({
    NEXILO_WP_USER: 'editor',
    NEXILO_WP_APP_PASSWORD: 'sample app password',
  });
  assert.equal(header, `Basic ${Buffer.from('editor:sample app password').toString('base64')}`);
});
