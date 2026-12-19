import assert from 'node:assert/strict';
import test from 'node:test';
import { wordpressAuthHeader } from '../scripts/wordpress-auth.mjs';

test('WordPress publishing requires both credentials', () => {
  assert.throws(() => wordpressAuthHeader({}), /NEXILO_WP_USER/);
  assert.throws(
    () => wordpressAuthHeader({ NEXILO_WP_USER: 'editor', NEXILO_WP_APP_PASSWORD: ' ' }),
    /NEXILO_WP_APP_PASSWORD/
  );
});

test('WordPress credentials are read only when a request needs them', () => {
  const header = wordpressAuthHeader({
    NEXILO_WP_USER: 'editor',
    NEXILO_WP_APP_PASSWORD: 'test-password',
  });
  assert.equal(header, `Basic ${Buffer.from('editor:test-password').toString('base64')}`);
});
