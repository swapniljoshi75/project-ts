import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { usernameCandidates } from '../src/users/suggestions.js';
import { usernameProblem } from '../src/users/validation.js';

describe('username suggestions', () => {
  it('starts with name-based ideas', () => {
    const ideas = usernameCandidates({ firstName: 'Swapnil', lastName: 'Joshi', dateOfBirth: '1994-08-15' }, () => 0.5);
    assert.deepEqual(ideas.slice(0, 4), ['swapnil.joshi', 'swapniljoshi', 'swapnil_joshi', 'swapnil.j']);
    assert.ok(ideas.includes('swapnil94'));
  });

  it('strips accents and symbols, and every idea is a valid username', () => {
    const ideas = usernameCandidates({ firstName: 'José-Luis', lastName: "O'Neil", dateOfBirth: null });
    assert.equal(ideas[0], 'joseluis.oneil');
    for (const idea of ideas) assert.equal(usernameProblem(idea), null, idea);
  });

  it('still suggests something without a usable name', () => {
    const ideas = usernameCandidates({ firstName: '李', lastName: null });
    assert.ok(ideas.length > 0);
  });
});
