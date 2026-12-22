import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { usernameCandidates, usernameVariants } from '../src/users/suggestions.js';
import { usernameProblem } from '../src/users/validation.js';

describe('username suggestions', () => {
  it('starts with name-based ideas', () => {
    const ideas = usernameCandidates({ firstName: 'Swapnil', lastName: 'Joshi', dateOfBirth: '1994-08-15' }, () => 0.5);
    assert.deepEqual(ideas.slice(0, 4), ['swapnil_joshi', 'swapniljoshi', 'swapnil_j', 's_joshi']);
    assert.ok(ideas.includes('swapnil94'));
  });

  it('strips accents and symbols, and every idea is a valid username', () => {
    const ideas = usernameCandidates({ firstName: 'José-Luis', lastName: "O'Neil", dateOfBirth: null });
    assert.equal(ideas[0], 'joseluis_oneil');
    for (const idea of ideas) assert.equal(usernameProblem(idea), null, idea);
  });

  it('still suggests something without a usable name', () => {
    const ideas = usernameCandidates({ firstName: '李', lastName: null });
    assert.ok(ideas.length > 0);
  });
});

describe('variants of a taken username', () => {
  it('builds on what was typed, all valid and never the typed name itself', () => {
    const ideas = usernameVariants('Swapnil', { firstName: 'Swapnil', lastName: 'Joshi', dateOfBirth: '1994-08-15' }, () => 0.5);
    assert.ok(ideas.length >= 5);
    assert.ok(!ideas.includes('swapnil'));
    assert.ok(ideas.every((idea) => idea.includes('swapnil')));
    assert.ok(ideas.includes('swapnil94'));
    for (const idea of ideas) assert.equal(usernameProblem(idea), null, idea);
  });
});
