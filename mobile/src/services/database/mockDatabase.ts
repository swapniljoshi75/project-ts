import { keyValueStorage } from '@/services/storage/keyValueStorage';

/**
 * A tiny on-device table for the mock backend: a list of records kept in
 * AsyncStorage, loaded once and written back after every change.
 *
 * It stands in for a real database (Supabase, PostgreSQL, our own API) during
 * the MVP. Only the repositories use it, so swapping it out never touches the UI.
 */
export class MockTable<T extends { id: string }> {
  private rows: T[] | null = null;
  private loading: Promise<T[]> | null = null;
  /** Writes run one after another, so two quick changes can't overwrite each other. */
  private queue: Promise<unknown> = Promise.resolve();

  constructor(private readonly storageKey: string) {}

  private async load(): Promise<T[]> {
    if (this.rows) return this.rows;
    this.loading ??= keyValueStorage.getJSON<T[]>(this.storageKey).then((rows) => {
      this.rows = Array.isArray(rows) ? rows : [];
      return this.rows;
    });
    return this.loading;
  }

  async all(): Promise<T[]> {
    return [...(await this.load())];
  }

  async find(predicate: (row: T) => boolean): Promise<T | null> {
    return (await this.load()).find(predicate) ?? null;
  }

  /**
   * Runs `change` on the current rows and saves the result. `change` may throw
   * to reject the write (a uniqueness violation, say); nothing is saved then.
   */
  transaction<R>(change: (rows: T[]) => { rows: T[]; result: R }): Promise<R> {
    const run = this.queue.then(async () => {
      const current = await this.load();
      const { rows, result } = change([...current]);
      await keyValueStorage.setJSON(this.storageKey, rows);
      this.rows = rows;
      return result;
    });
    this.queue = run.catch(() => undefined);
    return run;
  }

  /** Forgets the in-memory copy (tests use this to simulate an app restart). */
  resetCache(): void {
    this.rows = null;
    this.loading = null;
  }
}
