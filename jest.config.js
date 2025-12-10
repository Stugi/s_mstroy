export default {
  testEnvironment: "jsdom",
  moduleFileExtensions: ["js", "ts", "json", "vue"],
  transform: {
    "^.+\\.ts$": ["babel-jest", { configFile: "./babel.config.js" }],
    "^.+\\.vue$": "@vue/vue3-jest",
  },
  testMatch: ["**/tests/unit/**/*.spec.ts"],
  collectCoverageFrom: [
    "src/**/*.{ts,vue}",
    "!src/main.ts",
    "!src/**/*.d.ts",
    "!src/vite-env.d.ts",
  ],
  moduleNameMapper: {
    "^@/(.*)$": "<rootDir>/src/$1",
    "\\.(css|less|scss|sass)$": "<rootDir>/tests/__mocks__/styleMock.js",
  },
  testEnvironmentOptions: {
    customExportConditions: ["node", "node-addons"],
  },
};
