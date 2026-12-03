import { test as brotest } from '@drizzle-team/brocli';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, relative, resolve } from 'node:path';
import { afterEach, assert, expect, test } from 'vitest';
import { generate } from '../src/cli/schema';

// good:
// #1 drizzle-kit generate --dialect=postgresql --schema=schema.ts
// #2 drizzle-kit generate --dialect=postgresql --schema=schema.ts --out=out
// #3 drizzle-kit generate
// #4 drizzle-kit generate --custom
// #5 drizzle-kit generate --name=custom
// #6 drizzle-kit generate --prefix=timestamp
// #7 drizzle-kit generate --prefix=timestamp --name=custom --custom
// #8 drizzle-kit generate --config=drizzle1.config.ts
// #9 drizzle-kit generate --dialect=postgresql --schema=schema.ts --out=out --prefix=timestamp --name=custom --custom

// errors:
// #1 drizzle-kit generate --schema=src/schema.ts
// #2 drizzle-kit generate --dialect=postgresql
// #3 drizzle-kit generate --dialect=postgresql2
// #4 drizzle-kit generate --driver=expo
// #5 drizzle-kit generate --dialect=postgresql --out=out
// #6 drizzle-kit generate --config=drizzle.config.ts --out=out
// #7 drizzle-kit generate --config=drizzle.config.ts --schema=schema.ts
// #8 drizzle-kit generate --config=drizzle.config.ts --dialect=postgresql

test('generate #1', async (t) => {
	const res = await brotest(
		generate,
		'--dialect=postgresql --schema=schema.ts',
	);
	if (res.type !== 'handler') assert.fail(res.type, 'handler');
	expect(res.options).toStrictEqual({
		dialect: 'postgresql',
		name: undefined,
		custom: false,
		prefix: 'index',
		breakpoints: true,
		schema: 'schema.ts',
		out: 'drizzle',
		bundle: false,
		casing: undefined,
		driver: undefined,
	});
});

test('generate #2', async (t) => {
	const res = await brotest(
		generate,
		'--dialect=postgresql --schema=schema.ts --out=out',
	);

	if (res.type !== 'handler') assert.fail(res.type, 'handler');
	expect(res.options).toStrictEqual({
		dialect: 'postgresql',
		name: undefined,
		custom: false,
		prefix: 'index',
		breakpoints: true,
		schema: 'schema.ts',
		out: 'out',
		bundle: false,
		casing: undefined,
		driver: undefined,
	});
});

test('generate #3', async (t) => {
	const res = await brotest(generate, '');

	if (res.type !== 'handler') assert.fail(res.type, 'handler');
	expect(res.options).toStrictEqual({
		dialect: 'postgresql',
		name: undefined,
		custom: false,
		prefix: 'index',
		breakpoints: true,
		schema: './schema.ts',
		out: 'drizzle',
		bundle: false,
		casing: undefined,
		driver: undefined,
	});
});

// config | pass through custom
test('generate #4', async (t) => {
	const res = await brotest(generate, '--custom');

	if (res.type !== 'handler') assert.fail(res.type, 'handler');
	expect(res.options).toStrictEqual({
		dialect: 'postgresql',
		name: undefined,
		custom: true,
		prefix: 'index',
		breakpoints: true,
		schema: './schema.ts',
		out: 'drizzle',
		bundle: false,
		casing: undefined,
		driver: undefined,
	});
});

// config | pass through name
test('generate #5', async (t) => {
	const res = await brotest(generate, '--name=custom');
	if (res.type !== 'handler') assert.fail(res.type, 'handler');
	expect(res.options).toStrictEqual({
		dialect: 'postgresql',
		name: 'custom',
		custom: false,
		prefix: 'index',
		breakpoints: true,
		schema: './schema.ts',
		out: 'drizzle',
		bundle: false,
		casing: undefined,
		driver: undefined,
	});
});

// config | pass through prefix
test('generate #6', async (t) => {
	const res = await brotest(generate, '--prefix=timestamp');
	if (res.type !== 'handler') assert.fail(res.type, 'handler');
	expect(res.options).toStrictEqual({
		dialect: 'postgresql',
		name: undefined,
		custom: false,
		prefix: 'timestamp',
		breakpoints: true,
		schema: './schema.ts',
		out: 'drizzle',
		bundle: false,
		casing: undefined,
		driver: undefined,
	});
});

// config | pass through name, prefix and custom
test('generate #7', async (t) => {
	const res = await brotest(
		generate,
		'--prefix=timestamp --name=custom --custom',
	);
	if (res.type !== 'handler') assert.fail(res.type, 'handler');
	expect(res.options).toStrictEqual({
		dialect: 'postgresql',
		name: 'custom',
		custom: true,
		prefix: 'timestamp',
		breakpoints: true,
		schema: './schema.ts',
		out: 'drizzle',
		bundle: false,
		casing: undefined,
		driver: undefined,
	});
});

// custom config path
test('generate #8', async (t) => {
	const res = await brotest(generate, '--config=expo.config.ts');
	assert.equal(res.type, 'handler');
	if (res.type !== 'handler') assert.fail(res.type, 'handler');
	expect(res.options).toStrictEqual({
		dialect: 'sqlite',
		name: undefined,
		custom: false,
		prefix: 'index',
		breakpoints: true,
		schema: './schema.ts',
		out: 'drizzle',
		bundle: true, // expo driver
		casing: undefined,
		driver: 'expo',
	});
});

test('generate #9', async (t) => {
	const res = await brotest(generate, '--config=durable-sqlite.config.ts');
	assert.equal(res.type, 'handler');
	if (res.type !== 'handler') assert.fail(res.type, 'handler');
	expect(res.options).toStrictEqual({
		dialect: 'sqlite',
		name: undefined,
		custom: false,
		prefix: 'index',
		breakpoints: true,
		schema: './schema.ts',
		out: 'drizzle',
		bundle: true, // expo driver
		casing: undefined,
		driver: 'durable-sqlite',
	});
});

// cli | pass through name, prefix and custom
test('generate #9', async (t) => {
	const res = await brotest(
		generate,
		'--dialect=postgresql --schema=schema.ts --out=out --prefix=timestamp --name=custom --custom',
	);

	if (res.type !== 'handler') assert.fail(res.type, 'handler');
	expect(res.options).toStrictEqual({
		dialect: 'postgresql',
		name: 'custom',
		custom: true,
		prefix: 'timestamp',
		breakpoints: true,
		schema: 'schema.ts',
		out: 'out',
		bundle: false,
		casing: undefined,
		driver: undefined,
	});
});

// --- errors ---
test('err #1', async (t) => {
	const res = await brotest(generate, '--schema=src/schema.ts');
	assert.equal(res.type, 'error');
});

test('err #2', async (t) => {
	const res = await brotest(generate, '--dialect=postgresql');
	assert.equal(res.type, 'error');
});

test('err #3', async (t) => {
	const res = await brotest(generate, '--dialect=postgresql2');
	assert.equal(res.type, 'error');
});

test('err #4', async (t) => {
	const res = await brotest(generate, '--driver=expo');
	assert.equal(res.type, 'error');
});

test('err #5', async (t) => {
	const res = await brotest(generate, '--dialect=postgresql --out=out');
	assert.equal(res.type, 'error');
});

test('err #6', async (t) => {
	const res = await brotest(generate, '--config=drizzle.config.ts --out=out');
	assert.equal(res.type, 'error');
});

test('err #7', async (t) => {
	const res = await brotest(generate, '--config=drizzle.config.ts --schema=schema.ts');
	assert.equal(res.type, 'error');
});

test('err #8', async (t) => {
	const res = await brotest(generate, '--config=drizzle.config.ts --dialect=postgresql');
	assert.equal(res.type, 'error');
});

const tempDirs: string[] = [];
afterEach(() => {
	for (const dir of tempDirs.splice(0)) rmSync(dir, { recursive: true, force: true });
});

const runGenerate = (args: string[]) => {
	const result = spawnSync(process.execPath, ['--import', 'tsx', 'src/cli/index.ts', 'generate', ...args], {
		cwd: resolve(__dirname, '..'),
		env: { ...process.env, TEST_CONFIG_PATH_PREFIX: '' },
		encoding: 'utf8',
		timeout: 15000,
	});
	expect(result.error).toBeUndefined();
	return result;
};

const dialectSchemas = [
	{
		dialect: 'postgresql',
		schema: (col: string) =>
			`import { integer, pgTable, text } from ${JSON.stringify(require.resolve('drizzle-orm/pg-core'))};
export const users = pgTable('users', { id: integer('id').primaryKey(), ${col}: text('${col}') });
`,
	},
	{
		dialect: 'mysql',
		schema: (col: string) =>
			`import { int, mysqlTable, text } from ${JSON.stringify(require.resolve('drizzle-orm/mysql-core'))};
export const users = mysqlTable('users', { id: int('id').primaryKey(), ${col}: text('${col}') });
`,
	},
	{
		dialect: 'singlestore',
		schema: (col: string) =>
			`import { int, singlestoreTable, text } from ${JSON.stringify(require.resolve('drizzle-orm/singlestore-core'))};
export const users = singlestoreTable('users', { id: int('id').primaryKey(), ${col}: text('${col}') });
`,
	},
	{
		dialect: 'sqlite',
		schema: (col: string) =>
			`import { integer, sqliteTable, text } from ${JSON.stringify(require.resolve('drizzle-orm/sqlite-core'))};
export const users = sqliteTable('users', { id: integer('id').primaryKey(), ${col}: text('${col}') });
`,
	},
	{
		dialect: 'turso',
		schema: (col: string) =>
			`import { integer, sqliteTable, text } from ${JSON.stringify(require.resolve('drizzle-orm/sqlite-core'))};
export const users = sqliteTable('users', { id: integer('id').primaryKey(), ${col}: text('${col}') });
`,
	},
] as const;

test.each(dialectSchemas)(
	'exits non-zero when $dialect generate fails on non-TTY rename prompt',
	({ dialect, schema }) => {
		const dir = mkdtempSync(join(tmpdir(), `drizzle-generate-${dialect}-`));
		tempDirs.push(dir);
		const schemaPath = join(dir, 'schema.ts');
		const outDir = join(dir, 'drizzle');
		const relativeOut = relative(resolve(__dirname, '..'), outDir);

		writeFileSync(schemaPath, schema('name'));
		const init = runGenerate([`--dialect=${dialect}`, `--schema=${schemaPath}`, `--out=${relativeOut}`, '--name=init']);
		expect(init.status, init.stdout + init.stderr).toBe(0);

		const beforeSql = readdirSync(outDir).filter((file) => file.endsWith('.sql'));
		expect(beforeSql).toHaveLength(1);

		writeFileSync(schemaPath, schema('title'));
		const swap = runGenerate([`--dialect=${dialect}`, `--schema=${schemaPath}`, `--out=${relativeOut}`, '--name=swap']);
		expect(swap.status, swap.stdout + swap.stderr).toBe(1);
		expect(swap.stderr).toContain('Interactive prompts require a TTY terminal');

		const afterSql = readdirSync(outDir).filter((file) => file.endsWith('.sql'));
		expect(afterSql).toStrictEqual(beforeSql);
	},
);
