import { fail, ok, service_error, type Result } from '@/types';
import { simulate_latency, should_inject_error, get_controls } from '@/mock/controls';

// Wraps a synchronous mock operation with realistic async behaviour:
// configurable latency + deterministic error injection. Read operations skip
// the error injection so browsing the demo stays smooth; mutations honour it.
export async function mock_call<T>(
  fn: () => T,
  options: { is_mutation?: boolean; latency_multiplier?: number } = {},
): Promise<Result<T>> {
  await simulate_latency(options.latency_multiplier ?? 1);

  if (options.is_mutation && should_inject_error()) {
    const offline = get_controls().is_offline;
    return fail(
      service_error(
        offline ? 'offline' : 'network_error',
        offline
          ? 'You appear to be offline. Please check your connection and try again.'
          : 'A network error occurred. Please try again.',
      ),
    );
  }

  try {
    return ok(fn());
  } catch (err) {
    return fail(
      service_error('unknown', err instanceof Error ? err.message : 'Unexpected error'),
    );
  }
}

// For read paths where we still want latency but never synthetic failures.
export async function mock_read<T>(fn: () => T, latency_multiplier = 0.6): Promise<T> {
  await simulate_latency(latency_multiplier);
  return fn();
}
