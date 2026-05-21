import { test as base } from '@playwright/test';
import { ApiClient } from '../../src/api/api-client.js';
import { ActionWrapper } from '../../src/framework/actions/action-wrapper.js';
import { getFeatureFlagProvider, type FeatureFlagProvider } from '../../src/feature-flags/provider.js';
import { loadEnvironment, type EnvironmentConfig } from '../../src/data/env-loader.js';
import { createUser, type TestUser } from '../../src/data/factories/user.factory.js';
import { blockThirdPartyRequests } from '../../src/network/block-third-party.js';
import { attachConsoleAndNetworkCapture } from '../../src/reporting/console-network-capture.js';
import { FailureAnalyzer } from '../../src/ai/failure-analyzer.js';

type TestFixtures = {
  env: EnvironmentConfig;
  api: ApiClient;
  actions: ActionWrapper;
  testUser: TestUser;
  featureFlags: FeatureFlagProvider;
  failureAnalyzer: FailureAnalyzer;
  blockThirdParty: void;
  captureLogs: void;
};

export const test = base.extend<TestFixtures>({
  env: async ({}, use) => {
    await use(loadEnvironment());
  },

  api: async ({ request }, use) => {
    await use(new ApiClient(request));
  },

  actions: async ({ page }, use) => {
    await use(new ActionWrapper(page));
  },

  testUser: async ({}, use) => {
    const user = createUser();
    await use(user);
  },

  featureFlags: async ({}, use) => {
    await use(getFeatureFlagProvider());
  },

  failureAnalyzer: async ({}, use) => {
    await use(new FailureAnalyzer());
  },

  blockThirdParty: [
    async ({ page }, use) => {
      if (process.env.BLOCK_THIRD_PARTY !== 'false') {
        await blockThirdPartyRequests(page);
      }
      await use();
    },
    { auto: true },
  ],

  captureLogs: [
    async ({ page }, use, testInfo) => {
      attachConsoleAndNetworkCapture(page, testInfo.testId);
      await use();
    },
    { auto: true },
  ],
});

export { expect } from '@playwright/test';
