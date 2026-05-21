import { mkdirSync, writeFileSync, appendFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import type { AiTraceEvent } from '../core/schemas/index.js';
import { AiTraceEventSchema } from '../core/schemas/index.js';
import { config } from '../core/config.js';

const TRACE_DIR = join(process.cwd(), 'reports', 'ai-traces');

export class TraceStore {
  private sessionId: string;
  private events: AiTraceEvent[] = [];

  constructor(sessionId?: string) {
    this.sessionId = sessionId ?? `session-${Date.now()}`;
    if (!existsSync(TRACE_DIR)) {
      mkdirSync(TRACE_DIR, { recursive: true });
    }
  }

  record(event: Omit<AiTraceEvent, 'timestamp'>): void {
    if (!config.ai.traceEnabled) return;

    const full: AiTraceEvent = AiTraceEventSchema.parse({
      ...event,
      timestamp: new Date().toISOString(),
    });
    this.events.push(full);

    const line = JSON.stringify(full) + '\n';
    appendFileSync(join(TRACE_DIR, `${this.sessionId}.jsonl`), line);
  }

  flush(): string {
    const path = join(TRACE_DIR, `${this.sessionId}-summary.json`);
    writeFileSync(path, JSON.stringify({ sessionId: this.sessionId, events: this.events }, null, 2));
    return path;
  }

  getEvents(): AiTraceEvent[] {
    return [...this.events];
  }
}

let globalTrace: TraceStore | null = null;

export function getTraceStore(sessionId?: string): TraceStore {
  if (!globalTrace || sessionId) {
    globalTrace = new TraceStore(sessionId);
  }
  return globalTrace;
}

export function resetTraceStore(): void {
  globalTrace = null;
}
