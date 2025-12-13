import { Config } from "jest";

export default {
  testEnvironment: "node",
  onlyChanged: true,
  transform: {
    "^.+\\.(t|j)sx?$": ["@swc-node/jest", { dynamicImport: true }],
  },
} satisfies Config;
