module.exports = {
  presets: [
    ["@babel/preset-env", { targets: { node: "current" } }],
    ["@babel/preset-react", { runtime: "automatic" }]
  ],
  plugins: [
    function viteTestEnvironment({ types: t }) {
      return {
        visitor: {
          MemberExpression(path) {
            const node = path.node;
            if (
              t.isMetaProperty(node.object) &&
              t.isIdentifier(node.object.meta, { name: "import" }) &&
              t.isIdentifier(node.object.property, { name: "meta" }) &&
              t.isIdentifier(node.property, { name: "env" })
            ) {
              // El entorno se define por suite para probar también el despliegue Pages.
              path.replaceWith(t.memberExpression(t.identifier('globalThis'), t.identifier('__SOARLODGE_TEST_ENV__')));
            }
          }
        }
      };
    }
  ]
};
