import pino from 'pino';
import { config } from './config.js';

const isDev = process.env.NODE_ENV !== 'production' && process.env.NODE_ENV !== 'test';

export const logger = pino({
  name: config.framework.name,
  level: config.logLevel,
  ...(isDev && {
    transport: {
      target: 'pino-pretty',
      options: { colorize: true, translateTime: 'SYS:standard' },
    },
  }),
});

export function createChildLogger(bindings: Record<string, unknown>) {
  return logger.child(bindings);
}
