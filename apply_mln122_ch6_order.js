const fs = require('fs');

const SUBTOPIC_INFO = {
  // Chapter 6 Subtopics
  '6.1.1': {
    id: '6.1.1',
    chapter: 6,
    topicId: '6.1',
    code: 'CACHMANG_CONGNGHIEP',
    title: '1. Khái quát Cách mạng công nghiệp & Lịch sử 4 cuộc CMCN',
    badge: '1. Lịch sử 4 cuộc CMCN',
    desc: 'Tính quy luật, vai trò của cách mạng công nghiệp và đặc trưng, thành tựu các cuộc CMCN lần 1, 2, 3, 4 (AI, IoT, Big Data)'
  },
  '6.1.2': {
    id: '6.1.2',
    chapter: 6,
    topicId: '6.1',
    code: 'MOHINH_CNH_THEGIOI',
    title: '2. Các mô hình Công nghiệp hóa tiêu biểu trên thế giới',
    badge: '2. Mô hình CNH thế giới',
    desc: 'Ba mô hình CNH tiêu biểu: Tư bản cổ điển (Anh), Liên Xô (công nghiệp nặng), Nhật Bản và các nước công nghiệp mới (NICs)'
  },
  '6.1.3': {
    id: '6.1.3',
    chapter: 6,
    topicId: '6.1',
    code: 'CNH_HDH_VN_KTTRITHUC',
    title: '3. Tính tất yếu, Đặc trưng & Nội dung CNH, HĐH gắn với Kinh tế tri thức ở Việt Nam',
    badge: '3. CNH, HĐH & Kinh tế tri thức',
    desc: 'Tính tất yếu khách quan, đặc trưng CNH-HĐH ở Việt Nam, nền kinh tế tri thức và yêu cầu CNH rút ngắn gắn với KH-CN, giáo dục đào tạo'
  },
  '6.2.1': {
    id: '6.2.1',
    chapter: 6,
    topicId: '6.2',
    code: 'HOINHAP_KTQT',
    title: '4. Hội nhập kinh tế quốc tế, Tác động & Các cột mốc của Việt Nam',
    badge: '4. Hội nhập KTQT của Việt Nam',
    desc: 'Mục đích, tác động của hội nhập KTQT, quan điểm xây dựng nền kinh tế độc lập tự chủ và các cột mốc gia nhập ASEAN, ASEM, WTO...'
  }
};

const CH6_ORDER_PLAN = {
  '6.1.1': [
    // 1. Khái quát, quy luật & vai trò của Cách mạng công nghiệp
    121, 45, 134, 2, 3,
    // 2. Cách mạng công nghiệp lần thứ nhất (cơ khí hóa, hơi nước)
    44, 147, 108, 143, 105, 356, 187,
    // 3. Cách mạng công nghiệp lần thứ hai (điện khí hóa)
    16, 148, 90, 61,
    // 4. Cách mạng công nghiệp lần thứ ba (tự động hóa, máy tính)
    174, 123, 394,
    // 5. Cách mạng công nghiệp lần thứ tư (kỹ thuật số, AI, IoT, Big Data)
    142, 146, 359, 122, 38
  ],
  '6.1.2': [
    // 1. Khái quát 3 mô hình CNH tiêu biểu
    490,
    // 2. Mô hình CNH tư bản cổ điển
    21, 46,
    // 3. Mô hình CNH kiểu Liên Xô
    149, 28, 72,
    // 4. Mô hình CNH Nhật Bản & các nước NICs
    98, 404, 425
  ],
  '6.1.3': [
    // 1. Tính tất yếu & Đặc trưng CNH, HĐH ở Việt Nam
    521, 156, 69, 18,
    // 2. Kinh tế tri thức & CNH, HĐH gắn với kinh tế tri thức, rút ngắn
    92, 427, 114, 104, 127, 380
  ],
  '6.2.1': [
    // 1. Mục đích, tác động & quan điểm xây dựng nền kinh tế tự chủ khi hội nhập
    68, 496, 373,
    // 2. Các tổ chức & cột mốc hội nhập kinh tế quốc tế của Việt Nam
    310, 19, 469, 91, 107
  ]
};

// Map of QID -> meta for Chapter 6
const ch6IdToMeta = {};
let currentLogicalOrder = 1;

Object.keys(CH6_ORDER_PLAN).forEach(subId => {
  const meta = SUBTOPIC_INFO[subId];
  CH6_ORDER_PLAN[subId].forEach(qid => {
    if (ch6IdToMeta[qid]) {
      throw new Error(`Duplicate QID ${qid} in CH6_ORDER_PLAN`);
    }
    ch6IdToMeta[qid] = {
      topicId: meta.topicId,
      topicTitle: meta.topicId === '6.1'
        ? '6.1. Cách mạng công nghiệp và CNH, HĐH ở Việt Nam'
        : '6.2. Hội nhập kinh tế quốc tế của Việt Nam',
      pageReference: meta.topicId === '6.1' ? 'Trang 257 – 280' : 'Trang 280 – 300',
      subtopicId: subId,
      subtopicTitle: meta.title,
      subtopicBadge: meta.badge,
      logicalOrder: currentLogicalOrder++
    };
  });
});

console.log(`Mapped ${Object.keys(ch6IdToMeta).length} Chapter 6 questions (logicalOrder: 1 to ${currentLogicalOrder - 1})`);

function updateDataset(filePath) {
  const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  let updatedCh6Count = 0;
  const unmapped = [];

  data.forEach(q => {
    if (q.chapter === 6) {
      if (ch6IdToMeta[q.id]) {
        const meta = ch6IdToMeta[q.id];
        q.topicId = meta.topicId;
        q.topicTitle = meta.topicTitle;
        q.pageReference = meta.pageReference;
        q.subtopicId = meta.subtopicId;
        q.subtopicTitle = meta.subtopicTitle;
        q.subtopicBadge = meta.subtopicBadge;
        q.logicalOrder = meta.logicalOrder;
        updatedCh6Count++;
      } else {
        unmapped.push(q.id);
      }
    }
  });

  if (unmapped.length > 0) {
    throw new Error(`Unmapped Chapter 6 QIDs in ${filePath}: ${unmapped.join(', ')}`);
  }

  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
  console.log(`Updated ${updatedCh6Count} Chapter 6 questions in ${filePath}`);
}

updateDataset('quiz-app/src/data/mln122_questions.json');
updateDataset('mln122_dataset.json');
