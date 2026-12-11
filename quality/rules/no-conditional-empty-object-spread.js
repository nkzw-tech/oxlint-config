function unwrapParentheses(node) {
  let current = node;
  while (current.type === 'ParenthesizedExpression') {
    current = current.expression;
  }
  return current;
}

function isEmptyObjectExpression(node) {
  return node.type === 'ObjectExpression' && node.properties.length === 0;
}

function isConditionalEmptyObjectSpread(node) {
  const conditional = unwrapParentheses(node);
  return (
    conditional.type === 'ConditionalExpression' &&
    (isEmptyObjectExpression(conditional.consequent) ||
      isEmptyObjectExpression(conditional.alternate))
  );
}

/** Ban conditional empty-object spreads without changing their omission semantics. */
export const noConditionalEmptyObjectSpreadRule = {
  createOnce(context) {
    return {
      SpreadElement(node) {
        if (node.parent.type !== 'ObjectExpression') {
          return;
        }

        if (isConditionalEmptyObjectSpread(node.argument)) {
          context.report({ messageId: 'avoid', node });
        }
      },
    };
  },
  meta: {
    docs: {
      description:
        'Disallow object spreads that conditionally spread an empty object to omit fields.',
    },
    messages: {
      avoid:
        'Replace the empty object with `null` in this conditional spread. Spreading `null` adds no properties.',
    },
    type: 'suggestion',
  },
};
