module.exports = {
  testEnvironment: "jsdom",
  testTimeout: 20000,
  setupFilesAfterEnv: ["<rootDir>/src/setupTests.js"],
  testPathIgnorePatterns: ["/node_modules/", "/.next/"],
  moduleNameMapper: {
    "\\.(css|less|scss)$": "identity-obj-proxy",
    "\\.(png|jpe?g|gif|webp|svg|mp4)$": "<rootDir>/src/test/fileMock.js",
    "^next/navigation$": "<rootDir>/src/test/next-navigation.js",
    "^next/link$": "<rootDir>/src/test/next-link.js",
  },
  transform: {
    "^.+\\.[jt]sx?$": [
      "babel-jest",
      {
        presets: [
          ["@babel/preset-env", { targets: { node: "current" } }],
          ["@babel/preset-react", { runtime: "automatic" }],
        ],
      },
    ],
  },
};
