import nextJest from "next/jest.js";

const createJestConfig = nextJest({ dir: "./" });

// MSW и его зависимости поставляются только как ES-модули, а Jest выполняет CommonJS.
const ESM_PACKAGES = [
  "msw",
  "@msw",
  "@mswjs",
  "@open-draft",
  "cookie",
  "headers-polyfill",
  "rettime",
  "set-cookie-parser",
  "until-async",
];

const config = {
  testEnvironment: "<rootDir>/tests/environment.mjs",
  setupFilesAfterEnv: ["<rootDir>/tests/setup.ts"],
  testMatch: ["**/*.test.{ts,tsx}"],
  moduleNameMapper: { "^@/(.*)$": "<rootDir>/src/$1" },
  testTimeout: 15_000,
  collectCoverageFrom: [
    "src/{core,features,shared}/**/*.{ts,tsx}",
    "src/proxy.ts",
    "!src/**/index.ts",
    "!src/**/types.ts",
  ],
  coverageReporters: ["text", "text-summary", "html", "lcov", "json-summary"],
  coverageThreshold: { global: { branches: 80 } },
};

export default async function jestConfig() {
  const nextConfig = await createJestConfig(config)();
  return {
    ...nextConfig,
    transformIgnorePatterns: [`/node_modules/(?!(${ESM_PACKAGES.join("|")})/)`],
  };
}
