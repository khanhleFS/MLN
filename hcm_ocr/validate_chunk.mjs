import fs from 'node:fs';
import path from 'node:path';

const OUT_DIR = 'd:\\project-coding-files\\github\\MLN\\hcm_ocr';
const CHUNKS_DIR = path.join(OUT_DIR, 'chunks');
const VALID_ANSWER_SOURCES = new Set([
  'official_label',
  'comments',
  'comments_conflict',
  'missing',
]);

const args = process.argv.slice(2);
if (args.length === 0) {
  console.error('Usage: node validate_chunk.mjs <chunk1.json> [chunk2.json ...] | --all');
  process.exit(1);
}

let files = [];
if (args.includes('--all')) {
  if (!fs.existsSync(CHUNKS_DIR)) {
    console.error(`Missing chunks directory: ${CHUNKS_DIR}`);
    process.exit(1);
  }
  files = fs
    .readdirSync(CHUNKS_DIR)
    .filter((f) => f.endsWith('.json'))
    .sort()
    .map((f) => path.join(CHUNKS_DIR, f));
  if (files.length !== 31) {
    console.error(`ERROR: Expected 31 chunk files in --all mode, found ${files.length}.`);
    process.exit(1);
  }
} else {
  files = args.map((p) => path.resolve(p));
}

let totalErrors = 0;
let totalWarnings = 0;
let totalRecords = 0;

function inferExpectedRange(filePath) {
  const base = path.basename(filePath);
  if (base === 'su26_3_text.json') {
    return { isText: true, expectedCount: 31, qStart: 1, qEnd: 60 };
  }
  const m = base.match(/^(.+)_(\d{2})_(\d{2})\.json$/);
  if (!m) return null;
  const qStart = Number(m[2]);
  const qEnd = Number(m[3]);
  return { isText: false, expectedCount: qEnd - qStart + 1, qStart, qEnd };
}

for (const filePath of files) {
  const errors = [];
  const warnings = [];
  const base = path.basename(filePath);

  if (!fs.existsSync(filePath)) {
    console.error(`FAIL ${base}: File does not exist (${filePath})`);
    totalErrors++;
    continue;
  }

  let data;
  try {
    data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch (err) {
    console.error(`FAIL ${base}: Invalid JSON - ${err.message}`);
    totalErrors++;
    continue;
  }

  if (!Array.isArray(data)) {
    console.error(`FAIL ${base}: Root value must be a JSON array.`);
    totalErrors++;
    continue;
  }

  const spec = inferExpectedRange(filePath);
  if (spec && data.length !== spec.expectedCount) {
    errors.push(`Expected ${spec.expectedCount} items, got ${data.length}`);
  }

  const seenQNums = new Set();
  for (let idx = 0; idx < data.length; idx++) {
    const item = data[idx];
    const tag = `[idx=${idx}, qNum=${item?.qNum}]`;

    if (!item || typeof item !== 'object') {
      errors.push(`${tag} Item is not an object`);
      continue;
    }

    for (const reqStr of ['examId', 'semester', 'examName', 'sourceFolder', 'sourceFile', 'question']) {
      if (typeof item[reqStr] !== 'string' || item[reqStr].trim() === '') {
        errors.push(`${tag} Missing or empty string field "${reqStr}"`);
      }
    }
    if (typeof item.year !== 'number' || !Number.isInteger(item.year)) {
      errors.push(`${tag} Invalid integer "year"`);
    }
    if (typeof item.qNum !== 'number' || !Number.isInteger(item.qNum)) {
      errors.push(`${tag} Invalid integer "qNum"`);
    } else {
      if (seenQNums.has(item.qNum)) {
        errors.push(`${tag} Duplicate qNum ${item.qNum}`);
      }
      seenQNums.add(item.qNum);
      if (spec && (item.qNum < spec.qStart || item.qNum > spec.qEnd)) {
        errors.push(`${tag} qNum ${item.qNum} outside expected range ${spec.qStart}..${spec.qEnd}`);
      }
    }

    if (typeof item.chooseCount !== 'number' || item.chooseCount < 1) {
      errors.push(`${tag} Invalid chooseCount`);
    }

    if (!Array.isArray(item.options) || item.options.length < 3) {
      errors.push(`${tag} options must be an array with at least 3 items`);
    } else {
      if (item.options.length < 4) {
        warnings.push(`${tag} Only ${item.options.length} options (${item.options.map((o) => o?.id).join(',')})`);
      }
      const optIds = new Set();
      for (const opt of item.options) {
        if (!opt || typeof opt.id !== 'string' || typeof opt.text !== 'string' || opt.text.trim() === '') {
          errors.push(`${tag} Invalid option entry: ${JSON.stringify(opt)}`);
        } else {
          if (optIds.has(opt.id)) {
            errors.push(`${tag} Duplicate option id "${opt.id}"`);
          }
          optIds.add(opt.id);
        }
      }

      if (!VALID_ANSWER_SOURCES.has(item.answerSource)) {
        errors.push(`${tag} Invalid answerSource "${item.answerSource}"`);
      }

      if (!Array.isArray(item.answers)) {
        errors.push(`${tag} answers must be an array`);
      } else {
        if (item.answerSource === 'missing' && item.answers.length > 0) {
          errors.push(`${tag} answerSource is "missing" but answers is non-empty`);
        }
        if (item.answerSource !== 'missing' && item.answers.length === 0) {
          errors.push(`${tag} answerSource is "${item.answerSource}" but answers is empty`);
        }
        for (const ans of item.answers) {
          if (typeof ans !== 'string' || !optIds.has(ans)) {
            errors.push(`${tag} Answer "${ans}" is not in option IDs [${[...optIds].join(', ')}]`);
          }
        }
      }
    }

    if (!Array.isArray(item.commentVotes)) {
      errors.push(`${tag} commentVotes must be an array`);
    }
    if (typeof item.notes !== 'string') {
      errors.push(`${tag} notes must be a string`);
    }
  }

  totalRecords += data.length;
  totalErrors += errors.length;
  totalWarnings += warnings.length;

  if (errors.length > 0) {
    console.error(`FAIL ${base} (${data.length} items):`);
    for (const e of errors) console.error(`  ERROR: ${e}`);
  } else {
    console.log(`PASS ${base} (${data.length} items${warnings.length ? `, ${warnings.length} warning(s)` : ''})`);
  }
  for (const w of warnings) console.warn(`  WARN: ${w}`);
}

console.log(
  `Summary: ${files.length} file(s), ${totalRecords} record(s), ${totalErrors} error(s), ${totalWarnings} warning(s).`
);
process.exit(totalErrors > 0 ? 1 : 0);

