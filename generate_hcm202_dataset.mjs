import fs from 'node:fs';
import path from 'node:path';

const ROOT = 'd:\\project-coding-files\\github\\MLN';
const BANK_PATH = path.join(ROOT, 'hcm_ocr', 'hcm202_unique_bank.json');
const MAPPED_PATH = path.join(ROOT, 'hcm_ocr', 'all_questions_mapped.json');
const QUIZ_OUT_PATH = path.join(ROOT, 'quiz-app', 'src', 'data', 'hcm202_questions.json');
const ROOT_OUT_PATH = path.join(ROOT, 'hcm202_dataset.json');

const TEXTBOOK = 'Giáo trình Tư tưởng Hồ Chí Minh (2021), NXB Chính trị quốc gia Sự thật';

const CHAPTERS = {
  1: 'Chương 1: Khái niệm, đối tượng, PP nghiên cứu & Ý nghĩa học tập',
  2: 'Chương 2: Cơ sở, quá trình hình thành và phát triển TTHCM',
  3: 'Chương 3: TTHCM về Độc lập dân tộc và Chủ nghĩa xã hội',
  4: 'Chương 4: TTHCM về Đảng Cộng sản Việt Nam và Nhà nước',
  5: 'Chương 5: TTHCM về Đại đoàn kết toàn dân tộc và Đoàn kết quốc tế',
  6: 'Chương 6: TTHCM về Văn hóa, Đạo đức, Con người',
};

const TOPICS = {
  '1.1': { chapter: 1, title: '1.1. Khái niệm Tư tưởng Hồ Chí Minh & Các kỳ Đại hội Đảng', pages: 'Trang 12 – 21' },
  '1.2': { chapter: 1, title: '1.2. Đối tượng, Phương pháp nghiên cứu & Ý nghĩa học tập', pages: 'Trang 21 – 32' },
  '2.1': { chapter: 2, title: '2.1. Cơ sở thực tiễn & Cơ sở lý luận hình thành TTHCM', pages: 'Trang 33 – 50' },
  '2.2': { chapter: 2, title: '2.2. Quá trình hình thành, phát triển (1890–1969) & Giá trị TTHCM', pages: 'Trang 50 – 71' },
  '3.1': { chapter: 3, title: '3.1. Vấn đề độc lập dân tộc & Cách mạng giải phóng dân tộc', pages: 'Trang 72 – 92' },
  '3.2': { chapter: 3, title: '3.2. Chủ nghĩa xã hội, Thời kỳ quá độ & Mối quan hệ ĐLDT - CNXH', pages: 'Trang 92 – 123' },
  '4.1': { chapter: 4, title: '4.1. Đảng Cộng sản Việt Nam: Ra đời, Bản chất & Xây dựng Đảng', pages: 'Trang 124 – 142' },
  '4.2': { chapter: 4, title: '4.2. Nhà nước của dân, do dân, vì dân, Pháp quyền & Kiểm soát quyền lực', pages: 'Trang 142 – 168' },
  '5.1': { chapter: 5, title: '5.1. Đại đoàn kết toàn dân tộc & Mặt trận dân tộc thống nhất', pages: 'Trang 169 – 188' },
  '5.2': { chapter: 5, title: '5.2. Đoàn kết quốc tế & Kết hợp sức mạnh dân tộc với thời đại', pages: 'Trang 188 – 205' },
  '6.1': { chapter: 6, title: '6.1. Tư tưởng Hồ Chí Minh về Văn hóa', pages: 'Trang 206 – 220' },
  '6.2': { chapter: 6, title: '6.2. Tư tưởng Hồ Chí Minh về Đạo đức cách mạng', pages: 'Trang 220 – 240' },
  '6.3': { chapter: 6, title: '6.3. Tư tưởng Hồ Chí Minh về Con người & Chiến lược "trồng người"', pages: 'Trang 240 – 259' },
};

// Exact overrides by clusterId or contained source UID
const CLUSTER_OVERRIDES = {
  C032: {
    canonicalUid: 'fa26_2#Q15',
    answers: ['B'],
    extraNotes: [
      'Lưu ý: Đề SP25 FE dùng mốc cũ 1921–1930 (đáp án C); Giáo trình Tư tưởng Hồ Chí Minh (2021) chuẩn hóa thành 1920–1930 (B).',
    ],
  },
  C104: {
    answers: ['B'],
    extraNotes: [
      'Lưu ý: Đề FA26 C2 FE ghi đáp án A (Liên minh công-nông), nhưng Giáo trình HCM202 (2021) và đa số đề thi (SU25, SU26) xác định nền tảng là Liên minh công-nông, lao động trí óc (B).',
    ],
  },
  C125: {
    canonicalUid: 'su26_1#Q1',
    answers: ['D'],
    extraNotes: [],
  },
  C140: {
    answers: ['B'],
    extraNotes: [
      'Lưu ý: Đề FA26 C2 FE in nhầm đáp án C; theo Giáo trình HCM202, 1890–1911 mới là thời kỳ hình thành tư tưởng yêu nước và chí hướng cứu nước, còn 1921–1930 là thời kỳ hình thành cơ bản tư tưởng về con đường cách mạng Việt Nam (B).',
    ],
  },
  C075: {
    answers: ['D'],
    extraNotes: [
      'Bình luận chia 1 A / 1 D: nguyên tắc phương pháp luận hàng đầu trong Giáo trình HCM202 (2021) là thống nhất tính đảng và tính khoa học (D).',
    ],
  },
  C152: {
    answers: ['A'],
    extraNotes: [
      'Cách mạng thuộc địa có tính chủ động dựa trên tinh thần đấu tranh cách mạng của các dân tộc thuộc địa (A); phương án D là luận điểm của V.I. Lênin về nước Nga đế quốc.',
    ],
  },
  C327: {
    answers: ['B'],
    extraNotes: [
      'Theo Giáo trình Tư tưởng Hồ Chí Minh (2021), Chương 4 mục II.3.b: để kiểm soát quyền lực nhà nước trước hết cần phát huy vai trò, trách nhiệm của Đảng Cộng sản (B).',
    ],
  },
  C176: {
    chooseCount: 3,
    answers: ['A', 'B', 'C'],
    extraNotes: [],
  },
};

const UID_OVERRIDES = {
  'su26_3#Q17': { answers: ['C'] },
  'su26_3#Q31': { answers: ['D'] },
  'su26_3#Q34': { answers: ['A'] },
  'su26_3#Q36': { answers: ['C'] },
  'su26_3#Q52': { answers: ['B'] },
  'su26_3#Q54': { answers: ['A'] },
  'su26_3#Q55': { answers: ['A', 'B', 'C'], chooseCount: 3 },
  'su26_3#Q58': { answers: ['B'] },
  'su26_3#Q59': { answers: ['B'] },
  'fa26_1#Q33': { answers: ['A'] },
  'fa26_1#Q34': { answers: ['D'] },
  'fa26_1#Q35': { answers: ['B'] },
  'fa26_1#Q38': { answers: ['A'] },
  'fa26_1#Q42': { answers: ['D'] },
  'fa26_1#Q43': { answers: ['A'] },
  'fa26_1#Q44': { answers: ['D'] },
  'fa26_1#Q45': { answers: ['A'] },
  'fa26_1#Q46': { answers: ['D'] },
  'fa26_1#Q47': { answers: ['D'] },
  'fa26_1#Q48': { answers: ['D'] },
  'fa26_1#Q49': { answers: ['A'] },
  'fa26_1#Q50': { answers: ['A', 'B', 'D'], chooseCount: 3 },
  'fa26_1#Q52': { answers: ['B'] },
  'fa26_1#Q53': { answers: ['B'] },
  'fa26_1#Q56': { answers: ['A'] },
};

function classifyTopic(question, options) {
  const q = question.toLowerCase().replace(/\s+/g, ' ').trim();
  const opts = options.map((o) => o.text).join(' ').toLowerCase();
  const isGenericPrompt =
    q.length < 75 ||
    /^(đâu là|chọn phương án|hồ chí minh (cho rằng|khẳng định|lưu ý|viết|nói)[:?]?|theo (tư tưởng )?hồ chí minh[:?]?|trong các (luận điểm|quan điểm)|câu (nào|trả lời)|nhận định nào|lựa chọn)/i.test(
      q
    );
  const text = isGenericPrompt ? `${q} ${opts}` : q;

  // 1.1: Khái niệm TTHCM & Các kỳ Đại hội Đảng định nghĩa TTHCM
  if (
    /khái niệm tư tưởng hồ chí minh|định nghĩa[:\s“"]*(tư tưởng hồ chí minh|về tư tưởng hồ chí minh)|đại hội.*(vii|ix|xi|x|xii|xiii).*tư tưởng hồ chí minh|tư tưởng hồ chí minh.*(đại hội|nghị quyết)|phạm vi vận dụng tư tưởng hồ chí minh|tư tưởng hồ chí minh về cách mạng việt nam được xem là gì|nền tảng tư tưởng, kim chỉ nam|unesco/i.test(
      `${q} ${opts}`
    ) &&
    !/đại hội.*lần thứ ii.*đảng lao động|đại hội sinh viên|đại hội mặt trận|tư tưởng hồ chí minh về cách mạng việt nam được hình thành/i.test(
      q
    )
  ) {
    return '1.1';
  }

  // 1.2: Đối tượng, Phương pháp nghiên cứu & Ý nghĩa học tập
  if (
    /nghiên cứu tư tưởng hồ chí minh|đối tượng (nghiên cứu|chủ yếu) của tư tưởng hồ chí minh|phương pháp luận.*nghiên cứu|vận dụng tư tưởng hồ chí minh cần phải nắm vững|coi lý luận là gì|lý luận mà không liên hệ với thực tiễn|học tập.*môn tư tưởng/i.test(
      `${q} ${isGenericPrompt ? opts : ''}`
    ) ||
    (isGenericPrompt && /thống nhất giữa tính khoa học và tính đảng|quan điểm lịch sử[\s,-]*cụ thể|quan điểm kế thừa và phát triển/i.test(opts))
  ) {
    return '1.2';
  }

  // 2.2: Các mốc tiểu sử, giai đoạn hình thành & phát triển TTHCM (1890-1969)
  if (
    /giai đoạn hình thành|thời kỳ.*hình thành|hình thành về cơ bản|bổ sung và hoàn thiện tư tưởng|vượt qua thử thách|nguyễn sinh cung|nguyễn tất thành|nguyễn ái quốc.*(anh|pháp|mỹ|liên xô|quảng châu|trung quốc|vécxây|vecxay|đại hội tua|nhân đạo|thời gian nào|năm nào|trường nào|thứ mấy|tám điểm)|dục thanh|phan thiết|bến nhà rồng|ra nước ngoài|tìm thấy con đường cứu nước|tìm thấy và xác định rõ phương hướng|con đường cứu nước của hồ chí minh|báo le paria|việt nam độc lập đồng minh|quảng châu.*mệnh danh|ngọn đèn pha|lời kêu gọi toàn quốc kháng chiến|linh hồn của cuộc kháng chiến|đồng bào nam bộ là dân nước việt nam|trường quốc học huế|cụ hoàng thị loan|bôn ba|khẩu hiệu “tự do - bình đẳng - bác ái”.*từ khi nào|lấy tên là nguyễn ái quốc|ở nước ngoài.*công việc gì|chuẩn bị thành lập đảng.*từ liên xô về trung quốc|lễ truy điệu|lễ kỷ niệm.*(30 năm|100 năm)|giá trị lý luận và thực tiễn.*tư tưởng hồ chí minh|những bài nói.*xuất bản thành tác phẩm/i.test(
      q
    )
  ) {
    return '2.2';
  }

  // 2.1: Cơ sở thực tiễn & Cơ sở lý luận hình thành TTHCM
  if (
    /cơ sở thực tiễn|cơ sở lý luận|cơ sở hình thành|tiền đề tư tưởng|nguồn gốc (hình thành|nào.*quyết định)|nhân tố chủ quan.*hình thành|yếu tố nào.*ảnh hưởng đến sự hình thành|điều kiện hình thành tư tưởng|bối cảnh nào.*hình thành|chủ nghĩa tam dân|tôn trung sơn|tôn dật tiên|khổng tử|nho giáo|tôn giáo nào|văn hoá phương tây|truyền thống.*hình thành tư tưởng|chủ nghĩa nào.*ưu điểm.*phù hợp với điều kiện|cách mạng nào.*thức tỉnh các dân tộc châu á|sơ thảo lần thứ nhất|lệ thuộc|thực dân pháp.*(xâm lược|bình định)|nhà yêu nước nào|phan bội châu|phan chu trinh|hoàng hoa thám|đông du|cầu ngoại viện|khai dân trí|khẩu hiệu tự do - bình đẳng - bác ái ra đời ở đâu|cách mạng tư sản mỹ|lấy yếu tố.*tinh hoa|tiếp thu.*(nho giáo|văn hóa phương tây|truyền thống tốt đẹp)/i.test(
      q
    ) ||
    (/tư tưởng hồ chí minh hình thành trên cơ sở nào/i.test(q))
  ) {
    return '2.1';
  }

  // 5.2: Đoàn kết quốc tế
  if (
    /đoàn kết quốc tế|lực lượng đoàn kết quốc tế|nguyên tắc đoàn kết quốc tế|chủ nghĩa quốc tế vô sản|sức mạnh dân tộc và sức mạnh thời đại|kết hợp.*chủ nghĩa yêu nước với chủ nghĩa quốc tế|khôi phục lại khối đoàn kết giữa các đảng anh em|phong trào cộng sản và công nhân quốc tế|thế lực đế quốc thực dân chỉ có tinh thần yêu nước là chưa đủ/i.test(
      q
    ) ||
    (isGenericPrompt && /đoàn kết quốc tế|sức mạnh dân tộc.*sức mạnh thời đại/i.test(opts))
  ) {
    return '5.2';
  }

  // 5.1: Đại đoàn kết toàn dân tộc & Mặt trận dân tộc thống nhất
  if (
    /đại đoàn kết|đoàn kết toàn dân|khối đại đoàn kết|mặt trận dân tộc thống nhất|mặt trận|điểm mẹ|đoàn kết, đoàn kết, đại đoàn kết|thành công, thành công, đại thành công|lòng khoan dung độ lượng|đoàn kết phải căn cứ|thực hiện được đoàn kết|đoàn kết có ý nghĩa|đoàn kết trước hết|ai có tài, có đức, có sức, có lòng phụng sự|làm bạn với/i.test(
      q
    ) ||
    (/đoàn kết/i.test(q) && !/đảng|công tác cán bộ/i.test(q)) ||
    (isGenericPrompt && /mặt trận dân tộc thống nhất|khối đại đoàn kết/i.test(opts))
  ) {
    return '5.1';
  }

  // 6.1: Tư tưởng HCM về Văn hóa (đặt trước 4.2 để "ngôn ngữ, chữ viết, đạo đức, pháp luật..." vào đúng 6.1!)
  if (
    /văn hóa|văn hoá|văn nghệ|đời sống mới|lẽ sinh tồn|ngôn ngữ, chữ viết, đạo đức, pháp luật|dân tộc, khoa học, đại chúng|soi đường cho quốc dân|giặc dốt|nạn dốt|phát triển giáo dục|tinh thần dân tộc.*nghệ thuật/i.test(
      q
    ) ||
    (isGenericPrompt && /văn hóa là một mặt trận|dân tộc, khoa học và đại chúng|bồi dưỡng những phẩm chất tốt đẹp và phong cách lành mạnh/i.test(opts))
  ) {
    return '6.1';
  }

  // 6.2: Tư tưởng HCM về Đạo đức cách mạng
  if (
    /đạo đức|cần, kiệm, liêm, chính|chí công vô tư|chữ ["“]?cần["”]?|liêm là|quét sạch chủ nghĩa cá nhân|trung với nước, hiếu với dân|trung với nước là tuyệt đối|nói đi đôi với làm|nêu gương|lối sống ích kỷ|vi trùng rất độc|cái đức lớn nhất|phẩm chất đạo đức|4 phẩm chất|bốn phẩm chất|có đức.*có tài|đức tài|người cách mạng phải có.*làm nền tảng|trước mặt quần chúng.*viết lên trán|dân tộc phương đông.*tình cảm/i.test(
      q
    ) ||
    (isGenericPrompt && /trung với nước, hiếu với dân|cần, kiệm, liêm, chính|tu dưỡng đạo đức/i.test(opts))
  ) {
    return '6.2';
  }

  // 6.3: Tư tưởng HCM về Con người & Chiến lược trồng người
  if (
    /trồng người|xây dựng con người|chiến lược.*con người|con người mới xã hội chủ nghĩa|con người xã hội chủ nghĩa|con người là động lực|không phải mọi con người đều trở thành động lực|nhìn nhận con người|khái niệm con người|bản chất con người|quan điểm của hồ chí minh về (con người|vai trò của con người)|tuổi trẻ|thanh niên|sinh viên|huy hiệu của thanh niên|bồi dưỡng thế hệ cách mạng cho đời sau|dân ta tài năng, trí tuệ và sáng tạo|dễ .* lần không dân cũng chịu|báo uruguay|muốn xây dựng chủ nghĩa xã hội, trước hết cần có/i.test(
      q
    ) ||
    (isGenericPrompt && !/chủ nghĩa dân tộc/i.test(q) && /con người xã hội chủ nghĩa|mùa xuân của xã hội/i.test(opts))
  ) {
    return '6.3';
  }

  // 4.1 (early check for "thực hành dân chủ, mà trước hết là dân chủ")
  if (/thực hành dân chủ.*trước hết là dân chủ/i.test(q)) {
    return '4.1';
  }

  // 4.2: Nhà nước của dân, do dân, vì dân, Pháp quyền & Kiểm soát quyền lực
  if (
    /nhà nước|pháp quyền|thượng tôn pháp luật|hiến pháp|pháp luật|kỷ cương, phép nước|thần linh pháp quyền|tổng tuyển cử|6\/1\/1946|kiểm soát quyền lực|bộ máy nhà nước|cán bộ nhà nước|công bộc|đầy tớ của dân|dân làm chủ|dân là chủ|dân chủ có ý nghĩa|tự do là đối với mọi vấn đề|tham ô, lãng phí.*giặc|những tiêu cực của đội ngũ cán bộ|nạn nhân của chế độ xã hội cũ|tất cả .* trong nước là của toàn thể nhân dân/i.test(
      q
    ) ||
    (isGenericPrompt && /nhà nước của dân, do dân, vì dân|thượng tôn pháp luật|pháp quyền nhân nghĩa/i.test(opts))
  ) {
    return '4.2';
  }

  // 4.1: Đảng Cộng sản Việt Nam: Ra đời, Bản chất & Xây dựng Đảng
  if (
    /đảng|cán bộ|đảng viên|công tác cán bộ|chỉnh đốn|tập trung dân chủ|tự phê bình|dân chủ.*nội bộ|cầm lái|đường cách mệnh.*1927|tác phẩm nào.*chuẩn bị|hội liên hiệp các dân tộc bị áp bức/i.test(
      q
    ) ||
    (isGenericPrompt && /đảng cộng sản|đảng là đạo đức, là văn minh/i.test(opts))
  ) {
    return '4.1';
  }

  // 3.2: Chủ nghĩa xã hội, Thời kỳ quá độ & Mối quan hệ ĐLDT - CNXH
  if (
    /chủ nghĩa xã hội|cnxh|thời kỳ quá độ|quá độ lên|độc lập dân tộc.*chủ nghĩa xã hội|độc lập dân tộc gắn liền|chủ nghĩa cộng sản|thành phần kinh tế|phân phối chủ yếu|tiếp cận về chủ nghĩa xã hội|xây dựng xã hội mới|chủ nghĩa cá nhân, lợi mình hại người/i.test(
      q
    ) ||
    (isGenericPrompt && /tiền đề để tiến lên chủ nghĩa xã hội|thời kỳ quá độ/i.test(opts))
  ) {
    return '3.2';
  }

  // 3.1: Vấn đề độc lập dân tộc & Cách mạng giải phóng dân tộc
  if (
    /độc lập|tự do|cách mạng giải phóng dân tộc|cách mạng thuộc địa|giải phóng dân tộc|dân tộc thuộc địa|vấn đề dân tộc|vấn đề giai cấp|thực dân|đế quốc|bạo lực cách mạng|hòa bình là phương pháp|vô sản toàn thế giới|cách mạng an nam|cách mệnh an nam|cống hiến lý luận lớn đầu tiên|công nông là gốc|chủ nghĩa dân tộc|chủ nghĩa mác|cán bộ muốn hướng dẫn nhân dân|đồng bào tôi được tự do/i.test(
      q
    ) ||
    (isGenericPrompt && /cách mạng giải phóng dân tộc|độc lập, tự do/i.test(opts))
  ) {
    return '3.1';
  }

  // Remaining generic prompts matched against options
  if (/tham ô|lãng phí|quan liêu|nhà nước/i.test(opts)) return '4.2';
  if (/chủ nghĩa xã hội|xã hội chủ nghĩa/i.test(opts)) return '3.2';
  if (/độc lập|cách mạng/i.test(opts)) return '3.1';
  if (/đoàn kết/i.test(opts)) return '5.1';
  if (/nhân dân|quần chúng/i.test(opts)) return '4.2';
  return '2.2';
}

function buildSourceLabel(sources, mappedRecordsByUid) {
  const seenExams = new Set();
  const labels = [];
  const sourceExams = [];
  for (const uid of sources) {
    const rec = mappedRecordsByUid.get(uid);
    if (!rec) continue;
    sourceExams.push({
      examId: rec.examId,
      examName: rec.examName,
      semester: rec.semester,
      year: rec.year,
      qNum: rec.qNum,
      sourceFile: rec.sourceFile,
    });
    const short = `${rec.semester} ${rec.examId.replace(/^[^_]+_/, '').toUpperCase()}`.trim();
    if (!seenExams.has(rec.examId)) {
      seenExams.add(rec.examId);
      labels.push(`${rec.examId.toUpperCase()}#Q${rec.qNum}`);
    }
  }
  return {
    sourceExams,
    shortTag: labels.slice(0, 3).join(', ') + (labels.length > 3 ? ` (+${labels.length - 3})` : ''),
  };
}

// Load source files
const bank = JSON.parse(fs.readFileSync(BANK_PATH, 'utf8'));
const mapped = JSON.parse(fs.readFileSync(MAPPED_PATH, 'utf8'));
const mappedByUid = new Map(mapped.map((r) => [r.uid, r]));

// 1. Merge C305 (su26_3#Q32) into the su25_1#Q44 cluster
const c305 = bank.find((b) => b.clusterId === 'C305');
const target44 = bank.find((b) => b.sources.includes('su25_1#Q44'));
if (!c305 || !target44) {
  throw new Error('Could not find C305 or su25_1#Q44 cluster for deduplication.');
}
for (const s of c305.sources) {
  if (!target44.sources.includes(s)) target44.sources.push(s);
}
target44.sourceCount = target44.sources.length;
const dedupedBank = bank.filter((b) => b.clusterId !== 'C305');

if (dedupedBank.length !== 387) {
  throw new Error(`Expected 387 deduplicated questions, got ${dedupedBank.length}`);
}

// 2. Transform and enrich each item
const rawItems = dedupedBank.map((item, idx) => {
  let question = item.question;
  let options = item.options;
  let chooseCount = item.chooseCount || 1;
  let answers = [...(item.bestAnswers || [])];
  let extraNotes = [];

  const cOver = CLUSTER_OVERRIDES[item.clusterId];
  if (cOver) {
    if (cOver.canonicalUid) {
      const rec = mappedByUid.get(cOver.canonicalUid);
      if (!rec) throw new Error(`Missing canonicalUid ${cOver.canonicalUid}`);
      question = rec.question;
      options = rec.options;
    }
    if (cOver.answers) answers = [...cOver.answers];
    if (cOver.chooseCount) chooseCount = cOver.chooseCount;
    if (cOver.extraNotes) extraNotes = [...cOver.extraNotes];
  }

  for (const s of item.sources) {
    const uOver = UID_OVERRIDES[s];
    if (uOver) {
      if (uOver.answers) answers = [...uOver.answers];
      if (uOver.chooseCount) chooseCount = uOver.chooseCount;
      if (uOver.extraNotes) extraNotes = [...extraNotes, ...uOver.extraNotes];
    }
  }

  // Sort answers cleanly
  answers = [...new Set(answers)].sort();

  // Check if any source record had <4 options or multi-answer notes worth preserving
  if (options.length < 4) {
    extraNotes.push('Lưu ý: Ảnh/tài liệu gốc của câu hỏi này chỉ có 3 phương án A, B, C.');
  }

  // Assertions
  if (!answers || answers.length === 0) {
    throw new Error(`Empty answers for ${item.clusterId} (${item.sources.join(', ')})`);
  }
  const optIds = new Set(options.map((o) => o.id));
  for (const a of answers) {
    if (!optIds.has(a)) {
      throw new Error(`Answer ${a} not in options [${[...optIds].join(',')}] for ${item.clusterId}`);
    }
  }
  if (chooseCount === 1 && answers.length > 1) {
    throw new Error(`Single-choice item ${item.clusterId} still has >1 answers: ${answers.join(',')}`);
  }

  const topicId = classifyTopic(question, options);
  const topicMeta = TOPICS[topicId];
  if (!topicMeta) {
    throw new Error(`Invalid topicId ${topicId}`);
  }
  const chapter = topicMeta.chapter;
  const chapterTitle = CHAPTERS[chapter];

  const { sourceExams, shortTag } = buildSourceLabel(item.sources, mappedByUid);
  const answerTexts = answers
    .map((id) => {
      const opt = options.find((o) => o.id === id);
      return opt ? `${id}) ${opt.text}` : id;
    })
    .join(' | ');

  const isMulti = answers.length > 1;
  const prefix = isMulti
    ? `Các đáp án đúng là: ${answers.join(', ')} (${answerTexts}).`
    : `Đáp án đúng là: ${answers[0]} (${options.find((o) => o.id === answers[0])?.text || ''}).`;

  const explanation = `${prefix} Căn cứ lý luận: ${TEXTBOOK}, ${topicMeta.title} (${topicMeta.pages}).${
    extraNotes.length > 0 ? ' ' + extraNotes.join(' ') : ''
  }`;

  const isDaiHoi = /(đại hội|nghị quyết đại hội)/i.test(question);

  return {
    _origIdx: idx,
    _clusterId: item.clusterId,
    question,
    options,
    correctAnswers: answers,
    chapter,
    chapterTitle,
    topicId,
    topicTitle: topicMeta.title,
    pageReference: `${topicMeta.pages} · ${shortTag}`,
    textbook: TEXTBOOK,
    explanation,
    extraNotes,
    isDaiHoi,
    sourceExams,
  };
});

// 3. Assign logicalOrder sorted by chapter -> topicId -> original index, and sequential id 1..387
const sortedForLogic = [...rawItems].sort((a, b) => {
  if (a.chapter !== b.chapter) return a.chapter - b.chapter;
  if (a.topicId !== b.topicId) return a.topicId < b.topicId ? -1 : 1;
  return a._origIdx - b._origIdx;
});

sortedForLogic.forEach((item, idx) => {
  item.logicalOrder = idx + 1;
});

// Keep dataset ordered cleanly by logicalOrder (or assign id 1..387 in logicalOrder so id == logicalOrder for clean browsing!)
const finalDataset = sortedForLogic.map((item, idx) => {
  const { _origIdx, _clusterId, ...rest } = item;
  return {
    id: idx + 1,
    ...rest,
  };
});

// Final sanity checks
if (finalDataset.length !== 387) {
  throw new Error(`Final dataset count mismatch: ${finalDataset.length}`);
}

fs.writeFileSync(QUIZ_OUT_PATH, JSON.stringify(finalDataset, null, 2), 'utf8');
fs.writeFileSync(ROOT_OUT_PATH, JSON.stringify(finalDataset, null, 2), 'utf8');

// Print distribution & samples for audit
console.log(`Successfully generated ${finalDataset.length} HCM202 questions!`);
console.log('--- Chapter Counts ---');
for (let ch = 1; ch <= 6; ch++) {
  const cnt = finalDataset.filter((q) => q.chapter === ch).length;
  console.log(`  Chapter ${ch}: ${cnt} (${CHAPTERS[ch]})`);
}
console.log('--- Topic Counts & Samples ---');
for (const [tid, meta] of Object.entries(TOPICS)) {
  const list = finalDataset.filter((q) => q.topicId === tid);
  console.log(`  ${tid} (${list.length} câu): ${meta.title}`);
  for (const s of list.slice(0, 3)) {
    console.log(`     - [#${s.id}] ${s.question.slice(0, 100)}`);
  }
}
