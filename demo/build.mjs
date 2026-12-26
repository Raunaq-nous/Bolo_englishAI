// Makes a copy of the app that runs with no server, for people to try from the portfolio.
//   node demo/build.mjs <output folder> [/address/it/will/live/at]
// The screens are the same files as src/. Only the server is left out: demo/server.ts answers in its place.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const [out, base = ''] = process.argv.slice(2);
const R = path.resolve(import.meta.dirname, '..');
const work = path.join(R, '.demo');
if (!out) throw new Error('node demo/build.mjs <output folder> [/address]');

fs.rmSync(work, { recursive: true, force: true });
fs.mkdirSync(work);
for (const f of ['src', 'demo', 'public', 'package.json', 'tsconfig.json', 'next-env.d.ts']) fs.cpSync(path.join(R, f), path.join(work, f), { recursive: true });
for (const f of ['src/app/api', 'src/app/admin', 'public/screens', 'public/sw.js', 'public/manifest.json']) fs.rmSync(path.join(work, f), { recursive: true, force: true });
fs.renameSync(path.join(work, 'demo/server.ts'), path.join(work, 'src/lib/server.ts'));
fs.renameSync(path.join(work, 'demo/sample.ts'), path.join(work, 'src/lib/sample.ts'));
fs.writeFileSync(path.join(work, 'next.config.mjs'), `export default { output: 'export', trailingSlash: true, images: { unoptimized: true }, basePath: ${JSON.stringify(base)} };`);

const edit = (f, change) => {
  const p = path.join(work, f);
  const before = fs.readFileSync(p, 'utf8');
  const after = change(before);
  if (before === after) throw new Error(`nothing changed in ${f}`);
  fs.writeFileSync(p, after);
};
edit('src/components/ui/AccessibilityProvider.tsx', (s) => s.replace("'use client';", "'use client';\n\nimport '@/lib/server';").replace("lang: 'hi', theme", "lang: 'en', theme"));
edit('src/lib/pictures.ts', (s) => s.replaceAll("'/pictures/", `'${base}/pictures/`));
for (const f of ['src/app/page.tsx', 'src/app/roleplay/page.tsx']) edit(f, (s) => s.replaceAll('src="/pictures/', `src="${base}/pictures/`));
edit('src/app/layout.tsx', (s) => s.replace("  manifest: '/manifest.json',\n", '').replaceAll("'/icon-192.png'", `'${base}/icon-192.png'`).replace("'/apple-touch-icon.png'", `'${base}/apple-touch-icon.png'`).replace(/\s*<script dangerouslySetInnerHTML=\{\{ __html: worker \}\} \/>/, ''));
edit('src/components/Shell.tsx', (s) => s.replace("'Bolo English. एक लाइन, दो भाषाएँ।', 'Bolo English. One line, two languages.'", "'यह आज़माने के लिए है। टैब बंद करने पर सब मिट जाता है।', 'This is a copy to try. It forgets everything when you close the tab.'"));
const talk = path.join(work, 'src/app/scenarios/[id]');
fs.renameSync(path.join(talk, 'page.tsx'), path.join(talk, 'Talk.tsx'));
fs.writeFileSync(path.join(talk, 'page.tsx'), `import Talk from './Talk';\nimport { scenarios } from '@/lib/sample';\nexport const generateStaticParams = () => scenarios.map((s) => ({ id: s.slug }));\nexport default function Page() {\n  return <Talk />;\n}\n`);

execFileSync('npx', ['next', 'build'], { cwd: work, stdio: 'inherit' });
fs.rmSync(out, { recursive: true, force: true });
fs.cpSync(path.join(work, 'out'), out, { recursive: true });
console.log('Ready:', out);
