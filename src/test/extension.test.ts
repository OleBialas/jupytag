import * as assert from 'assert';
import { normalizeId } from '../extension';

suite('normalizeId', () => {
	test('lowercase passthrough', () => {
		assert.strictEqual(normalizeId('solution'), 'solution');
	});

	test('converts to lowercase', () => {
		assert.strictEqual(normalizeId('MyTag'), 'mytag');
	});

	test('replaces spaces with hyphens', () => {
		assert.strictEqual(normalizeId('my tag'), 'my-tag');
	});

	test('replaces special characters with hyphens', () => {
		assert.strictEqual(normalizeId('TODO_Item!'), 'todo-item');
	});

	test('collapses multiple separators into one hyphen', () => {
		assert.strictEqual(normalizeId('foo  bar__baz'), 'foo-bar-baz');
	});

	test('strips leading and trailing hyphens', () => {
		assert.strictEqual(normalizeId('__foo__'), 'foo');
	});
});
