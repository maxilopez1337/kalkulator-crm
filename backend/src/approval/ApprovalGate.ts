export interface ApprovalNotifier {
  notify(actionType: string): void;
}

export class ApprovalGate {
  constructor(private notifier: ApprovalNotifier) {}

  check(actionType: string, requiresApproval: string[]): boolean {
    const needed = requiresApproval.includes(actionType);
    if (needed) this.notifier.notify(actionType);
    return needed;
  }
}
