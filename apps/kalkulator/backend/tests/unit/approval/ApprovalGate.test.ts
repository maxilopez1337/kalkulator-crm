import { describe, it, expect, vi } from 'vitest';
import { ApprovalGate } from '../../../src/approval/ApprovalGate.js';

describe('ApprovalGate', () => {
  it('returns true for action in requiresApproval list', () => {
    const gate = new ApprovalGate({ notify: vi.fn() });
    expect(gate.check('invoice', ['invoice', 'contract'])).toBe(true);
  });

  it('returns false for action not in list', () => {
    const gate = new ApprovalGate({ notify: vi.fn() });
    expect(gate.check('report', ['invoice', 'contract'])).toBe(false);
  });

  it('calls notify when approval is needed', () => {
    const notify = vi.fn();
    const gate = new ApprovalGate({ notify });
    gate.check('invoice', ['invoice']);
    expect(notify).toHaveBeenCalledOnce();
  });

  it('does not call notify when approval is not needed', () => {
    const notify = vi.fn();
    const gate = new ApprovalGate({ notify });
    gate.check('report', ['invoice']);
    expect(notify).not.toHaveBeenCalled();
  });
});
