import { Config } from "jest";

const esmOnlyPackages = ["@faker-js/faker"];

export default {
  testEnvironment: "node",
  onlyChanged: true,
  collectCoverage: true,
  modulePathIgnorePatterns: ["dist"],
  detectOpenHandles: true,
  transform: {
    "^.+\\.(t|j)sx?$": ["@swc-node/jest", { dynamicImport: true }],
  },
  transformIgnorePatterns: [`node_modules/(?!(${esmOnlyPackages.join("|")})/.*)`],
} satisfies Config;
