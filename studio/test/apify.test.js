import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizePost } from '../lib/apify.js';

test('post trouvé par recherche : auteur, photo, lien et chiffres sont repris', () => {
  const p = normalizePost({ content: 'Je publie mais personne ne me contacte.', linkedinUrl: 'https://www.linkedin.com/posts/x', author: { name: 'Jean Dupont', linkedinUrl: 'https://www.linkedin.com/in/jd', avatar: { url: 'https://media.licdn.com/a.jpg' } }, engagement: { likes: 12, comments: 3 }, postedAt: { date: '2026-12-01' } });
  assert.equal(p.author, 'Jean Dupont');
  assert.equal(p.avatar, 'https://media.licdn.com/a.jpg');
  assert.equal(p.authorUrl, 'https://www.linkedin.com/in/jd');
  assert.equal(p.likes, 12); assert.equal(p.comments, 3); assert.equal(p.postedAt, '2026-12-01');
});
