"""Import the 144 PRM393 questions and answer keys without changing their content."""

import argparse
import json
import re
from collections import Counter
from pathlib import Path
from xml.etree import ElementTree as ET
from zipfile import ZipFile


ROOT = Path(__file__).resolve().parent
SOURCE_TITLE = "Tài liệu ôn tập PRM393 – Mobile Programming (Source FA26)"
CHAPTERS = {
    1: "Nhóm 1: Tổng quan Flutter, công cụ và Dart",
    2: "Nhóm 2: Widgets, giao diện và điều hướng",
    3: "Nhóm 3: Biểu mẫu và quản lý trạng thái",
    4: "Nhóm 4: REST API và xác thực",
    5: "Nhóm 5: Lưu trữ dữ liệu và kiến trúc ứng dụng",
    6: "Nhóm 6: Animation và tối ưu hiệu năng",
    7: "Nhóm 7: Kiểm thử và triển khai",
}

# Study groups assigned to source question numbers, independent of answer wording.
# These groups organize revision; they do not assert chapter/page numbers in the DOCX.
TOPICS = {
    "1.1": ("Tổng quan Flutter và phát triển đa nền tảng", [34, 58, 97, 113, 114, 129, 140]),
    "1.2": ("Flutter SDK, môi trường và quy trình phát triển", [54, 59, 61, 121, 132]),
    "1.3": ("Ngôn ngữ Dart, OOP, collections và bất đồng bộ", [16, 37, 38, 49, 50, 53, 56, 80, 104, 107, 118, 135, 143]),
    "2.1": ("Widget tree, vòng đời và giao diện phản ứng", [28, 69, 90, 99, 117, 123, 124, 125, 130, 131, 133]),
    "2.2": ("Bố cục, themes, cuộn và slivers", [3, 18, 27, 33, 35, 63, 70, 81, 89, 95, 108, 119]),
    "2.3": ("Navigator, routes và truyền dữ liệu giữa màn hình", [19, 106, 115, 139, 144]),
    "3.1": ("Forms, nhập liệu và validation", [6, 7, 40, 64, 72, 76, 120]),
    "3.2": ("setState, Provider và phạm vi trạng thái", [8, 9, 41, 51, 91, 116, 127, 136]),
    "3.3": ("BLoC, Cubit, events, states và streams", [30, 42, 44, 45, 46, 68, 85, 101, 109]),
    "4.1": ("HTTP, REST, API và mô hình dữ liệu", [1, 2, 10, 14, 32, 60, 75, 92, 93, 96, 110, 122]),
    "4.2": ("Đăng nhập, tokens và kiểm soát truy cập", [23, 43, 73, 77, 78, 82, 105, 112, 126]),
    "5.1": ("SharedPreferences, Hive, SQLite và lưu trữ cục bộ", [5, 11, 12, 36, 55, 66, 100, 103, 138]),
    "5.2": ("Kiến trúc ứng dụng và Repository pattern", [13, 79, 98, 128]),
    "6.1": ("Implicit animation, Tween, curves và controllers", [17, 22, 26, 31, 52, 65, 67, 71, 87]),
    "6.2": ("Rebuilds, rendering và công cụ đo hiệu năng", [4, 25, 29, 47, 57, 62, 88, 137, 141]),
    "7.1": ("Unit, widget, integration và golden tests", [15, 21, 24, 39, 83, 86, 94, 102, 134]),
    "7.2": ("Release builds, bảo mật triển khai và Git", [20, 48, 74, 84, 111, 142]),
}


def read_questions(source):
    namespace = {"w": "http://schemas.openxmlformats.org/wordprocessingml/2006/main"}
    with ZipFile(source) as archive:
        document = ET.fromstring(archive.read("word/document.xml"))
    questions = []
    current = None
    for paragraph in document.findall(".//w:p", namespace):
        line = "".join(node.text or "" for node in paragraph.findall(".//w:t", namespace)).strip()
        if not line:
            continue
        heading = re.fullmatch(r"Câu hỏi (\d+):\s*(.+)", line)
        if heading:
            current = {"id": int(heading[1]), "question": heading[2], "options": []}
            questions.append(current)
            continue
        if current is None:
            continue  # Document title and source subtitle precede the questions.
        option = re.fullmatch(r"([A-D])\.\s*(.+)", line)
        answer = re.fullmatch(r"Đáp án:\s*([A-D])\.\s*(.+)", line)
        if option:
            current["options"].append({"id": option[1], "text": option[2]})
        elif answer:
            if "correctAnswers" in current:
                raise ValueError(f"Duplicate answer key for question {current['id']}")
            current["correctAnswers"] = [answer[1]]
            current["answerText"] = answer[2]
        else:
            raise ValueError(f"Unexpected content in question {current['id']}: {line}")

    if [question["id"] for question in questions] != list(range(1, 145)):
        raise ValueError("Expected exactly 144 consecutive source question IDs")
    for question in questions:
        if [option["id"] for option in question["options"]] != list("ABCD"):
            raise ValueError(f"Expected options A–D for question {question['id']}")
        if "correctAnswers" not in question:
            raise ValueError(f"Missing answer for question {question['id']}")
        expected = next(option["text"] for option in question["options"] if option["id"] == question["correctAnswers"][0])
        if question["answerText"] != expected:
            raise ValueError(f"Answer text does not match option for question {question['id']}")
    return questions


def build_dataset(source):
    assigned_ids = [qid for _, ids in TOPICS.values() for qid in ids]
    if Counter(assigned_ids) != Counter(range(1, 145)):
        raise ValueError("Every source question must belong to exactly one study topic")
    topic_by_id = {qid: topic for topic, (_, ids) in TOPICS.items() for qid in ids}
    logical_order = {qid: order for order, qid in enumerate(assigned_ids, start=1)}
    dataset = []
    for question in read_questions(source):
        qid = question["id"]
        topic_id = topic_by_id[qid]
        chapter = int(topic_id.split(".")[0])
        answer_text = question.pop("answerText")
        dataset.append({
            **question,
            "chapter": chapter,
            "chapterTitle": CHAPTERS[chapter],
            "topicId": topic_id,
            "topicTitle": f"{topic_id}. {TOPICS[topic_id][0]}",
            "logicalOrder": logical_order[qid],
            "pageReference": f"Câu gốc {qid} · FA26",
            "textbook": SOURCE_TITLE,
            "explanation": f"Đáp án theo tài liệu ôn tập PRM393 (Source FA26), câu {qid}: {question['correctAnswers'][0]}. {answer_text}",
            "extraNotes": [],
        })
    return dataset


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", nargs="?", type=Path, default=ROOT / "PRM393_144.docx")
    args = parser.parse_args()
    dataset = build_dataset(args.source)
    serialized = json.dumps(dataset, ensure_ascii=False, indent=2) + "\n"
    for target in [ROOT / "prm393_dataset.json", ROOT / "quiz-app/src/data/prm393_questions.json"]:
        target.write_text(serialized, encoding="utf-8")
        print(f"Saved {len(dataset)} questions to {target.relative_to(ROOT)}")
    print("Study groups:", dict(sorted(Counter(question["chapter"] for question in dataset).items())))


if __name__ == "__main__":
    main()
