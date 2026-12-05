// @ts-check
const angular = require("angular-eslint");

module.exports = [
  { files: ["**/*.html"] },
  ...angular.configs.templateRecommended,
  ...angular.configs.templateAccessibility,
];
