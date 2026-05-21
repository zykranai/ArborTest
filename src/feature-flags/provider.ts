import { loadEnvironment } from '../data/env-loader.js';
import { createChildLogger } from '../core/logger.js';

const log = createChildLogger({ module: 'feature-flags' });

export interface FeatureFlagProvider {
  isEnabled(flag: string): Promise<boolean>;
}

/** Local config-based flags from environment JSON */
export class ConfigFeatureFlagProvider implements FeatureFlagProvider {
  async isEnabled(flag: string): Promise<boolean> {
    const env = loadEnvironment();
    const value = env.featureFlags?.[flag];
    log.debug({ flag, value }, 'Feature flag lookup');
    return value ?? false;
  }
}

/**
 * LaunchDarkly-style provider stub — wire to real SDK in production.
 * Set LAUNCHDARKLY_SDK_KEY to enable.
 */
export class LaunchDarklyProvider implements FeatureFlagProvider {
  async isEnabled(flag: string): Promise<boolean> {
    if (!process.env.LAUNCHDARKLY_SDK_KEY) {
      return new ConfigFeatureFlagProvider().isEnabled(flag);
    }
    // TODO: integrate @launchdarkly/node-server-sdk
    log.warn({ flag }, 'LaunchDarkly SDK not wired — falling back to config');
    return new ConfigFeatureFlagProvider().isEnabled(flag);
  }
}

export function getFeatureFlagProvider(): FeatureFlagProvider {
  if (process.env.LAUNCHDARKLY_SDK_KEY) return new LaunchDarklyProvider();
  if (process.env.UNLEASH_URL) return new ConfigFeatureFlagProvider();
  return new ConfigFeatureFlagProvider();
}
