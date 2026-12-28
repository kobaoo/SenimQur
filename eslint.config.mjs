import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

// Список фич: при добавлении новой фичи её имя нужно дописать сюда.
const FEATURES = ["auth", "buildings", "readings", "registration", "sensors", "status", "users", "warnings"];

const noDeepFeatureImports = {
  group: ["@/features/*/*"],
  message: "Импортируйте фичу только через её публичный API: @/features/<имя>.",
};

// Запрещает обойти правило выше относительным путём вида ../../buildings/store.
const noRelativeFeatureImports = {
  regex: `^(\\.\\./)+(${FEATURES.join("|")})(/|$)`,
  message: "Другую фичу импортируйте через @/features/<имя>.",
};

const noMocksInClient = {
  group: ["@/mocks/*", "@/core/server/*", "@/app/*"],
  message: "Клиентский код получает данные только через API.",
};

const restrictImports = (...patterns) => ({
  "no-restricted-imports": ["error", { patterns }],
});

// Если файл подходит под несколько блоков, действует последний, поэтому
// в каждом блоке перечислены все нужные запреты целиком.
const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    files: ["src/**/*.{ts,tsx}"],
    rules: restrictImports(noDeepFeatureImports),
  },
  {
    files: ["src/features/**/*.{ts,tsx}"],
    rules: {
      ...restrictImports(noDeepFeatureImports, noRelativeFeatureImports, noMocksInClient),
      "no-restricted-globals": [
        "error",
        { name: "fetch", message: "Запросы идут через services и apiRequest." },
      ],
    },
  },
  {
    files: ["src/features/*/components/presentational/**/*.{ts,tsx}"],
    rules: restrictImports(noDeepFeatureImports, noRelativeFeatureImports, noMocksInClient, {
      group: ["react-redux", "@/core/*", "**/store/*", "**/services/*", "**/hooks/*"],
      message: "Презентер получает всё через props и не знает о store, хуках и API.",
    }),
  },
  {
    files: ["src/shared/**/*.{ts,tsx}"],
    rules: restrictImports({
      group: ["@/features/*", "@/core/*", "@/mocks/*", "@/app/*"],
      message: "shared — нижний слой и не зависит от остальных.",
    }),
  },
  globalIgnores([".next/**", "coverage/**", "playwright-report/**", "test-results/**", "out/**", "build/**", "next-env.d.ts"]),
]);

export default eslintConfig;
