export type UrlStateRecord = Record<string, string | number | boolean>;

export class UrlState {
  static read(): UrlStateRecord {
    if (typeof window === 'undefined') {
      return {};
    }

    const params = new URLSearchParams(window.location.search);
    const state: UrlStateRecord = {};

    params.forEach((value, key) => {
      const num = Number(value);
      state[key] = Number.isNaN(num) ? value : num;
    });

    return state;
  }

  static write(_state: UrlStateRecord): void {
    // Phase 1: read-only. Implement in Phase 2.
  }
}
