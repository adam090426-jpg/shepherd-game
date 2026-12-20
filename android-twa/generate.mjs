// يولّد مشروع Android (TWA) بيفتح نسخة GitHub Pages في شاشة كاملة.
// بيشتغل في GitHub Actions (build-android-apk.yml) — ما محتاج تنزّل حاجة في جهازك.
//
// المتغيرات (الـ workflow بيملاها من اسم الريبو تلقائياً):
//   TWA_OWNER     صاحب الريبو (اسم المستخدم في GitHub)
//   TWA_REPO      اسم الريبو
//   TWA_VERSION   رقم النسخة للعرض (مثلاً 1.0.3)
//   TWA_CODE      رقم النسخة الداخلي (لازم يزيد كل مرة عشان التحديث يتركّب فوق القديم)
//   TWA_SITE_URL  (اختياري) رابط الموقع لو دومين خاص — بدل https://OWNER.github.io/REPO/
//   TWA_ICON_BASE (اختياري) من وين نجيب الأيقونات (للاختبار المحلي)
//   TWA_OUT       (اختياري) مكان المشروع — الافتراضي build/project
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { TwaManifest, TwaGenerator, ConsoleLog } from '@bubblewrap/core';

const here = path.dirname(fileURLToPath(import.meta.url));
const env = process.env;
const owner = (env.TWA_OWNER || '').toLowerCase();
const repo = env.TWA_REPO || '';
if (!env.TWA_SITE_URL && (!owner || !repo)) throw new Error('set TWA_OWNER and TWA_REPO (or TWA_SITE_URL)');

// موقع المستخدم (owner.github.io) بيكون في الجذر؛ موقع ريبو عادي بيكون في /repo/
let site = env.TWA_SITE_URL || (repo.toLowerCase() === `${owner}.github.io`
  ? `https://${owner}.github.io/` : `https://${owner}.github.io/${repo}/`);
if (!site.endsWith('/')) site += '/';
const u = new URL(site);
const seg = s => { s = s.replace(/[^a-z0-9_]/g, '_'); return /^[a-z]/.test(s) ? s : 'x' + s; };
const packageId = env.TWA_PACKAGE_ID || `io.github.${seg(owner || u.hostname.split('.')[0])}.kordofan`;

let tpl = fs.readFileSync(path.join(here, 'twa-manifest.template.json'), 'utf8');
const fill = { __PACKAGE_ID__: packageId, __HOST__: u.host, __START_PATH__: u.pathname,
  __SITE_URL__: site, __ICON_BASE__: env.TWA_ICON_BASE || site };
for (const [k, v] of Object.entries(fill)) tpl = tpl.split(k).join(v);
const json = JSON.parse(tpl);
json.appVersion = env.TWA_VERSION || json.appVersion;
json.appVersionCode = parseInt(env.TWA_CODE || json.appVersionCode, 10);

const out = path.resolve(here, env.TWA_OUT || 'build/project');
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(path.join(out, 'twa-manifest.json'), JSON.stringify(json, null, 2));

const manifest = new TwaManifest(json);
const err = manifest.validate();
if (err) throw new Error('twa-manifest: ' + err);
await new TwaGenerator().createTwaProject(out, manifest, new ConsoleLog('twa'));
fs.chmodSync(path.join(out, 'gradlew'), 0o755);
console.log(`TWA project ready: ${out}\n  package ${packageId}\n  opens   ${site}\n  version ${json.appVersion} (${json.appVersionCode})`);
if (env.GITHUB_OUTPUT) fs.appendFileSync(env.GITHUB_OUTPUT, `package_id=${packageId}\nsite_url=${site}\nhost=${u.host}\n`);
