import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import test from 'node:test';

const storefrontRoot = resolve(__dirname, '..', '..');

// فایل‌های TSX را برای جلوگیری از دورزدن ناخواسته Wrapper مشترک در مودال‌های آینده جمع‌آوری می‌کند.
function collectTsxFiles(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const entryPath = join(directory, entry.name);
    if (entry.isDirectory()) return collectTsxFiles(entryPath);
    return entry.isFile() && entry.name.endsWith('.tsx') ? [entryPath] : [];
  });
}

void test('همه مودال‌های Storefront از Wrapper مشترک Bottom Sheet استفاده می‌کنند', () => {
  const wrapperPath = join(
    storefrontRoot,
    'components',
    'shared',
    'storefront-modal-wrapper.tsx',
  );
  const wrapperSource = readFileSync(wrapperPath, 'utf8');
  const directWrapperConsumers = collectTsxFiles(storefrontRoot)
    .filter((filePath) => filePath !== wrapperPath)
    .filter((filePath) =>
      readFileSync(filePath, 'utf8').includes("import { ModalWrapper } from 'reoverlay';"),
    )
    .map((filePath) => relative(storefrontRoot, filePath));

  assert.match(wrapperSource, /animation="slideUp"/u);
  assert.match(wrapperSource, /items-end!/u);
  assert.match(wrapperSource, /sm:items-center!/u);
  assert.match(wrapperSource, /rounded-t-2xl!/u);
  assert.match(wrapperSource, /useEffect\(\(\) => lockBackgroundScroll\(\), \[\]\)/u);
  assert.match(wrapperSource, /preventOutsideClose && event\.type === 'click'/u);
  assert.deepEqual(directWrapperConsumers, []);
});
