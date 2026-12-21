import { MockTable } from '@/services/database/mockDatabase';
import { MockUserRepository } from '@/services/repositories/mockUserRepository';
import type { NewUserInput, User } from '@/types/user';
import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY = 'test:users';
const newRepo = () => new MockUserRepository(new MockTable<User>(KEY), 0);

const alice: NewUserInput = { countryCode: 'IN', mobileNumber: '9876543210', username: 'alice', gender: 'female', dateOfBirth: '1995-06-14' };
const bob: NewUserInput = { countryCode: 'IN', mobileNumber: '9123456780', username: 'bob.b', gender: 'male', dateOfBirth: '1990-01-01' };

beforeEach(async () => {
  await AsyncStorage.clear();
});

describe('MockUserRepository', () => {
  it('creates a complete user record', async () => {
    const repo = newRepo();
    const user = await repo.create(alice);
    expect(user).toMatchObject({ username: 'alice', mobileNumber: '9876543210', countryCode: 'IN', isProfileCompleted: true, profileImage: null });
    expect(user.id).toEqual(expect.any(String));
    expect(await repo.findByPhone({ countryCode: 'IN', mobileNumber: '9876543210' })).toEqual(user);
  });

  it('prevents duplicate usernames, ignoring case', async () => {
    const repo = newRepo();
    await repo.create(alice);
    await expect(repo.create({ ...bob, username: 'ALICE' })).rejects.toMatchObject({ code: 'USERNAME_TAKEN' });
    expect(await repo.isUsernameAvailable('Alice')).toBe(false);
    expect(await repo.isUsernameAvailable('alice', { excludeUserId: (await repo.findByUsername('alice'))!.id })).toBe(true);
  });

  it('prevents duplicate mobile numbers', async () => {
    const repo = newRepo();
    await repo.create(alice);
    await expect(repo.create({ ...bob, mobileNumber: alice.mobileNumber })).rejects.toMatchObject({ code: 'MOBILE_TAKEN' });
    expect(await new MockTable<User>(KEY).all()).toHaveLength(1);
  });

  it('updates the existing record instead of creating a new one', async () => {
    const repo = newRepo();
    const created = await repo.create(alice);
    const updated = await repo.update(created.id, { username: 'alice.w', gender: 'other' });
    expect(updated.id).toBe(created.id);
    expect(updated).toMatchObject({ username: 'alice.w', gender: 'other' });
    expect(await repo.findByUsername('alice')).toBeNull();
  });

  it('rejects a username change to a taken name', async () => {
    const repo = newRepo();
    const a = await repo.create(alice);
    await repo.create(bob);
    await expect(repo.update(a.id, { username: 'bob.b' })).rejects.toMatchObject({ code: 'USERNAME_TAKEN' });
  });

  it('keeps users across app restarts', async () => {
    const created = await newRepo().create(alice);
    const afterRestart = newRepo();
    expect(await afterRestart.findById(created.id)).toEqual(created);
  });
});
