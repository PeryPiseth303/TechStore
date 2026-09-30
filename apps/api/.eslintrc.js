module.exports = {
  extends: [require.resolve("@techstore/config/eslint/nest.js")],
  root: true,
  env: {
    node: true,
    jest: true,
  },
};
