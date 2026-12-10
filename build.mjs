#!/usr/bin/env node
/*
  ظلال المدينة — سكربت البناء
  يجمع ملفات src/*.js و styles.css داخل template.html لينتج index.html مستقلاً
  التشغيل: node build.mjs
*/

import { readFile, writeFile, stat } from 'node:fs/promises';
import { readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(fileURLToPath(import.meta.url));
const srcDir = path.join(root, 'src');
const templatePath = path.join(root, 'template.html');
const cssPath = path.join(root, 'styles.css');
const outputPath = path.join(root, 'index.html');

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
}

async function main() {
  // اللعبة مخصصة للمرحلة المتوسطة فقط (الصفوف 7–9)، لذا لا نضمّن بنوك
  // أسئلة الابتدائي والثانوي في الملف النهائي.
  const excluded = new Set(['01a-questions-primary.js', '01c-questions-high.js']);
  const files = readdirSync(srcDir)
    .filter((name) => name.endsWith('.js') && !excluded.has(name))
    .sort((a, b) => a.localeCompare(b, 'en', { numeric: true }));

  if (files.length === 0) throw new Error('لم يتم العثور على أي ملفات JavaScript داخل src/');

  const template = await readFile(templatePath, 'utf8');
  const css = await readFile(cssPath, 'utf8');
  const parts = [];

  for (const file of files) {
    const full = path.join(srcDir, file);
    const code = await readFile(full, 'utf8');
    parts.push(`/* ==================== ${file} ==================== */\n${code}\n`);
  }

  let js = parts.join('\n');
  // منع إغلاق وسم السكربت إذا وردت الكلمة داخل نص أو تعليق
  js = js.replace(/<\/script/gi, '<\\/script');
  const safeCss = css.replace(/<\/style/gi, '<\\/style');

  if (!template.includes('/*__GAME_CSS__*/')) {
    throw new Error('template.html لا يحتوي على العنصر النائب /*__GAME_CSS__*/');
  }
  if (!template.includes('/*__GAME_CODE__*/')) {
    throw new Error('template.html لا يحتوي على العنصر النائب /*__GAME_CODE__*/');
  }

  const banner = `/* Built ${new Date().toISOString()} — ${files.length} source modules */`;
  const output = template
    .replace('/*__GAME_CSS__*/', () => `${safeCss}\n${banner}`)
    .replace('/*__GAME_CODE__*/', () => `${js}\n/* ${GAME_SENTINEL()} */`);

  await writeFile(outputPath, output, 'utf8');
  const info = await stat(outputPath);
  console.log('');
  console.log('  ظلال المدينة — تم البناء بنجاح');
  console.log('  ---------------------------------');
  console.log(`  الملفات: ${files.join(', ')}`);
  console.log(`  الناتج:  ${outputPath}`);
  console.log(`  الحجم:   ${formatBytes(info.size)}`);
  console.log('  التشغيل: افتح index.html في Chrome أو Edge');
  console.log('');
}

function GAME_SENTINEL() {
  return 'SHADOWS OF THE CITY — NIGHT PROTOCOL';
}

main().catch((err) => {
  console.error('');
  console.error('  فشل البناء:', err.message);
  console.error('');
  process.exitCode = 1;
});
