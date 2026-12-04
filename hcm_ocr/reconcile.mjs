import fs from 'node:fs';
import path from 'node:path';

const OUT_DIR = 'd:\\project-coding-files\\github\\MLN\\hcm_ocr';
const CHUNKS_DIR = path.join(OUT_DIR, 'chunks');
const EXAMS_DIR = path.join(OUT_DIR, 'exams');

const manifest = JSON.parse(fs.readFileSync(path.join(OUT_DIR, 'manifest.json'), 'utf8'));

// Chronological order: Year -> Semester (SP, SU, FA) -> Exam order
const SEMESTER_ORDER = { SP: 1, SU: 2, FA: 3 };
function examSortKey(examMeta) {
  const semPrefix = examMeta.semester.slice(0, 2);
  const semRank = SEMESTER_ORDER[semPrefix] ?? 9;
  return `${examMeta.year}_${semRank}_${examMeta.examId}`;
}

const examMetaList = [
  ...manifest.exams.map((e) => ({
    examId: e.examId,
    year: e.year,
    semester: e.semester,
    examName: e.examName,
    sourceFolder: e.sourceFolder,
    expectedCount: e.count,
    chunkPaths: e.chunks.map((c) => c.outputPath),
  })),
  {
    examId: manifest.textExam.examId,
    year: manifest.textExam.year,
    semester: manifest.textExam.semester,
    examName: manifest.textExam.examName,
    sourceFolder: manifest.textExam.sourceFolder,
    expectedCount: manifest.textExam.expectedCount,
    chunkPaths: [manifest.textExam.outputPath],
  },
].sort((a, b) => (examSortKey(a) < examSortKey(b) ? -1 : 1));

// 1. Load & merge per-exam and raw list
fs.mkdirSync(EXAMS_DIR, { recursive: true });
const rawRecords = [];
const examRecordsMap = new Map();

for (const meta of examMetaList) {
  const items = [];
  for (const cp of meta.chunkPaths) {
    const arr = JSON.parse(fs.readFileSync(cp, 'utf8'));
    items.push(...arr);
  }
  items.sort((a, b) => a.qNum - b.qNum);
  if (items.length !== meta.expectedCount) {
    throw new Error(`Exam ${meta.examId}: expected ${meta.expectedCount} items, got ${items.length}`);
  }
  fs.writeFileSync(path.join(EXAMS_DIR, `${meta.examId}.json`), JSON.stringify(items, null, 2), 'utf8');
  examRecordsMap.set(meta.examId, items);
  for (const item of items) {
    rawRecords.push({
      ...item,
      uid: `${item.examId}#Q${item.qNum}`,
    });
  }
}

if (rawRecords.length !== 631) {
  throw new Error(`Expected 631 total raw records, got ${rawRecords.length}`);
}

fs.writeFileSync(path.join(OUT_DIR, 'all_questions_raw.json'), JSON.stringify(rawRecords, null, 2), 'utf8');

// 2. Normalizers & similarity helpers
function normalizeVi(s) {
  return String(s || '')
    .normalize('NFC')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function normalizeAscii(s) {
  return String(s || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'd')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function toTokenSet(normStr) {
  if (!normStr) return new Set();
  return new Set(normStr.split(' ').filter(Boolean));
}

function jaccardSet(setA, setB) {
  if (setA.size === 0 && setB.size === 0) return 1;
  if (setA.size === 0 || setB.size === 0) return 0;
  let inter = 0;
  for (const t of setA) {
    if (setB.has(t)) inter++;
  }
  const union = setA.size + setB.size - inter;
  return union === 0 ? 0 : inter / union;
}

function optionSimilarity(optTextA, optTextB) {
  const viA = normalizeVi(optTextA);
  const viB = normalizeVi(optTextB);
  if (viA === viB) return 1.0;
  const ascA = normalizeAscii(optTextA);
  const ascB = normalizeAscii(optTextB);
  if (ascA === ascB) return 0.98;
  return jaccardSet(toTokenSet(ascA), toTokenSet(ascB));
}

function countMatchingOptions(optsA, optsB, threshold = 0.7) {
  const usedB = new Set();
  let matched = 0;
  for (const oa of optsA) {
    let bestJ = -1;
    let bestSim = 0;
    for (let j = 0; j < optsB.length; j++) {
      if (usedB.has(j)) continue;
      const sim = optionSimilarity(oa.text, optsB[j].text);
      if (sim > bestSim) {
        bestSim = sim;
        bestJ = j;
      }
    }
    if (bestJ >= 0 && bestSim >= threshold) {
      usedB.add(bestJ);
      matched++;
    }
  }
  return matched;
}

// Precompute normalized signatures
const sigs = rawRecords.map((r) => {
  const qVi = normalizeVi(r.question);
  const qAsc = normalizeAscii(r.question);
  return {
    qVi,
    qAsc,
    qTokens: toTokenSet(qAsc),
    optAsc: r.options.map((o) => normalizeAscii(o.text)),
  };
});

// 3. Union-Find clustering
const parent = Array.from({ length: rawRecords.length }, (_, i) => i);
function find(x) {
  while (parent[x] !== x) {
    parent[x] = parent[parent[x]];
    x = parent[x];
  }
  return x;
}
function unite(a, b) {
  const ra = find(a);
  const rb = find(b);
  if (ra !== rb) parent[rb] = ra;
}

const nearMissWarnings = [];

// Pass 1: Exact normalized Vietnamese question + >=2 matching options (0.65)
const byQVi = new Map();
for (let i = 0; i < rawRecords.length; i++) {
  const key = sigs[i].qVi;
  if (!byQVi.has(key)) byQVi.set(key, []);
  byQVi.get(key).push(i);
}
for (const [, indices] of byQVi.entries()) {
  for (let a = 0; a < indices.length; a++) {
    for (let b = a + 1; b < indices.length; b++) {
      const i = indices[a];
      const j = indices[b];
      const matchedOpts = countMatchingOptions(rawRecords[i].options, rawRecords[j].options, 0.65);
      if (matchedOpts >= 2) {
        unite(i, j);
      } else {
        nearMissWarnings.push({
          type: 'same_question_different_options',
          a: rawRecords[i].uid,
          b: rawRecords[j].uid,
          matchedOpts,
          question: rawRecords[i].question,
        });
      }
    }
  }
}

// Pass 2: Fuzzy match (accent-stripped token Jaccard >= 0.80 AND >=2 matching options >= 0.70)
for (let i = 0; i < rawRecords.length; i++) {
  for (let j = i + 1; j < rawRecords.length; j++) {
    if (find(i) === find(j)) continue;
    const qSim = jaccardSet(sigs[i].qTokens, sigs[j].qTokens);
    if (qSim >= 0.8) {
      const matchedOpts = countMatchingOptions(rawRecords[i].options, rawRecords[j].options, 0.7);
      if (matchedOpts >= 2) {
        unite(i, j);
      }
    }
  }
}

// Build cluster groups
const clusterGroupsMap = new Map();
for (let i = 0; i < rawRecords.length; i++) {
  const root = find(i);
  if (!clusterGroupsMap.has(root)) clusterGroupsMap.set(root, []);
  clusterGroupsMap.get(root).push(i);
}

// Deterministic cluster IDs sorted by first appearance
const clusterEntries = [...clusterGroupsMap.values()].map((indices, idx) => ({
  clusterId: `C${String(idx + 1).padStart(3, '0')}`,
  indices,
}));

function answerPriority(rec) {
  if (rec.answerSource === 'official_label') return 3000;
  if (rec.answerSource === 'comments') return 2000 + (rec.commentVotes?.length || 0);
  if (rec.answerSource === 'comments_conflict') return 1000 + (rec.commentVotes?.length || 0);
  return 0;
}

function getSelectedOptionTexts(rec) {
  return rec.answers
    .map((ansId) => rec.options.find((o) => o.id === ansId))
    .filter(Boolean)
    .map((o) => ({ id: o.id, text: o.text, normVi: normalizeVi(o.text), normAsc: normalizeAscii(o.text) }));
}

function canonicalAnswerSignature(rec) {
  const selected = getSelectedOptionTexts(rec);
  return selected
    .map((x) => x.normAsc)
    .sort()
    .join(' || ');
}

// 4. Cross-mapping & conflict detection per cluster
const crossExamConflicts = [];
const uniqueBank = [];
const mappedRecords = new Array(rawRecords.length);

for (const cluster of clusterEntries) {
  const recs = cluster.indices.map((i) => rawRecords[i]);
  const answeredRecs = recs
    .filter((r) => r.answerSource !== 'missing' && r.answers.length > 0)
    .sort((a, b) => answerPriority(b) - answerPriority(a));

  // Check cross-exam answer conflicts among answered siblings
  const distinctSignatures = new Map();
  for (const ar of answeredRecs) {
    const sig = canonicalAnswerSignature(ar);
    if (!distinctSignatures.has(sig)) {
      distinctSignatures.set(sig, {
        sig,
        texts: getSelectedOptionTexts(ar).map((x) => x.text),
        sources: [],
      });
    }
    distinctSignatures.get(sig).sources.push({
      uid: ar.uid,
      examId: ar.examId,
      qNum: ar.qNum,
      answers: ar.answers,
      answerSource: ar.answerSource,
      commentVotes: ar.commentVotes,
    });
  }

  const hasCrossExamConflict = distinctSignatures.size > 1;
  if (hasCrossExamConflict) {
    crossExamConflicts.push({
      clusterId: cluster.clusterId,
      question: recs[0].question,
      variants: [...distinctSignatures.values()],
    });
  }

  const primarySibling = answeredRecs[0] || null;

  for (const idx of cluster.indices) {
    const rec = rawRecords[idx];
    let mappedAnswers = [];
    let mappedFrom = null;
    let mappingConfidence = null;
    let mappingStatus = rec.answerSource === 'missing' ? 'no_answered_sibling' : 'original_answered';
    let mappingDetail = '';

    if (rec.answerSource === 'missing' && primarySibling) {
      const targetTexts = getSelectedOptionTexts(primarySibling);
      const matchedOptIds = [];
      let allMatched = targetTexts.length > 0;
      let anyFuzzy = false;
      const usedTargetIds = new Set();

      for (const st of targetTexts) {
        let bestOpt = null;
        let bestScore = 0;
        let matchKind = '';

        for (const topt of rec.options) {
          if (usedTargetIds.has(topt.id)) continue;
          const tVi = normalizeVi(topt.text);
          const tAsc = normalizeAscii(topt.text);
          if (tVi === st.normVi) {
            bestOpt = topt;
            bestScore = 1.0;
            matchKind = 'exact';
            break;
          }
          if (tAsc === st.normAsc) {
            bestOpt = topt;
            bestScore = 0.99;
            matchKind = 'fuzzy';
          } else {
            const sim = jaccardSet(toTokenSet(tAsc), toTokenSet(st.normAsc));
            if (sim > bestScore) {
              bestScore = sim;
              bestOpt = topt;
              matchKind = 'fuzzy';
            }
          }
        }

        if (bestOpt && bestScore >= 0.75) {
          usedTargetIds.add(bestOpt.id);
          matchedOptIds.push(bestOpt.id);
          if (matchKind !== 'exact') anyFuzzy = true;
        } else {
          allMatched = false;
          mappingDetail = `Could not match sibling answer "${st.text}" (bestScore=${bestScore.toFixed(2)})`;
          break;
        }
      }

      if (allMatched && matchedOptIds.length === targetTexts.length) {
        mappedAnswers = matchedOptIds.sort();
        mappedFrom = primarySibling.uid;
        mappingConfidence = anyFuzzy ? 'fuzzy' : 'exact';
        mappingStatus = 'mapped';
      } else {
        mappedAnswers = [];
        mappedFrom = primarySibling.uid;
        mappingConfidence = null;
        mappingStatus = 'option_mismatch';
      }
    }

    const effectiveAnswers =
      rec.answerSource !== 'missing' ? rec.answers : mappingStatus === 'mapped' ? mappedAnswers : [];

    mappedRecords[idx] = {
      ...rec,
      clusterId: cluster.clusterId,
      mappedAnswers,
      mappedFrom,
      mappingConfidence,
      mappingStatus,
      mappingDetail,
      effectiveAnswers,
      conflictFlag: hasCrossExamConflict || rec.answerSource === 'comments_conflict',
      crossExamConflict: hasCrossExamConflict,
    };
  }

  // Pick canonical representation for unique bank (prefer official_label, then full 4-option non-text, then first)
  const canonicalRec =
    answeredRecs.find((r) => r.answerSource === 'official_label') ||
    recs.find((r) => r.options.length === 4 && r.examId !== 'su26_3') ||
    recs[0];

  const canonicalAnsIds =
    canonicalRec.answerSource !== 'missing'
      ? canonicalRec.answers
      : mappedRecords[rawRecords.indexOf(canonicalRec)]?.effectiveAnswers || [];

  uniqueBank.push({
    clusterId: cluster.clusterId,
    question: canonicalRec.question,
    chooseCount: canonicalRec.chooseCount,
    options: canonicalRec.options,
    bestAnswers: canonicalAnsIds,
    answerStatus: hasCrossExamConflict
      ? 'conflict'
      : canonicalAnsIds.length > 0
      ? 'resolved'
      : 'missing',
    sources: recs.map((r) => r.uid),
    sourceCount: recs.length,
  });
}

// 5. Compute stats & audit findings
const perExamStats = examMetaList.map((meta) => {
  const recs = mappedRecords.filter((r) => r.examId === meta.examId);
  const officialLabel = recs.filter((r) => r.answerSource === 'official_label').length;
  const comments = recs.filter((r) => r.answerSource === 'comments').length;
  const commentsConflict = recs.filter((r) => r.answerSource === 'comments_conflict').length;
  const rawMissing = recs.filter((r) => r.answerSource === 'missing').length;
  const mappedExact = recs.filter((r) => r.mappingStatus === 'mapped' && r.mappingConfidence === 'exact').length;
  const mappedFuzzy = recs.filter((r) => r.mappingStatus === 'mapped' && r.mappingConfidence === 'fuzzy').length;
  const optionMismatch = recs.filter((r) => r.mappingStatus === 'option_mismatch').length;
  const stillMissing = recs.filter((r) => r.effectiveAnswers.length === 0).length;
  const crossConflicts = recs.filter((r) => r.crossExamConflict).length;
  return {
    year: meta.year,
    semester: meta.semester,
    examId: meta.examId,
    examName: meta.examName,
    sourceFolder: meta.sourceFolder,
    total: recs.length,
    officialLabel,
    comments,
    commentsConflict,
    rawMissing,
    autoMapped: mappedExact + mappedFuzzy,
    mappedExact,
    mappedFuzzy,
    optionMismatch,
    stillMissing,
    crossConflicts,
  };
});

const intraImageConflicts = mappedRecords
  .filter((r) => r.answerSource === 'comments_conflict')
  .map((r) => ({
    uid: r.uid,
    sourceFile: r.sourceFile,
    answers: r.answers,
    commentVotes: r.commentVotes,
    question: r.question,
    notes: r.notes,
  }));

const stillMissingList = mappedRecords
  .filter((r) => r.effectiveAnswers.length === 0)
  .map((r) => ({
    uid: r.uid,
    examId: r.examId,
    qNum: r.qNum,
    sourceFile: r.sourceFile,
    mappingStatus: r.mappingStatus,
    mappedFrom: r.mappedFrom,
    mappingDetail: r.mappingDetail,
    chooseCount: r.chooseCount,
    question: r.question,
    options: r.options,
  }));

const structuralAnomalies = {
  lessThanFourOptions: mappedRecords
    .filter((r) => r.options.length < 4)
    .map((r) => ({ uid: r.uid, optionCount: r.options.length, notes: r.notes, question: r.question })),
  multiAnswer: mappedRecords
    .filter((r) => r.chooseCount > 1)
    .map((r) => ({
      uid: r.uid,
      chooseCount: r.chooseCount,
      answers: r.answers,
      effectiveAnswers: r.effectiveAnswers,
      question: r.question,
    })),
  withNotesCount: mappedRecords.filter((r) => r.notes && r.notes.trim() !== '').length,
};

// Pairwise overlap matrix (unique clusters shared between examA and examB)
const examClusterSets = new Map();
for (const meta of examMetaList) {
  const set = new Set(mappedRecords.filter((r) => r.examId === meta.examId).map((r) => r.clusterId));
  examClusterSets.set(meta.examId, set);
}
const overlapMatrix = {};
for (const a of examMetaList) {
  overlapMatrix[a.examId] = {};
  const setA = examClusterSets.get(a.examId);
  for (const b of examMetaList) {
    const setB = examClusterSets.get(b.examId);
    let shared = 0;
    for (const c of setA) if (setB.has(c)) shared++;
    overlapMatrix[a.examId][b.examId] = shared;
  }
}

const reportJson = {
  generatedAt: new Date().toISOString(),
  totals: {
    rawRecords: mappedRecords.length,
    uniqueClusters: uniqueBank.length,
    resolvedClusters: uniqueBank.filter((u) => u.answerStatus === 'resolved').length,
    conflictClusters: uniqueBank.filter((u) => u.answerStatus === 'conflict').length,
    missingClusters: uniqueBank.filter((u) => u.answerStatus === 'missing').length,
    rawMissingRecords: mappedRecords.filter((r) => r.answerSource === 'missing').length,
    autoMappedRecords: mappedRecords.filter((r) => r.mappingStatus === 'mapped').length,
    stillMissingRecords: stillMissingList.length,
    intraImageConflicts: intraImageConflicts.length,
    crossExamConflicts: crossExamConflicts.length,
  },
  perExamStats,
  overlapMatrix,
  crossExamConflicts,
  intraImageConflicts,
  stillMissingList,
  structuralAnomalies,
  nearMissWarnings,
};

// Write JSON outputs
fs.writeFileSync(path.join(OUT_DIR, 'all_questions_mapped.json'), JSON.stringify(mappedRecords, null, 2), 'utf8');
fs.writeFileSync(path.join(OUT_DIR, 'hcm202_unique_bank.json'), JSON.stringify(uniqueBank, null, 2), 'utf8');
fs.writeFileSync(path.join(OUT_DIR, 'reconcile_report.json'), JSON.stringify(reportJson, null, 2), 'utf8');

// Generate Markdown audit report
const md = [];
md.push('# Báo cáo OCR, Cross-Map & Kiểm tra Toàn vẹn Dữ liệu HCM202');
md.push('');
md.push(`- **Tổng số bản ghi OCR**: ${reportJson.totals.rawRecords} câu (10 đề × 60 ảnh + 31 câu từ \`su26/3/text.txt\`)`);
md.push(`- **Số cụm câu hỏi duy nhất (Unique clusters)**: ${reportJson.totals.uniqueClusters} câu (Resolved: ${reportJson.totals.resolvedClusters}, Conflict: ${reportJson.totals.conflictClusters}, Missing: ${reportJson.totals.missingClusters})`);
md.push(`- **Thiếu đáp án ban đầu**: ${reportJson.totals.rawMissingRecords} câu`);
md.push(`- **Đã tự động map đáp án từ đề khác (theo nội dung phương án)**: ${reportJson.totals.autoMappedRecords} câu`);
md.push(`- **Còn thiếu đáp án sau cross-map**: ${reportJson.totals.stillMissingRecords} câu`);
md.push(`- **Xung đột đáp án giữa các đề (Cross-exam)**: ${reportJson.totals.crossExamConflicts} cụm`);
md.push(`- **Xung đột trong comments (Intra-image)**: ${reportJson.totals.intraImageConflicts} bản ghi`);
md.push('');
md.push('## 1. Thống kê theo từng đề (sắp theo Năm & Kỳ)');
md.push('');
md.push('| Năm | Kỳ | examId | Tên đề | Tổng | Đáp án gốc (Label/Comments) | Comment lệch | Thiếu gốc | Auto-mapped (Exact/Fuzzy) | Option mismatch | Còn thiếu | Xung đột chéo |');
md.push('| :---: | :---: | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |');
for (const s of perExamStats) {
  const origAns = s.officialLabel + s.comments + s.commentsConflict;
  md.push(
    `| ${s.year} | ${s.semester} | \`${s.examId}\` | ${s.examName} | ${s.total} | ${origAns} (${s.officialLabel}L/${s.comments}C) | ${s.commentsConflict} | ${s.rawMissing} | ${s.autoMapped} (${s.mappedExact}/${s.mappedFuzzy}) | ${s.optionMismatch} | ${s.stillMissing} | ${s.crossConflicts} |`
  );
}
md.push('');

md.push('## 2. Ma trận trùng lặp giữa các đề (số cụm câu hỏi chung)');
md.push('');
const ids = examMetaList.map((e) => e.examId);
md.push('| examId | ' + ids.map((id) => `\`${id}\``).join(' | ') + ' |');
md.push('| :--- | ' + ids.map(() => ':---:').join(' | ') + ' |');
for (const idA of ids) {
  md.push(`| \`${idA}\` | ` + ids.map((idB) => overlapMatrix[idA][idB]).join(' | ') + ' |');
}
md.push('');

md.push(`## 3. Câu hỏi CÒN THIẾU đáp án sau cross-map (${stillMissingList.length} câu)`);
md.push('');
if (stillMissingList.length === 0) {
  md.push('_Không có câu nào còn thiếu đáp án._');
} else {
  for (const m of stillMissingList) {
    md.push(`- **${m.uid}** (\`${m.sourceFile}\`, \`${m.mappingStatus}\`${m.mappedFrom ? `, sibling: ${m.mappedFrom}` : ''}): ${m.question}`);
    if (m.mappingDetail) md.push(`  - Chi tiết: ${m.mappingDetail}`);
    for (const o of m.options) md.push(`  - ${o.id}. ${o.text}`);
  }
}
md.push('');

md.push(`## 4. Xung đột đáp án giữa các đề (${crossExamConflicts.length} cụm)`);
md.push('');
if (crossExamConflicts.length === 0) {
  md.push('_Không có xung đột đáp án giữa các đề._');
} else {
  for (const c of crossExamConflicts) {
    md.push(`- **${c.clusterId}**: ${c.question}`);
    for (const v of c.variants) {
      const srcStr = v.sources
        .map((s) => `${s.uid} [${s.answers.join(',')}, ${s.answerSource}${s.commentVotes.length ? ':' + s.commentVotes.join('/') : ''}]`)
        .join('; ');
      md.push(`  - Phương án: **"${v.texts.join(' | ')}"** ← ${srcStr}`);
    }
  }
}
md.push('');

md.push(`## 5. Xung đột trong Comments của từng ảnh (${intraImageConflicts.length} câu)`);
md.push('');
for (const ic of intraImageConflicts) {
  md.push(`- **${ic.uid}** (\`${ic.sourceFile}\`) — Chọn: \`${ic.answers.join(',')}\` | Votes: \`[${ic.commentVotes.join(', ')}]\` | Notes: ${ic.notes}`);
}
md.push('');

md.push('## 6. Bất thường cấu trúc');
md.push('');
md.push(`- **Câu chỉ có < 4 phương án**: ${structuralAnomalies.lessThanFourOptions.length} câu`);
for (const x of structuralAnomalies.lessThanFourOptions) {
  md.push(`  - ${x.uid} (${x.optionCount} options): ${x.notes}`);
}
md.push(`- **Câu chọn nhiều đáp án (chooseCount > 1)**: ${structuralAnomalies.multiAnswer.length} câu`);
for (const x of structuralAnomalies.multiAnswer) {
  md.push(`  - ${x.uid} (Choose ${x.chooseCount}): orig=[${x.answers.join(',')}], eff=[${x.effectiveAnswers.join(',')}] — ${x.question}`);
}
if (nearMissWarnings.length > 0) {
  md.push(`- **Cảnh báo câu hỏi giống nhau nhưng < 2 phương án khớp**: ${nearMissWarnings.length}`);
  for (const w of nearMissWarnings) {
    md.push(`  - ${w.a} vs ${w.b} (matchedOpts=${w.matchedOpts}): ${w.question}`);
  }
}

fs.writeFileSync(path.join(OUT_DIR, 'reconcile_report.md'), md.join('\n'), 'utf8');
console.log('Reconciliation complete!');
console.log(JSON.stringify(reportJson.totals, null, 2));

