import { RuleTester } from 'oxlint/plugins-dev';
import { describe, it } from 'vitest';
import quality from '../quality/index.js';

RuleTester.describe = describe;
RuleTester.it = it;

const tester = new RuleTester({ languageOptions: { parserOptions: { lang: 'ts' } } });

tester.run('no-unsafe-dictionary-type', quality.rules['no-unsafe-dictionary-type'], {
  invalid: [
    {
      code: `export interface Entry { readonly unused?: never }
export const Model = class Entry {
  readonly id = 1;
  children?: Record<string, Entry>;
};
export type Values = Record<string, Entry>;`,
      errors: [{ data: { value: 'empty-object' }, line: 6, messageId: 'unsafeDictionary' }],
      name: 'resolves the class name inside a class expression and the interface outside it',
    },
    {
      code: `export interface Dict<T> {
  [key: string]: T;
}

export function consume(value: Dict<unknown>): void {
  void value;
}`,
      errors: [{ data: { value: 'unknown' }, line: 5, messageId: 'unsafeDictionary' }],
      name: 'reports the unknown value at the use of a generic dictionary interface',
    },
    {
      code: `interface Dict<T, V = T> { [key: string]: V }
type Forward<V> = Dict<V>;
declare const safe: Forward<string>;
declare const unsafe: Forward<unknown>;`,
      errors: [{ data: { value: 'unknown' }, line: 4, messageId: 'unsafeDictionary' }],
      name: 'resolves forwarded interface arguments and defaults in their respective scopes',
    },
    {
      code: `interface Dict<T> { [key: string]: unknown; item: T }
declare const value: Dict<string>;`,
      errors: [{ data: { value: 'unknown' }, line: 1, messageId: 'unsafeDictionary' }],
      name: 'reports an explicitly unsafe index signature once at its declaration',
    },
  ],
  valid: [],
});

tester.run('no-known-value-widening', quality.rules['no-known-value-widening'], {
  invalid: [
    {
      code: `type K = string;
type Key = K;
type Dict<K extends PropertyKey> = Record<Key, string>;
const value: Dict<"id"> = { id: "x" };`,
      errors: [{ line: 4, messageId: 'widening' }],
      name: 'reports a broad key alias when the shadowing parameter is a literal',
    },
  ],
  valid: [
    {
      code: `type K = "id";
type Key = K;
type Dict<K extends PropertyKey> = Record<Key, string>;

const value: Dict<string> = { id: "x" };`,
      name: 'resolves the key alias in its declaration scope when Dict shadows K',
    },
  ],
});
