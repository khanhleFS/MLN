import docx
import re
import json

doc = docx.Document('Cau_Hoi_Va_Dap_An_Mach_Dien_Tu_Full_1_152.docx')

parsed_raw = []
for idx, tbl in enumerate(doc.tables):
    text = '\n'.join([p.text.strip() for row in tbl.rows for c in row.cells for p in c.paragraphs if p.text.strip()])
    lines = [l.strip() for l in text.split('\n') if l.strip()]
    m_q = re.match(r'^(?:Question|Câu)\s+(\d+)\s*[:.]\s*(.*)', lines[0], re.I)
    qid = int(m_q.group(1))
    q_text = m_q.group(2).strip()
    
    options = []
    ans_line = None
    question_extra = []
    
    for l in lines[1:]:
        m_ans = re.match(r'^(?:=>\s*)?(?:Đáp án|ĐÁP ÁN|Answer)\s*(?:đúng)?\s*[:.]\s*(.*)', l, re.I)
        m_opt = re.match(r'^([a-hA-H])\.\s*(.*)', l)
        if m_ans:
            ans_line = m_ans.group(1).strip()
        elif m_opt:
            options.append({'id': m_opt.group(1).upper(), 'text': m_opt.group(2).strip()})
        else:
            if not options and not ans_line:
                question_extra.append(l)
                
    if question_extra:
        q_text += ' ' + ' '.join(question_extra)
        
    m_let = re.match(r'^([a-hA-H])(?:\.|\s|$)', ans_line)
    correct_letter = m_let.group(1).upper()
    
    parsed_raw.append({
        'id': qid,
        'question': q_text,
        'options': options,
        'correctAnswers': [correct_letter],
        'ans_raw': ans_line
    })

CHAPTER_INFO = {
    1: {
        "title": "Chương 1: Phần tử & Định luật mạch cơ bản (Basic Circuit Laws & Elements)",
        "short": "Chương 1",
        "pages": "Trang 1 – 45"
    },
    2: {
        "title": "Chương 2: Vật lý bán dẫn & Mô hình MOSFET (Semiconductor Devices & MOSFET Modeling)",
        "short": "Chương 2",
        "pages": "Trang 46 – 110"
    },
    3: {
        "title": "Chương 3: Mạch khuếch đại cơ bản & Ghép Cascode (Single-Stage & Cascode Amplifiers)",
        "short": "Chương 3",
        "pages": "Trang 111 – 175"
    },
    4: {
        "title": "Chương 4: Khuếch đại vi sai & Op-Amp hai tầng (Differential Stages & Op-Amps)",
        "short": "Chương 4",
        "pages": "Trang 176 – 240"
    },
    5: {
        "title": "Chương 5: Đáp ứng tần số, Phản hồi & Ổn định (Frequency Response & Stability)",
        "short": "Chương 5",
        "pages": "Trang 241 – 310"
    },
    6: {
        "title": "Chương 6: Mạch phân cực, Điện áp chuẩn & Mô phỏng SPICE (Biasing, References & Simulation)",
        "short": "Chương 6",
        "pages": "Trang 311 – 360"
    }
}

TOPIC_INFO = {
    "1.1": {
        "chapter": 1,
        "title": "1.1. Các phần tử nguồn, điện trở, tụ điện & KCL/KVL",
        "pages": "Trang 1 – 25",
        "desc": "Định luật dòng điện Kirchhoff (KCL), định luật điện áp Kirchhoff (KVL), nguồn độc lập, nguồn phụ thuộc và ghép nối phần tử R, L, C."
    },
    "1.2": {
        "chapter": 1,
        "title": "1.2. Mạch tín hiệu xoay chiều, định lý Thévenin/Norton & Đổi đơn vị",
        "pages": "Trang 26 – 45",
        "desc": "Tín hiệu hình sin trong miền thời gian, thông số tần số góc omega, biên độ, định lý tương đương Thévenin/Norton và đáp ứng quá độ đơn giản."
    },
    "2.1": {
        "chapter": 2,
        "title": "2.1. Vật lý bán dẫn, tiếp giáp P-N & Diode",
        "pages": "Trang 46 – 70",
        "desc": "Vật liệu bán dẫn pha tạp Si loại N/P, hạt dẫn đa số, tiếp giáp P-N phân cực thuận/nghịch, phương trình dòng Shockley của Diode và định luật Moore."
    },
    "2.2": {
        "chapter": 2,
        "title": "2.2. Vùng hoạt động & Mô hình Shichman-Hodges của MOSFET",
        "pages": "Trang 71 – 90",
        "desc": "Cấu trúc NMOS/PMOS, điện áp ngưỡng Vt, điện áp quá động Vov, vùng ngắt (Cutoff), vùng tuyến tính (Triode) và vùng bão hòa (Saturation)."
    },
    "2.3": {
        "chapter": 2,
        "title": "2.3. Mô hình tín hiệu nhỏ MOSFET (gm, gds, gmb, ro)",
        "pages": "Trang 91 – 110",
        "desc": "Các tham số tín hiệu nhỏ: độ hỗ dẫn gm, dẫn nạp đầu ra gds = 1/ro, hiệu ứng điều chế độ dài kênh lambda và hiệu ứng thân gmb."
    },
    "3.1": {
        "chapter": 3,
        "title": "3.1. Tầng khuếch đại cực nguồn chung (Common-Source Stage)",
        "pages": "Trang 111 – 135",
        "desc": "Mạch Common-Source (CS) với tải điện trở và tải tích cực (diode-connected, current source), hệ số khuếch đại điện áp Av = -gm*Rout và trở kháng vào/ra."
    },
    "3.2": {
        "chapter": 3,
        "title": "3.2. Tầng cực máng chung (Source Follower) & Cực cổng chung (Common-Gate)",
        "pages": "Trang 136 – 155",
        "desc": "Mạch Common-Drain / Source Follower (CD) làm bộ đệm điện áp, hệ số khuếch đại Av xấp xỉ 1 và mạch Common-Gate (CG) làm bộ đệm dòng điện trở kháng vào thấp."
    },
    "3.3": {
        "chapter": 3,
        "title": "3.3. Tầng khuếch đại Cascode & Trở kháng ra cao",
        "pages": "Trang 156 – 175",
        "desc": "Cấu trúc Cascode tăng trở kháng ra rout xấp xỉ gm*ro^2, triệt tiêu hiệu ứng Miller của Cgd và giới hạn biên độ điện áp (voltage headroom)."
    },
    "4.1": {
        "chapter": 4,
        "title": "4.1. Cặp vi sai đối xứng (Differential Pairs)",
        "pages": "Trang 176 – 205",
        "desc": "Cặp vi sai MOS với nguồn đuôi (tail current), hệ số khuếch đại vi sai (differential gain), hệ số triệt tín hiệu đồng pha (CMRR) và dải điện áp vào đồng pha (ICMR)."
    },
    "4.2": {
        "chapter": 4,
        "title": "4.2. Khuếch đại thuật toán hai tầng (Two-Stage Op-Amp)",
        "pages": "Trang 206 – 240",
        "desc": "Cấu trúc Op-Amp hai tầng (tầng vi sai ghép tầng CS), độ lợi DC tổng, tụ bù Miller Cc, cực chủ đạo (dominant pole) và tốc độ tăng điện áp (Slew Rate)."
    },
    "5.1": {
        "chapter": 5,
        "title": "5.1. Đáp ứng tần số & Bù cực Miller (Frequency Response & Pole Splitting)",
        "pages": "Trang 241 – 275",
        "desc": "Biểu đồ Bode, băng thông độ lợi đơn vị (GBW), hiện tượng tách cực (pole splitting) qua tụ Miller và điểm không nửa mặt phẳng phải (RHP Zero gm/Cc)."
    },
    "5.2": {
        "chapter": 5,
        "title": "5.2. Mạch hồi tiếp, Tiêu chuẩn ổn định & Độ dự trữ pha (Feedback & Stability)",
        "pages": "Trang 276 – 310",
        "desc": "Hệ thống hồi tiếp âm, hàm truyền vòng hở (Loop Gain), độ dự trữ pha (Phase Margin), độ dự trữ biên (Gain Margin), tiêu chuẩn Barkhausen và đáp ứng quá độ bước."
    },
    "6.1": {
        "chapter": 6,
        "title": "6.1. Mạch gương dòng điện & Mạch phân cực (Current Mirrors & Biasing)",
        "pages": "Trang 311 – 335",
        "desc": "Gương dòng điện cơ bản, gương dòng Cascode, phân cực độc lập với nguồn cấp (supply-independent biasing) và mạch tự phân cực khởi động."
    },
    "6.2": {
        "chapter": 6,
        "title": "6.2. Mạch chuẩn điện áp Bandgap & Mô phỏng SPICE (Bandgap & SPICE)",
        "pages": "Trang 336 – 360",
        "desc": "Điện áp chuẩn Bandgap bù nhiệt (PTAT + CTAT), tham số BSIM công nghệ, phân tích điểm làm việc tĩnh DC (.op), AC (.ac) và quá độ (.tran) trên LTspice."
    }
}

def classify_question(q):
    qid = q['id']
    text = (q['question'] + ' ' + ' '.join(o['text'] for o in q['options'])).lower()
    
    if qid in [108, 51]: return "2.1"
    if qid in [70, 107]: return "1.2"
    if qid in [48]: return "1.1"
    if qid in [36]: return "3.1"
    if qid in [99]: return "6.2"
    if qid in [106]: return "2.2"
    if qid in [34]: return "6.2"
    if qid in [6, 90]: return "4.1"
    if qid in [10]: return "5.1"
    if qid in [49]: return "4.2"
    if qid in [24, 61, 85, 140]: return "2.1"
    if qid in [143]: return "6.2"
        
    if any(k in text for k in ['bandgap', 'ptat', 'ctat', 'vref', 'ltspice', 'bsim', '.op', '.ac', '.tran', 'spice analysis']):
        return "6.2"
    if any(k in text for k in ['current mirror', 'bias circuit', 'mirror ratio', 'scaling ratio k', 'reference current', 'tail current source', 'bias revision']):
        return "6.1"
    if any(k in text for k in ['phase margin', 'gain margin', 'stability', 'asymptotic stability', 'bode', 'crossover', 'barkhausen', 'damping', 'step response', 'oscillat', 'left-half-plane', 'feedback factor', 'loop phase']):
        return "5.2"
    if any(k in text for k in ['pole splitting', 'dominant pole', 'miller compensation', 'miller capacitor', 'rhp zero', 'right-half-plane zero', 'gm2/cc', 'unity-gain crossover', 'high-frequency magnitude slope', 'low-pass filter', 'bandwidth']):
        return "5.1"
    if any(k in text for k in ['two-stage', 'op-amp', 'opamp', 'slew rate', 'miller-compensated', 'compensation capacitor']):
        return "4.2"
    if any(k in text for k in ['differential pair', 'vicm', 'vid', 'cmrr', 'common-mode', 'differential input', 'differential output', 'tail current']):
        return "4.1"
    if any(k in text for k in ['cascode', 'cascode branch', 'telescopic', 'folded-cascode']):
        return "3.3"
    if any(k in text for k in ['source follower', 'common-drain', 'common-gate', 'source-follower', 'cg stage', 'cd stage']):
        return "3.2"
    if any(k in text for k in ['common-source', 'cs stage', 'effective drain resistance', 'gain stage', 'active load', 'small-signal gain', 'voltage gain', 'drain resistance']):
        return "3.1"
    if any(k in text for k in ['small-signal', 'gds', 'gmb', 'transconductance', 'gm =', 'output resistance ro', 'channel-length modulation', 'lambda =', 'early voltage']):
        return "2.3"
    if any(k in text for k in ['shichman-hodges', 'vgs', 'vds', 'vov', 'overdrive', 'threshold voltage', 'saturation', 'triode', 'cutoff', 'w/l', 'drain current', 'cmos', 'pmos', 'nmos', 'subthreshold']):
        return "2.2"
    if any(k in text for k in ['diode', 'silicon', 'semiconductor', 'p-n', 'carrier', 'majority', 'minority', 'moore']):
        return "2.1"
    if any(k in text for k in ['thevenin', 'norton', 'sinusoidal', 'ac signal', 'superposition', 'decibel', 'db']):
        return "1.2"
    if any(k in text for k in ['kirchhoff', 'kcl', 'kvl', 'voltage source', 'current source', 'resistor', 'capacitor', 'parallel', 'series', 'equivalent resistance', 'equivalent capacitance', 'load resistance']):
        return "1.1"
        
    return "2.2"

# Build questions dataset
dataset = []

for q in parsed_raw:
    qid = q['id']
    topic_id = classify_question(q)
    ch = TOPIC_INFO[topic_id]['chapter']
    t_info = TOPIC_INFO[topic_id]
    ch_info = CHAPTER_INFO[ch]
    
    correct_key = q['correctAnswers'][0]
    opt_matched = next((o['text'] for o in q['options'] if o['id'] == correct_key), "")
    
    explanation = f"Đáp án đúng là: {correct_key} ({opt_matched}). "
    explanation += f"Căn cứ lý luận: Theo Giáo trình Mạch Điện Tử & Thiết Kế Vi Mạch Tương Tự (Analog IC Design), {t_info['title']} ({t_info['pages']}), {t_info['desc']}"
    
    item = {
        'id': qid,
        'question': q['question'],
        'options': q['options'],
        'correctAnswers': q['correctAnswers'],
        'chapter': ch,
        'chapterTitle': ch_info['title'],
        'topicId': topic_id,
        'topicTitle': t_info['title'],
        'pageReference': t_info['pages'],
        'textbook': "Giáo trình Mạch Điện Tử & Thiết Kế Vi Mạch Tương Tự (Design of Analog CMOS Integrated Circuits - B. Razavi)",
        'explanation': explanation,
        'extraNotes': []
    }
    dataset.append(item)

# Save to root mdt_dataset.json
with open('mdt_dataset.json', 'w', encoding='utf-8') as f:
    json.dump(dataset, f, ensure_ascii=False, indent=2)

# Save to quiz-app/src/data/mdt_questions.json
with open('quiz-app/src/data/mdt_questions.json', 'w', encoding='utf-8') as f:
    json.dump(dataset, f, ensure_ascii=False, indent=2)

print(f"Generated {len(dataset)} questions successfully!")
print("Saved to mdt_dataset.json and quiz-app/src/data/mdt_questions.json")

