import fs from 'node:fs';
import path from 'node:path';

const ROOT = 'd:\\project-coding-files\\github\\MLN';
const HCM_DIR = path.join(ROOT, 'hcm');
const OUT_DIR = path.join(ROOT, 'hcm_ocr');
const CHUNKS_DIR = path.join(OUT_DIR, 'chunks');

const DUPLICATE_EXCLUDES = new Set([
  path.normalize(path.join(HCM_DIR, 'fa25', '1', 'Screenshot 2026-12-04 140817.png')),
  path.normalize(path.join(HCM_DIR, 'su26', '1', 'Screenshot 2026-12-04 134139.png')),
]);

const PNG_EXAMS = [
  {
    wave: 1,
    examId: 'sp25_1',
    year: 2025,
    semester: 'SP25',
    examName: 'HCM202 - SP25 - FE',
    sourceFolder: 'hcm/sp25/1',
    layout: 'forum_comments',
  },
  {
    wave: 1,
    examId: 'su25_1',
    year: 2025,
    semester: 'SU25',
    examName: 'HCM202 - SU25 - B5 - FE',
    sourceFolder: 'hcm/su25/1',
    layout: 'forum_comments',
  },
  {
    wave: 2,
    examId: 'su25_2',
    year: 2025,
    semester: 'SU25',
    examName: 'HCM202 - SU25 - FE',
    sourceFolder: 'hcm/su25/2',
    layout: 'forum_comments',
  },
  {
    wave: 2,
    examId: 'fa25_1',
    year: 2025,
    semester: 'FA25',
    examName: 'HCM202 - FA25 - FE',
    sourceFolder: 'hcm/fa25/1',
    layout: 'forum_comments',
  },
  {
    wave: 3,
    examId: 'sp26_1',
    year: 2026,
    semester: 'SP26',
    examName: 'HCM202 SP26 B5 FE',
    sourceFolder: 'hcm/sp26/1',
    layout: 'forum_comments',
  },
  {
    wave: 3,
    examId: 'su26_1',
    year: 2026,
    semester: 'SU26',
    examName: 'HCM202 - SU26 - FE - RE',
    sourceFolder: 'hcm/su26/1',
    layout: 'forum_comments',
  },
  {
    wave: 4,
    examId: 'su26_2',
    year: 2026,
    semester: 'SU26',
    examName: 'HCM202 - SU26 - C1FE',
    sourceFolder: 'hcm/su26/2',
    layout: 'forum_comments',
  },
  {
    wave: 4,
    examId: 'su26_b5',
    year: 2026,
    semester: 'SU26',
    examName: 'HCM202 - SU26 - B5 - FE',
    sourceFolder: 'hcm/fa26/3',
    layout: 'forum_comments',
  },
  {
    wave: 5,
    examId: 'fa26_1',
    year: 2026,
    semester: 'FA26',
    examName: 'HCM202_FA26_RE_412047',
    sourceFolder: 'hcm/fa26/1',
    layout: 'forum_comments_partial',
  },
  {
    wave: 5,
    examId: 'fa26_2',
    year: 2026,
    semester: 'FA26',
    examName: 'HCM202_FA26_C2_FE_146761',
    sourceFolder: 'hcm/fa26/2',
    layout: 'official_label',
  },
];

fs.mkdirSync(CHUNKS_DIR, { recursive: true });
fs.mkdirSync(path.join(OUT_DIR, 'exams'), { recursive: true });

const manifestExams = [];
let totalImages = 0;
let totalChunks = 0;

for (const exam of PNG_EXAMS) {
  const folderAbs = path.join(ROOT, exam.sourceFolder);
  if (!fs.existsSync(folderAbs)) {
    console.error(`ERROR: Missing folder ${folderAbs}`);
    process.exit(1);
  }

  const allFiles = fs
    .readdirSync(folderAbs, { withFileTypes: true })
    .filter((d) => d.isFile() && d.name.toLowerCase().endsWith('.png'))
    .map((d) => d.name)
    .sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));

  const keptFiles = allFiles.filter((name) => {
    const full = path.normalize(path.join(folderAbs, name));
    return !DUPLICATE_EXCLUDES.has(full);
  });

  if (keptFiles.length !== 60) {
    console.error(
      `ERROR: Exam ${exam.examId} (${exam.sourceFolder}) has ${keptFiles.length} PNGs after exclusions (expected 60).`
    );
    process.exit(1);
  }

  const chunkDefs = [
    { chunkId: `${exam.examId}_01_20`, startIdx: 0, endIdx: 20, label: '01_20' },
    { chunkId: `${exam.examId}_21_40`, startIdx: 20, endIdx: 40, label: '21_40' },
    { chunkId: `${exam.examId}_41_60`, startIdx: 40, endIdx: 60, label: '41_60' },
  ];

  const chunks = chunkDefs.map((cd) => {
    const items = keptFiles.slice(cd.startIdx, cd.endIdx).map((name, i) => ({
      qNum: cd.startIdx + i + 1,
      sourceFile: name,
      absPath: path.join(folderAbs, name),
    }));
    totalChunks++;
    return {
      chunkId: cd.chunkId,
      qStart: cd.startIdx + 1,
      qEnd: cd.endIdx,
      outputPath: path.join(CHUNKS_DIR, `${cd.chunkId}.json`),
      items,
    };
  });

  totalImages += keptFiles.length;
  manifestExams.push({
    ...exam,
    count: keptFiles.length,
    chunks,
  });
}

const textExam = {
  wave: 5,
  examId: 'su26_3',
  year: 2026,
  semester: 'SU26',
  examName: 'HCM202 - SU26 - Text (Partial)',
  sourceFolder: 'hcm/su26/3',
  layout: 'text_partial',
  sourcePath: path.join(HCM_DIR, 'su26', '3', 'text.txt'),
  outputPath: path.join(CHUNKS_DIR, 'su26_3_text.json'),
  expectedCount: 31,
};

const manifest = {
  generatedAt: new Date().toISOString(),
  totalPngExams: manifestExams.length,
  totalPngImages: totalImages,
  totalPngChunks: totalChunks,
  excludedDuplicates: [...DUPLICATE_EXCLUDES],
  exams: manifestExams,
  textExam,
};

const manifestPath = path.join(OUT_DIR, 'manifest.json');
fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2), 'utf8');

console.log(
  `Manifest written: ${manifestExams.length} PNG exams x 60 = ${totalImages} images across ${totalChunks} chunks (+ 1 text exam: ${textExam.expectedCount} questions).`
);

