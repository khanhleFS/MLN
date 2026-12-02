"""Parse On_tap_ITE302c.docx (352 questions) with 100% fidelity and classify into ITE302c chapters/topics."""

import json
import re
from collections import Counter
from pathlib import Path
from xml.etree import ElementTree as ET
from zipfile import ZipFile

ROOT = Path(__file__).resolve().parent
SOURCE_DOCX = ROOT / "On_tap_ITE302c.docx"
SOURCE_TITLE = "Tài liệu ôn tập ITE302c – Đạo đức trong công nghệ (Ethics in IT / CertNexus CEET)"

CHAPTER_INFO = {
    1: "Chương 1: Học thuyết Đạo đức, Khung Đạo đức & Tác động Xã hội",
    2: "Chương 2: Quyền Riêng tư, Bảo vệ Dữ liệu & An ninh mạng",
    3: "Chương 3: Dữ liệu, Học máy, Thiên kiến & Công bằng Thuật toán",
    4: "Chương 4: Tính Minh bạch, Khả năng Giải thích (XAI) & Độ Tin cậy AI",
    5: "Chương 5: Quản trị Rủi ro, Chính sách Đạo đức & Văn hóa Tổ chức",
    6: "Chương 6: Truyền thông Đạo đức, Bên liên quan & Xử lý Khủng hoảng",
}

TOPIC_INFO = {
    "1.1": {
        "chapter": 1,
        "title": "1.1. Các học thuyết triết học đạo đức & tác nhân đạo đức",
        "desc": "Các trường phái đạo đức nền tảng như thuyết vị lợi (Utilitarianism), đạo đức học bổn phận/mệnh lệnh nhất quyết Kant (Deontology / Categorical Imperative), đạo đức đức hạnh (Virtue Ethics), đạo đức ứng dụng (Applied/Bioethics), tác nhân đạo đức (Moral Agency), bài toán xe điện (Trolley Problem), thiện hành & không gây hại (Beneficence & Non-maleficence).",
    },
    "1.2": {
        "chapter": 1,
        "title": "1.2. Khung đạo đức AI, quyền tự chủ & tác động xã hội - môi trường",
        "desc": "Các khung nguyên tắc đạo đức công nghệ (IEEE 7000, OECD, Asilomar AI Principles, Montreal Declaration), thiết kế có đạo đức từ đầu (Ethics by Design), thận trọng năng lực (Capability Caution), quyền con người bất khả xâm phạm, quyền tự chủ (Human Autonomy), tác động đến lao động và môi trường.",
    },
    "2.1": {
        "chapter": 2,
        "title": "2.1. Quyền riêng tư, dữ liệu cá nhân (PII), luật định & kỹ thuật ẩn danh",
        "desc": "Bảo vệ dữ liệu cá nhân định danh (PII), nguyên tắc Privacy by Design, tối thiểu hóa dữ liệu (Data Minimization), các quy định pháp lý (GDPR, CCPA, BIPA, COPPA, PIPEDA), nguyên tắc dữ liệu mở FAIR, ẩn danh hóa (K-anonymity), nhiễu vi sai (Differential Privacy) và nguy cơ tái định danh.",
    },
    "2.2": {
        "chapter": 2,
        "title": "2.2. An ninh mạng, giao thức mã hóa, kiểm thử xâm nhập & điều tra số",
        "desc": "Bảo mật thông tin (CIA Triad - Integrity, Authentication), các giao thức mã hóa truyền tải & nâng cao (SSH/TLS/SSL, Homomorphic Encryption, Zero-Knowledge Proofs), hệ thống giám sát SIEM, kiểm thử xâm nhập (Red/White Team, Rules of Engagement, Kali Linux), phần mềm độc hại (Spyware), Hacktivism, điều tra số (Forensics) và chuẩn ISO 27000 / NIST.",
    },
    "3.1": {
        "chapter": 3,
        "title": "3.1. Khoa học dữ liệu, xác suất thống kê & huấn luyện mô hình AI/ML",
        "desc": "Phân loại AI (Narrow AI, General AI, Superintelligence, Turing Test), thuật toán cơ bản vs thuật toán học (Machine Learning vs Deep Learning), phân tích dữ liệu (Descriptive/Predictive/Prescriptive, dữ liệu phi cấu trúc, phân phối chuẩn, Kurtosis, Outliers), quy trình huấn luyện/kiểm định mô hình và các độ đo đánh giá (Accuracy, Recall, True Positive, False Negative, MSE/RMSE, No Free Lunch).",
    },
    "3.2": {
        "chapter": 3,
        "title": "3.2. Thiên kiến nhận thức, thiên kiến dữ liệu & vòng lặp phản hồi",
        "desc": "Nguồn gốc và tác động của các loại thiên kiến: thiên kiến nhận thức (Cognitive Bias, Fundamental Attribution Error, Illusory Correlation), thiên kiến ngầm (Implicit Bias), thiên kiến tự động hóa (Automation Bias), thiên kiến mẫu/chọn lọc/sẵn có/củng cố (Sample, Selection, Availability, Reinforcement Bias) và vòng lặp phản hồi (Feedback Loops) trong học máy.",
    },
    "3.3": {
        "chapter": 3,
        "title": "3.3. Công bằng thuật toán (Fairness) & giảm thiểu phân biệt đối xử",
        "desc": "Định nghĩa công bằng (Fairness & Equity), các nhóm được bảo vệ (Protected Classes), tác động bất tương xứng (Disparate Impact), các tiêu chuẩn công bằng (Statistical Parity, Error Rate Parity, Equality of False Negatives), ngưỡng quyết định, tối ưu Pareto, thiết kế bao trùm (Inclusive Design) và bộ công cụ giảm thiểu thiên kiến (AI Fairness 360, Pre/In/Post-processing).",
    },
    "4.1": {
        "chapter": 4,
        "title": "4.1. Minh bạch, bài toán hộp đen (Black Box) & Explainable AI (XAI)",
        "desc": "Tính minh bạch (Transparency) và khả năng giải thích (Explainability) cho người dùng không chuyên, bài toán hộp đen (Black Box Problem), đánh đổi giữa độ phức tạp hiệu năng và khả năng giải thích, các công cụ XAI (LIME, SHAP, Google What-If, Alibi Anchor), lý thuyết trò chơi (Game Theory), phần mềm đóng và xung đột sở hữu trí tuệ (IP/Patents).",
    },
    "4.2": {
        "chapter": 4,
        "title": "4.2. Tấn công đối kháng (Adversarial ML), kiểm toán & an toàn hệ thống",
        "desc": "Học máy đối kháng (Adversarial ML: Evasion, Perturbed Inputs), mô hình mối đe dọa (STRIDE/VAST), truy vết dữ liệu phóng xạ (Radioactive Data Tracing), quy trình kiểm toán mô hình (Auditing), cơ chế an toàn dự phòng (Fail-safe, Baseline Rollback, Pilot Testing), hợp đồng thông minh (Smart Contracts) và hợp đồng trực quan (Visual Contracts).",
    },
    "5.1": {
        "chapter": 5,
        "title": "5.1. Phân tích & quản trị rủi ro đạo đức, đánh giá tác động",
        "desc": "Quy trình quản trị rủi ro đạo đức (nhận diện và giảm thiểu từ giai đoạn ý tưởng), phân tích định tính & bán định lượng, đánh giá tác động thuật toán & đạo đức (AIA / Ethical Impact Assessment), phân tích tác động kinh doanh (BIA), kế hoạch phục hồi thảm họa (DRP), phân tích môi trường STEEPV và lập kịch bản giả định (What-if Scenarios).",
    },
    "5.2": {
        "chapter": 5,
        "title": "5.2. Quản trị doanh nghiệp, bộ quy tắc đạo đức, hội đồng & tuân thủ",
        "desc": "Quản trị doanh nghiệp (Corporate Governance), trách nhiệm giải trình (Accountability, ma trận RACI), xây dựng và cập nhật Bộ quy tắc đạo đức (Code of Ethics) & chính sách nội bộ/bên ngoài, vai trò Policy Owner & Hội đồng đạo đức (Ethics Board), hiện tượng tẩy trắng đạo đức (Ethics Washing), tuân thủ pháp lý, cạnh tranh lành mạnh & bá quyền doanh nghiệp (Corporate Hegemony).",
    },
    "5.3": {
        "chapter": 5,
        "title": "5.3. Xây dựng văn hóa đạo đức tổ chức, nhân sự & quản lý thay đổi",
        "desc": "Đặc trưng văn hóa đạo đức tổ chức, vai trò của bộ phận Nhân sự (HR) và nhà lãnh đạo tiên phong (Leadership Champion), phân biệt đào tạo đạo đức (Ethics Training) với hội thảo xây dựng văn hóa (Culture-building Workshop), tiếng nói nhân viên (Employee Voice) vs chính sách mở cửa (Open Door Policy), văn hóa trân trọng (Culture of Appreciation) và quản lý thay đổi (Change Management).",
    },
    "6.1": {
        "chapter": 6,
        "title": "6.1. Truyền thông rủi ro đạo đức, tương tác bên liên quan & thu thập phản hồi",
        "desc": "Phân biệt bên liên quan nội bộ và bên ngoài (Internal vs External Stakeholders), chiến lược và bẫy khi truyền thông rủi ro đạo đức tới cá nhân, nội bộ tổ chức và xã hội, truyền thông đa dạng - công bằng - hòa nhập (DEI / Inclusive Communication), đàm phán quyền truy cập dữ liệu có sự đồng thuận (Informed Consent) và thiết kế biểu mẫu lắng nghe phản hồi người dùng.",
    },
    "6.2": {
        "chapter": 6,
        "title": "6.2. Truyền thông đại chúng, mạng xã hội & quản trị khủng hoảng",
        "desc": "Xây dựng kế hoạch truyền thông và đội ngũ xử lý khủng hoảng (Crisis Communication Team, lựa chọn Người phát ngôn, Holding Statement, Thông cáo báo chí / Press Release, Họp báo thực tế ảo, trả lời phỏng vấn báo chí), truyền thông mạng xã hội, phân tích cảm xúc (Sentiment Analysis), kiểm duyệt nội dung (Content Moderation, Shadow Ban) và rủi ro Deepfakes.",
    },
}

# Weighted keyword patterns for topic classification
RULES = {
    "6.2": [
        (r"crisis communication|crisis management|about a crisis|during an ethical crisis|about an ethical crisis|likelihood of a crisis", 10),
        (r"press release|press conference|holding statement|spokesperson|media inquir|media campaign|media communication", 10),
        (r"social media site|making statements on social media|sentiment analysis|shadow ban|content moderation|deepfake|marketing persona", 9),
        (r"deliver periodic statements", 9),
    ],
    "6.1": [
        (r"communicating ethical risks|communicating risks|risk communication|communicate about the social impact|stakeholder communication", 10),
        (r"communication tactics|effective communication|inclusive communication|inclusiveness in communication|communicate to your users", 9),
        (r"communication to external stakeholders|communications with internal and external stakeholders|maintain public trust", 8),
        (r"unwillingness to accept feedback|solicit feedback from users|negotiating ethical access|informed consent", 8),
        (r"suspicion a pitfall in communicating|uphold transparency and explainability, communication", 9),
        (r"adequate definition of a stakeholder|internal stakeholders|external stakeholders", 6),
    ],
    "5.3": [
        (r"organizational culture|company or organizational culture|culture building workshop|culture-building workshop", 10),
        (r"employee voice|open door policy|culture of appreciation|leadership champion|change management|mission and vision statements", 10),
        (r"ethics training|human resources department|fostering an ethical|encourage ethical decision-making in teams", 9),
        (r"strategic differentiator|ethics professionals in technology|small organizations implement ethical", 7),
    ],
    "5.2": [
        (r"code of ethics|ethics policies|policy owner|monitoring ethical organizational policies|defined organizational policies", 10),
        (r"ethics board|board of ethics|ethic washing|ethics washing", 10),
        (r"corporate governance|governance structures|corporate hegemony|fair competition", 9),
        (r"\braci\b|maintaining compliance|regulations differ from ethical frameworks|liability issues|extrajudicial", 8),
        (r"accountability|ethical violations", 5),
    ],
    "5.1": [
        (r"risk analysis|risk management|categorize ethical risks|ethical risk review|ethical impact assessment|algorithmic impact assessment|identifying risk", 9),
        (r"business impact assessment|\bbia\b|disaster recovery plan|\bdrp\b|\bsteepv\b|what-if scenario", 10),
        (r"vulnerability audit|continuous ethical improvement|engage stakeholders at the beginning of the ethical risk", 8),
    ],
    "2.2": [
        (r"\bsiem\b|transport encryption|ssl, tls, and ssh|homomorphic encryption|zero-knowledge protocol|\bzkp\b", 10),
        (r"penetration test|rules of engagement|\broe\b|red team|white team|kali linux", 10),
        (r"malware|spyware|hacktivism|forensic analysis|cybersecurity|digital security and trust", 10),
        (r"iso 27000|\bnist\b", 9),
    ],
    "2.1": [
        (r"privacy by design|data minimization|differential privacy|double coin flip|coin is flipped|k-anonymity|anonymiz|pseudonymiz|reidentification|re-identif", 10),
        (r"\bpii\b|personally identifiable information|\bgdpr\b|\bccpa\b|\bbipa\b|\bcoppa\b|\bpipeda\b", 10),
        (r"open data|\bfair\b|sensitive column|group inclusion|strava|netflix prize|ambient intelligence|weather app|dual-use or multipurpose data|cross-correlation of data|privacy violation|opt-out/opt-in|nature of a predictive model may reveal", 9),
        (r"protecting private data|principle of privacy|contact-tracing|machine learning datasets", 7),
    ],
    "4.2": [
        (r"adversarial|evasion|perturbed inputs|stride or vast|radioactive data tracing", 10),
        (r"smart contract|visual contract|baseline system behavior|pilot testing|fail-safe|robustness to adversarial", 9),
        (r"auditing process|audit report|auditing model", 7),
    ],
    "4.1": [
        (r"black box|explainable ai|explainability|explainable|\blime\b|\bshap\b|alibi|what-if", 9),
        (r"closed source software|intellectual property|patentable|game theory|unknown unknowns", 9),
        (r"percentage of frameworks include transparency|principles are most commonly cited in ai-based ethical frameworks|subset of transparency", 8),
    ],
    "3.2": [
        (r"automation bias|implicit bias|cognitive bias|confirmation bias|reinforcement bias|sample bias|selection bias|availability bias", 10),
        (r"fundamental attribution error|illusory-correlation|feedback loop|dating algorithms|cultural reflection in training data|criminal justice risk assessments|higher crime rate|what causes bias", 9),
    ],
    "3.3": [
        (r"statistical parity|error rate parity|equality of false|disparate impact|disparate treatment|protected classes|blind attribute", 10),
        (r"ai fairness 360|inclusive design|pareto|decision threshold|worthiness|subgroups in predictive|fair model|fairness|unfair model|biased algorithms on decision-making|uphold justice|equity an important principle", 8),
    ],
    "3.1": [
        (r"linear regression|cost function|error function|mean squared error|false negative|true positive|\brecall\b|measure a predictive model's accuracy", 10),
        (r"normal distribution|kurtosis|outliers|scatter plot|cross-validation|training phase|deployment phase|develop phase|training set|overfitted|use probability", 10),
        (r"narrow ai|general ai|superintelligence|turing test|machine learning \(ml\) system different from deep learning|k-means|dimensionality|regression|unstructured", 9),
        (r"no free lunch|sorting algorithm|learning algorithm|pseudocode|what an algorithm is|basic and learning algorithm|basic and complex learning|complex learning function|fact of learning algorithms|side effect of learning algorithms|virtuous cycle|data is sometimes compared to oil|equity-futures|hedge funds|prescriptive|pipeline|level of information|american medical association|dashboards of data-driven|third party data-driven|manipulate data or alter|accuracy guideline|correlating data|impartial|negative consequence of a predictive model", 8),
    ],
    "1.1": [
        (r"categorical imperative|utilitarianism|deontolog|consequentialis|virtue ethics|applied ethics|bioethics", 10),
        (r"moral agency|moral reasoning|trolley problem|beneficence|non-maleficence|predeterminism|personhood|robot rights", 10),
    ],
    "1.2": [
        (r"ieee 7000|oecd principles|asilomar|montreal declaration|ethics by design|ethics-by-design|capability caution|perverse instantiation", 10),
        (r"inalienable|human autonomy|agency and autonomy|impact of ai on labor|environmental concerns|smart toys|emerging technologies|ethical consideration|ethical framework|ignoring ethical|considering ethics in algorithm|ethical ai engineer", 8),
    ],
}


def parse_docx(path: Path):
    ns = {"w": "http://schemas.openxmlformats.org/wordprocessingml/2006/main"}
    with ZipFile(path) as zf:
        root = ET.fromstring(zf.read("word/document.xml"))
    body = root.find("w:body", ns)

    paras = []
    for elem in body.iter("{http://schemas.openxmlformats.org/wordprocessingml/2006/main}p"):
        parts = []
        for node in elem.iter():
            tag = node.tag.split("}")[-1]
            if tag == "t" and node.text:
                parts.append(node.text)
            elif tag == "br":
                parts.append("\n")
            elif tag == "tab":
                parts.append("\t")
        txt = "".join(parts).strip()
        if txt:
            paras.append(txt)

    blocks = []
    curr = None
    for p in paras[2:]:
        if re.match(r"^Câu\s*hỏi\s*:", p, re.IGNORECASE):
            if curr is not None:
                blocks.append(curr)
            curr = [p]
        else:
            if curr is None:
                raise ValueError(f"Unexpected paragraph before first question: {p}")
            curr.append(p)
    if curr is not None:
        blocks.append(curr)

    questions = []
    for b in blocks:
        m_q = re.match(r"^Câu\s*hỏi\s*:\s*(\d+)\.\s*(.*)", b[0], re.DOTALL)
        if not m_q:
            raise ValueError(f"Invalid question header: {b[0]}")
        qid = int(m_q.group(1))
        q_text = m_q.group(2).strip()

        mode = "question"
        options = []
        correct_answers = None

        for line in b[1:]:
            if re.match(r"^Lựa\s*chọn\s*:\s*$", line, re.IGNORECASE):
                mode = "options"
                continue
            m_ans = re.match(r"^Đáp\s*án\s*:\s*(.*)$", line, re.IGNORECASE | re.DOTALL)
            if m_ans:
                if correct_answers is not None:
                    raise ValueError(f"Duplicate answer line in Q{qid}")
                raw_parts = [x.strip().upper() for x in re.split(r"[,;/\s]+", m_ans.group(1).strip()) if x.strip()]
                correct_answers = raw_parts
                mode = "done"
                continue

            if mode == "question":
                q_text += "\n" + line
            elif mode == "options":
                m_opt = re.match(r"^([a-zA-Z])\)\s*(.*)$", line, re.DOTALL)
                if not m_opt:
                    raise ValueError(f"Invalid option in Q{qid}: {line}")
                options.append({"id": m_opt.group(1).upper(), "text": m_opt.group(2).strip()})
            else:
                raise ValueError(f"Unexpected trailing line in Q{qid}: {line}")

        if not correct_answers:
            raise ValueError(f"Missing answer in Q{qid}")
        opt_ids = [o["id"] for o in options]
        if opt_ids != [chr(ord("A") + i) for i in range(len(options))]:
            raise ValueError(f"Non-sequential option IDs in Q{qid}: {opt_ids}")
        for ans in correct_answers:
            if ans not in opt_ids:
                raise ValueError(f"Answer {ans} not in options {opt_ids} for Q{qid}")

        questions.append({
            "id": qid,
            "question": q_text,
            "options": options,
            "correctAnswers": correct_answers,
        })

    if [q["id"] for q in questions] != list(range(1, 353)):
        raise ValueError("Expected strictly 352 questions numbered 1..352")

    return questions


def classify_question(q):
    full_text = q["question"] + " " + " ".join(o["text"] for o in q["options"])
    best_topic = "1.2"
    best_score = 0
    for topic_id, patterns in RULES.items():
        score = 0
        for pat, weight in patterns:
            if re.search(pat, full_text, re.IGNORECASE):
                score += weight
        if score > best_score:
            best_score = score
            best_topic = topic_id
    return best_topic, best_score


def build_dataset():
    raw_questions = parse_docx(SOURCE_DOCX)
    classified = []
    zero_score_ids = []
    for q in raw_questions:
        topic_id, score = classify_question(q)
        if score == 0:
            zero_score_ids.append(q["id"])
        classified.append((q, topic_id, score))

    # Compute logicalOrder sorted by topicId then original id
    sorted_for_logic = sorted(classified, key=lambda item: (
        int(item[1].split(".")[0]),
        int(item[1].split(".")[1]),
        item[0]["id"],
    ))
    logical_order_map = {item[0]["id"]: idx for idx, item in enumerate(sorted_for_logic, start=1)}

    dataset = []
    for q, topic_id, _ in classified:
        t_info = TOPIC_INFO[topic_id]
        ch = t_info["chapter"]
        ch_title = CHAPTER_INFO[ch]
        correct_ids = q["correctAnswers"]
        correct_texts = [opt["text"] for opt in q["options"] if opt["id"] in correct_ids]

        if len(correct_ids) > 1:
            ans_str = ", ".join(correct_ids)
            joined_texts = " | ".join(f"{cid}) {ctxt}" for cid, ctxt in zip(correct_ids, correct_texts))
            explanation = (
                f"Các đáp án đúng là: {ans_str} ({joined_texts}). "
                f"Chủ đề: {t_info['title']} — {t_info['desc']}"
            )
        else:
            ans_str = correct_ids[0]
            explanation = (
                f"Đáp án đúng là: {ans_str} ({correct_texts[0]}). "
                f"Chủ đề: {t_info['title']} — {t_info['desc']}"
            )

        dataset.append({
            "id": q["id"],
            "question": q["question"],
            "options": q["options"],
            "correctAnswers": correct_ids,
            "chapter": ch,
            "chapterTitle": ch_title,
            "topicId": topic_id,
            "topicTitle": t_info["title"],
            "pageReference": f"Câu {q['id']} · Ôn tập ITE302c",
            "textbook": SOURCE_TITLE,
            "explanation": explanation,
            "extraNotes": [],
            "logicalOrder": logical_order_map[q["id"]],
            "isDaiHoi": False,
        })

    return dataset, zero_score_ids


if __name__ == "__main__":
    dataset, zero_ids = build_dataset()
    serialized = json.dumps(dataset, ensure_ascii=False, indent=2) + "\n"
    for out_path in [ROOT / "ite302c_dataset.json", ROOT / "quiz-app/src/data/ite302c_questions.json"]:
        out_path.write_text(serialized, encoding="utf-8")
        print(f"Saved {len(dataset)} questions -> {out_path.relative_to(ROOT)}")

    print(f"Zero-score fallback IDs ({len(zero_ids)}): {zero_ids}")
    ch_counts = Counter(q["chapter"] for q in dataset)
    t_counts = Counter(q["topicId"] for q in dataset)
    print("\nChapter distribution:")
    for ch in sorted(ch_counts):
        print(f"  Ch {ch}: {ch_counts[ch]} câu — {CHAPTER_INFO[ch]}")
    print("\nTopic distribution:")
    for tid in sorted(t_counts, key=lambda x: (int(x.split('.')[0]), int(x.split('.')[1]))):
        print(f"  {tid}: {t_counts[tid]} câu — {TOPIC_INFO[tid]['title']}")
