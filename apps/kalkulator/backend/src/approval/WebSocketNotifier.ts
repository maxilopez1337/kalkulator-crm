import type { WebSocket } from 'ws';

export class WebSocketNotifier {
  private connections = new Set<WebSocket>();

  register(ws: WebSocket): void {
    this.connections.add(ws);
    ws.on('close', () => this.connections.delete(ws));
  }

  notify(actionType: string, taskId: string, agentType: string, payload: unknown): void {
    const message = JSON.stringify({
      type: 'approval_required',
      taskId,
      agentType,
      actionType,
      payload,
      timestamp: new Date().toISOString(),
    });
    this.connections.forEach((ws) => {
      if (ws.readyState === ws.OPEN) ws.send(message);
    });
  }
}
