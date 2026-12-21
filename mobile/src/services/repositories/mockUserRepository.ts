import { simulateLatency } from '@/services/api/latency';
import { AppError } from '@/services/api/errors';
import { MockTable } from '@/services/database/mockDatabase';
import { STORAGE_KEYS } from '@/services/storage/keyValueStorage';
import type { NewUserInput, PhoneNumber, ProfileUpdate, User } from '@/types/user';
import { createId } from '@/utils/id';
import { phoneKey } from '@/utils/phone';
import { normalizeUsername } from '@/utils/username';
import { validateDateOfBirth, validateMobileNumber, validateUsername } from '@/validation/schemas';
import type { UserRepository } from './userRepository';

const samePhone = (a: PhoneNumber, b: PhoneNumber) => phoneKey(a) === phoneKey(b);

/** The MVP's user repository: users live on this device, in a MockTable. */
export class MockUserRepository implements UserRepository {
  constructor(
    private readonly table = new MockTable<User>(STORAGE_KEYS.mockUsers),
    private readonly latency?: number,
    private readonly now: () => Date = () => new Date(),
  ) {}

  private wait() {
    return simulateLatency(this.latency);
  }

  async findById(id: string) {
    await this.wait();
    return this.table.find((user) => user.id === id);
  }

  async findByPhone(phone: PhoneNumber) {
    await this.wait();
    return this.table.find((user) => samePhone(user, phone));
  }

  async findByUsername(username: string) {
    await this.wait();
    const wanted = normalizeUsername(username);
    return this.table.find((user) => user.username === wanted);
  }

  async isUsernameAvailable(username: string, { excludeUserId }: { excludeUserId?: string } = {}) {
    await this.wait();
    const wanted = normalizeUsername(username);
    const owner = await this.table.find((user) => user.username === wanted);
    return !owner || owner.id === excludeUserId;
  }

  async create(input: NewUserInput) {
    await this.wait();
    const username = normalizeUsername(input.username);
    const invalid =
      validateUsername(username) ?? validateMobileNumber(input.mobileNumber, input.countryCode) ?? validateDateOfBirth(input.dateOfBirth);
    if (invalid) throw new AppError('INVALID_INPUT', invalid);

    return this.table.transaction((rows) => {
      if (rows.some((user) => samePhone(user, input))) throw new AppError('MOBILE_TAKEN');
      if (rows.some((user) => user.username === username)) throw new AppError('USERNAME_TAKEN');
      const at = this.now().toISOString();
      const user: User = {
        id: createId(),
        countryCode: input.countryCode,
        mobileNumber: input.mobileNumber,
        username,
        gender: input.gender,
        dateOfBirth: input.dateOfBirth,
        profileImage: null,
        isProfileCompleted: true,
        createdAt: at,
        updatedAt: at,
        lastLoginAt: at,
      };
      return { rows: [...rows, user], result: user };
    });
  }

  async update(id: string, changes: ProfileUpdate) {
    await this.wait();
    const patch: ProfileUpdate = { ...changes };
    if (patch.username !== undefined) {
      patch.username = normalizeUsername(patch.username);
      const invalid = validateUsername(patch.username);
      if (invalid) throw new AppError('INVALID_INPUT', invalid);
    }
    if (patch.dateOfBirth !== undefined) {
      const invalid = validateDateOfBirth(patch.dateOfBirth);
      if (invalid) throw new AppError('INVALID_INPUT', invalid);
    }

    return this.table.transaction((rows) => {
      const index = rows.findIndex((user) => user.id === id);
      if (index < 0) throw new AppError('USER_NOT_FOUND', 'This profile no longer exists.');
      if (patch.username && rows.some((user) => user.username === patch.username && user.id !== id)) throw new AppError('USERNAME_TAKEN');
      const updated: User = { ...rows[index]!, ...patch, updatedAt: this.now().toISOString() };
      const next = [...rows];
      next[index] = updated;
      return { rows: next, result: updated };
    });
  }

  async recordLogin(id: string) {
    await this.wait();
    return this.table.transaction((rows) => {
      const index = rows.findIndex((user) => user.id === id);
      if (index < 0) throw new AppError('USER_NOT_FOUND', 'This profile no longer exists.');
      const updated: User = { ...rows[index]!, lastLoginAt: this.now().toISOString() };
      const next = [...rows];
      next[index] = updated;
      return { rows: next, result: updated };
    });
  }
}
