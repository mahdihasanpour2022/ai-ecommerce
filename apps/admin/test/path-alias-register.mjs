import Module from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const testDirectory = path.dirname(fileURLToPath(import.meta.url));
const compiledRoot = path.resolve(testDirectory, '../dist-test');
const resolveFilename = Module._resolveFilename;

// aliasهای TypeScript را برای خروجی CommonJS تست‌ها بدون dependency حل می‌کند.
Module._resolveFilename = function resolveAdminAlias(request, parent, isMain, options) {
  const resolvedRequest = request.startsWith('@/')
    ? path.join(compiledRoot, request.slice(2))
    : request;
  return resolveFilename.call(this, resolvedRequest, parent, isMain, options);
};
