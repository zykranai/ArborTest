import { faker } from '@faker-js/faker';

export interface TestUser {
  id: string;
  email: string;
  username: string;
  firstName: string;
  lastName: string;
  password: string;
}

export function createUser(overrides: Partial<TestUser> = {}): TestUser {
  const firstName = faker.person.firstName();
  const lastName = faker.person.lastName();
  return {
    id: faker.string.uuid(),
    email: faker.internet.email({ firstName, lastName }),
    username: faker.internet.username({ firstName, lastName }),
    firstName,
    lastName,
    password: faker.internet.password({ length: 16, memorable: false }),
    ...overrides,
  };
}

export function createUserBatch(count: number): TestUser[] {
  return Array.from({ length: count }, () => createUser());
}
