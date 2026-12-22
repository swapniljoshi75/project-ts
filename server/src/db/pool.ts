import pg from 'pg';

// Return DATE columns as 'YYYY-MM-DD' strings, not JS Dates shifted by time zone.
pg.types.setTypeParser(pg.types.builtins.DATE, (value) => value);

export type Db = pg.Pool;

export function createPool(connectionString: string): Db {
  return new pg.Pool({ connectionString, max: 10 });
}
