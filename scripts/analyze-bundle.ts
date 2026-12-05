import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

function dirSizeBytes(dirPath: string): number {
  if (!fs.existsSync(dirPath)) return 0;
  let total = 0;
  for (const entry of fs.readdirSync(dirPath, { withFileTypes: true })) {
    const full = path.join(dirPath, entry.name);
    if (entry.isDirectory()) total += dirSizeBytes(full);
    else total += fs.statSync(full).size;
  }
  return total;
}

function main() {
  const root = process.cwd();
  const outDir = path.join(root, 'dist');
  if (fs.existsSync(outDir)) {
    fs.rmSync(outDir, { recursive: true, force: true });
  }

  execFileSync(
    'pnpm',
    ['exec', 'expo', 'export', '--platform', 'ios', '--platform', 'web', '--output-dir', 'dist'],
    {
      stdio: 'inherit',
    },
  );

  const iosJsBytes = dirSizeBytes(path.join(outDir, '_expo', 'static', 'js', 'ios'));
  const webJsBytes = dirSizeBytes(path.join(outDir, '_expo', 'static', 'js', 'web'));
  const assetsBytes = dirSizeBytes(path.join(outDir, 'assets'));
  const fontsBytes = dirSizeBytes(path.join(root, 'assets', 'fonts'));
  const brandingBytes = dirSizeBytes(path.join(root, 'assets', 'branding'));

  console.warn(
    JSON.stringify(
      {
        iosJsBundleBytes: iosJsBytes,
        iosJsBundleMB: Number((iosJsBytes / (1024 * 1024)).toFixed(2)),
        webJsBundleBytes: webJsBytes,
        webJsBundleMB: Number((webJsBytes / (1024 * 1024)).toFixed(2)),
        exportedAssetsBytes: assetsBytes,
        localFontsBytes: fontsBytes,
        localBrandingBytes: brandingBytes,
      },
      null,
      2,
    ),
  );
}

main();
