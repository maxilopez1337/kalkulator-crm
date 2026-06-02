import { describe, it, expect, beforeEach } from 'vitest';
import { CircuitBreaker } from '../../../src/error/CircuitBreaker.js';

describe('CircuitBreaker', () => {
  let cb: CircuitBreaker;

  beforeEach(() => {
    cb = new CircuitBreaker({ threshold: 3, windowMs: 5 * 60 * 1000 });
  });

  it('is closed initially', () => {
    expect(cb.isOpen('billing-agent')).toBe(false);
  });

  it('opens after threshold failures', () => {
    cb.recordFailure('billing-agent');
    cb.recordFailure('billing-agent');
    cb.recordFailure('billing-agent');
    expect(cb.isOpen('billing-agent')).toBe(true);
  });

  it('resets after explicit reset call', () => {
    cb.recordFailure('billing-agent');
    cb.recordFailure('billing-agent');
    cb.recordFailure('billing-agent');
    cb.reset('billing-agent');
    expect(cb.isOpen('billing-agent')).toBe(false);
  });

  it('does not trip other agents', () => {
    cb.recordFailure('billing-agent');
    cb.recordFailure('billing-agent');
    cb.recordFailure('billing-agent');
    expect(cb.isOpen('reporting-agent')).toBe(false);
  });
});
