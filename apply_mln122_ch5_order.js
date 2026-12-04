const fs = require('fs');

const SUBTOPIC_INFO = {
  // Chapter 5 Subtopics
  '5.1.1': {
    id: '5.1.1',
    chapter: 5,
    topicId: '5.1',
    code: 'KHAINIEM_TATYEU_KTTT',
    title: '1. Khái niệm, Tính tất yếu & Quá trình nhận thức của Đảng về KTTT định hướng XHCN',
    badge: '1. Khái niệm & Tất yếu KTTT',
    desc: 'Khái niệm, tính phổ biến và đặc thù, tính tất yếu khách quan của KTTT định hướng XHCN và quá trình đổi mới tư duy qua các kỳ Đại hội Đảng'
  },
  '5.1.2': {
    id: '5.1.2',
    chapter: 5,
    topicId: '5.1',
    code: 'DACTRUNG_SOHUU_TPKT',
    title: '2. Mục tiêu, Đặc trưng, Sở hữu, Thành phần kinh tế, Phân phối & Quản lý Nhà nước',
    badge: '2. Đặc trưng & Thành phần KT',
    desc: 'Mục tiêu dân giàu nước mạnh, sở hữu và vai trò các thành phần kinh tế (kinh tế nhà nước, kinh tế tư nhân), phân phối và công cụ quản lý vĩ mô'
  },
  '5.1.3': {
    id: '5.1.3',
    chapter: 5,
    topicId: '5.1',
    code: 'THECHE_KTTT_VN',
    title: '3. Thể chế KTTT định hướng XHCN & Nhiệm vụ hoàn thiện thể chế ở Việt Nam',
    badge: '3. Thể chế KTTT ở Việt Nam',
    desc: 'Khái niệm, phân loại thể chế, lý do và quan điểm hoàn thiện thể chế, 5 nhiệm vụ chủ yếu (sở hữu, thị trường, tăng trưởng gắn với công bằng xã hội)'
  },
  '5.2.1': {
    id: '5.2.1',
    chapter: 5,
    topicId: '5.2',
    code: 'LOIICH_KINHTE',
    title: '4. Lợi ích kinh tế, Bản chất & Các nhân tố ảnh hưởng đến quan hệ lợi ích',
    badge: '4. Quan hệ lợi ích kinh tế',
    desc: 'Khái niệm, bản chất lợi ích kinh tế, sự thống nhất và mâu thuẫn trong quan hệ lợi ích, các nhân tố ảnh hưởng đến quan hệ lợi ích kinh tế ở Việt Nam'
  }
};

const CH5_ORDER_PLAN = {
  '5.1.1': [
    // 1. Khái niệm, tính chất và đặc điểm KTTT định hướng XHCN
    479, 212, 537, 463,
    // 2. Tính tất yếu khách quan phát triển KTTT định hướng XHCN
    534, 468, 194,
    // 3. Quá trình đổi mới tư duy của Đảng qua các kỳ Đại hội
    135, 99, 371, 372, 511, 39, 119, 196
  ],
  '5.1.2': [
    // 1. Mục tiêu, hệ giá trị & tính định hướng XHCN
    67, 451, 494, 279, 280, 457, 222, 360, 176, 273,
    // 2. Quan hệ sở hữu & Các thành phần kinh tế
    504, 336, 82, 138, 300, 158, 512,
    // 3. Phân phối & Nhân tố tăng trưởng kinh tế
    515, 332, 145,
    // 4. Công cụ quản lý vĩ mô của Nhà nước
    166, 523
  ],
  '5.1.3': [
    // 1. Khái niệm & Phân loại thể chế
    169, 58, 213, 524, 165, 454,
    // 2. Sự cần thiết & Quan điểm hoàn thiện thể chế
    71, 117, 475, 73,
    // 3. Các nhiệm vụ chủ yếu hoàn thiện thể chế KTTT định hướng XHCN
    20, 529, 477, 63, 520, 502
  ],
  '5.2.1': [
    // 1. Quan hệ kinh tế, Khái niệm & Bản chất lợi ích kinh tế
    428, 464, 484, 43, 501,
    // 2. Sự thống nhất - mâu thuẫn & Các nhân tố ảnh hưởng
    489, 522
  ]
};

// Map of QID -> meta for Chapter 5
const ch5IdToMeta = {};
let currentLogicalOrder = 1;

Object.keys(CH5_ORDER_PLAN).forEach(subId => {
  const meta = SUBTOPIC_INFO[subId];
  CH5_ORDER_PLAN[subId].forEach(qid => {
    if (ch5IdToMeta[qid]) {
      throw new Error(`Duplicate QID ${qid} in CH5_ORDER_PLAN`);
    }
    ch5IdToMeta[qid] = {
      topicId: meta.topicId,
      topicTitle: meta.topicId === '5.1'
        ? '5.1. Kinh tế thị trường định hướng XHCN và thể chế kinh tế ở Việt Nam'
        : '5.2. Các quan hệ lợi ích kinh tế ở Việt Nam',
      pageReference: meta.topicId === '5.1' ? 'Trang 210 – 238' : 'Trang 238 – 256',
      subtopicId: subId,
      subtopicTitle: meta.title,
      subtopicBadge: meta.badge,
      logicalOrder: currentLogicalOrder++
    };
  });
});

console.log(`Mapped ${Object.keys(ch5IdToMeta).length} Chapter 5 questions (logicalOrder: 1 to ${currentLogicalOrder - 1})`);

function updateDataset(filePath) {
  const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  let updatedCh5Count = 0;
  const unmapped = [];

  data.forEach(q => {
    if (q.chapter === 5) {
      if (ch5IdToMeta[q.id]) {
        const meta = ch5IdToMeta[q.id];
        q.topicId = meta.topicId;
        q.topicTitle = meta.topicTitle;
        q.pageReference = meta.pageReference;
        q.subtopicId = meta.subtopicId;
        q.subtopicTitle = meta.subtopicTitle;
        q.subtopicBadge = meta.subtopicBadge;
        q.logicalOrder = meta.logicalOrder;
        updatedCh5Count++;
      } else {
        unmapped.push(q.id);
      }
    }
  });

  if (unmapped.length > 0) {
    throw new Error(`Unmapped Chapter 5 QIDs in ${filePath}: ${unmapped.join(', ')}`);
  }

  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
  console.log(`Updated ${updatedCh5Count} Chapter 5 questions in ${filePath}`);
}

updateDataset('quiz-app/src/data/mln122_questions.json');
updateDataset('mln122_dataset.json');
