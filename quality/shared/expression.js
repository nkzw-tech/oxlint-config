/** Strip parentheses while preserving type assertions and other expression wrappers. */
export function unwrapExpressionParentheses(expression) {
  let current = expression;
  while (current.type === 'ParenthesizedExpression') {
    current = current.expression;
  }
  return current;
}
