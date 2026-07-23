import type { BaseRecord, ListQuery, Paginated } from '@/types';
import { table, set_table, type MockDatabase } from '@/mock/db';

// Generic list/CRUD over a mock table. Repositories are the ONLY code allowed
// to read/write the mock DB — services depend on repositories, not storage.
export class BaseRepository<T extends BaseRecord & Record<string, unknown>> {
  constructor(
    private readonly table_key: keyof MockDatabase,
    // Fields scanned by free-text search.
    private readonly search_fields: (keyof T)[] = [],
  ) {}

  private rows(): T[] {
    return table(this.table_key) as unknown as T[];
  }

  private save(rows: T[]): void {
    set_table(this.table_key, rows as unknown as MockDatabase[keyof MockDatabase]);
  }

  list(query: ListQuery = {}): Paginated<T> {
    let rows = [...this.rows()];

    // Status filter (default hides archived unless explicitly requested).
    if (query.status && query.status !== 'all') {
      rows = rows.filter((r) => r.status === query.status);
    } else if (!query.status) {
      rows = rows.filter((r) => r.status !== 'archived');
    }

    // Scoped filters (e.g. { company_id }).
    if (query.filters) {
      for (const [field, value] of Object.entries(query.filters)) {
        if (value === undefined || value === '') continue;
        rows = rows.filter((r) => String(r[field as keyof T] ?? '') === value);
      }
    }

    // Free-text search across configured fields.
    if (query.search && this.search_fields.length) {
      const needle = query.search.toLowerCase();
      rows = rows.filter((r) =>
        this.search_fields.some((f) => String(r[f] ?? '').toLowerCase().includes(needle)),
      );
    }

    // Sort.
    if (query.sort_by) {
      const dir = query.sort_dir === 'desc' ? -1 : 1;
      const key = query.sort_by as keyof T;
      rows.sort((a, b) => {
        const av = a[key];
        const bv = b[key];
        if (av === bv) return 0;
        return (av! > bv! ? 1 : -1) * dir;
      });
    }

    const total = rows.length;
    const page = query.page ?? 1;
    const page_size = query.page_size ?? 10;
    const start = (page - 1) * page_size;
    return { items: rows.slice(start, start + page_size), total, page, page_size };
  }

  find_all(): T[] {
    return [...this.rows()];
  }

  find_by_id(id: string): T | undefined {
    return this.rows().find((r) => r.id === id);
  }

  find_where(predicate: (row: T) => boolean): T[] {
    return this.rows().filter(predicate);
  }

  insert(row: T): T {
    const rows = this.rows();
    rows.push(row);
    this.save(rows);
    return row;
  }

  update(id: string, patch: Partial<T>): T | undefined {
    const rows = this.rows();
    const idx = rows.findIndex((r) => r.id === id);
    if (idx === -1) return undefined;
    const updated = {
      ...rows[idx],
      ...patch,
      version: rows[idx].version + 1,
      updated_at: new Date().toISOString(),
    } as T;
    rows[idx] = updated;
    this.save(rows);
    return updated;
  }

  archive(id: string): T | undefined {
    return this.update(id, {
      status: 'archived',
      archived_at: new Date().toISOString(),
    } as Partial<T>);
  }

  restore(id: string): T | undefined {
    return this.update(id, { status: 'active', archived_at: null } as Partial<T>);
  }

  remove(id: string): boolean {
    const rows = this.rows();
    const next = rows.filter((r) => r.id !== id);
    if (next.length === rows.length) return false;
    this.save(next);
    return true;
  }
}
