# Báo cáo OCR, Cross-Map & Kiểm tra Toàn vẹn Dữ liệu HCM202

- **Tổng số bản ghi OCR**: 631 câu (10 đề × 60 ảnh + 31 câu từ `su26/3/text.txt`)
- **Số cụm câu hỏi duy nhất (Unique clusters)**: 388 câu (Resolved: 358, Conflict: 4, Missing: 26)
- **Thiếu đáp án ban đầu**: 62 câu
- **Đã tự động map đáp án từ đề khác (theo nội dung phương án)**: 36 câu
- **Còn thiếu đáp án sau cross-map**: 26 câu
- **Xung đột đáp án giữa các đề (Cross-exam)**: 4 cụm
- **Xung đột trong comments (Intra-image)**: 29 bản ghi

## 1. Thống kê theo từng đề (sắp theo Năm & Kỳ)

| Năm | Kỳ | examId | Tên đề | Tổng | Đáp án gốc (Label/Comments) | Comment lệch | Thiếu gốc | Auto-mapped (Exact/Fuzzy) | Option mismatch | Còn thiếu | Xung đột chéo |
| :---: | :---: | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| 2025 | SP25 | `sp25_1` | HCM202 - SP25 - FE | 60 | 60 (0L/58C) | 2 | 0 | 0 (0/0) | 0 | 0 | 1 |
| 2025 | SU25 | `su25_1` | HCM202 - SU25 - B5 - FE | 60 | 60 (0L/54C) | 6 | 0 | 0 (0/0) | 0 | 0 | 1 |
| 2025 | SU25 | `su25_2` | HCM202 - SU25 - FE | 60 | 60 (0L/53C) | 7 | 0 | 0 (0/0) | 0 | 0 | 3 |
| 2025 | FA25 | `fa25_1` | HCM202 - FA25 - FE | 60 | 60 (0L/56C) | 4 | 0 | 0 (0/0) | 0 | 0 | 1 |
| 2026 | SP26 | `sp26_1` | HCM202 SP26 B5 FE | 60 | 60 (0L/58C) | 2 | 0 | 0 (0/0) | 0 | 0 | 0 |
| 2026 | SU26 | `su26_1` | HCM202 - SU26 - FE - RE | 60 | 60 (0L/58C) | 2 | 0 | 0 (0/0) | 0 | 0 | 1 |
| 2026 | SU26 | `su26_2` | HCM202 - SU26 - C1FE | 60 | 59 (0L/54C) | 5 | 1 | 1 (1/0) | 0 | 0 | 2 |
| 2026 | SU26 | `su26_3` | HCM202 - SU26 - Text (Partial) | 31 | 0 (0L/0C) | 0 | 31 | 21 (18/3) | 0 | 10 | 0 |
| 2026 | SU26 | `su26_b5` | HCM202 - SU26 - B5 - FE | 60 | 60 (0L/59C) | 1 | 0 | 0 (0/0) | 0 | 0 | 1 |
| 2026 | FA26 | `fa26_1` | HCM202_FA26_RE_412047 | 60 | 30 (0L/30C) | 0 | 30 | 14 (14/0) | 0 | 16 | 0 |
| 2026 | FA26 | `fa26_2` | HCM202_FA26_C2_FE_146761 | 60 | 60 (60L/0C) | 0 | 0 | 0 (0/0) | 0 | 0 | 3 |

## 2. Ma trận trùng lặp giữa các đề (số cụm câu hỏi chung)

| examId | `sp25_1` | `su25_1` | `su25_2` | `fa25_1` | `sp26_1` | `su26_1` | `su26_2` | `su26_3` | `su26_b5` | `fa26_1` | `fa26_2` |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `sp25_1` | 60 | 6 | 9 | 9 | 7 | 5 | 10 | 4 | 7 | 5 | 6 |
| `su25_1` | 6 | 60 | 8 | 9 | 11 | 13 | 9 | 0 | 5 | 6 | 12 |
| `su25_2` | 9 | 8 | 59 | 4 | 6 | 7 | 6 | 5 | 8 | 8 | 13 |
| `fa25_1` | 9 | 9 | 4 | 60 | 6 | 13 | 5 | 3 | 7 | 9 | 8 |
| `sp26_1` | 7 | 11 | 6 | 6 | 60 | 0 | 0 | 0 | 1 | 6 | 6 |
| `su26_1` | 5 | 13 | 7 | 13 | 0 | 60 | 0 | 0 | 0 | 7 | 12 |
| `su26_2` | 10 | 9 | 6 | 5 | 0 | 0 | 60 | 10 | 0 | 7 | 8 |
| `su26_3` | 4 | 0 | 5 | 3 | 0 | 0 | 10 | 31 | 7 | 4 | 2 |
| `su26_b5` | 7 | 5 | 8 | 7 | 1 | 0 | 0 | 7 | 60 | 6 | 6 |
| `fa26_1` | 5 | 6 | 8 | 9 | 6 | 7 | 7 | 4 | 6 | 60 | 1 |
| `fa26_2` | 6 | 12 | 13 | 8 | 6 | 12 | 8 | 2 | 6 | 1 | 60 |

## 3. Câu hỏi CÒN THIẾU đáp án sau cross-map (26 câu)

- **su26_3#Q17** (`text.txt`, `no_answered_sibling`): Lựa chọn nào là đúng nhất theo tư tưởng Hồ Chí Minh, động lực của chủ nghĩa xã hội gồm:
  - A. Động lực tinh thần và bên ngoài
  - B. Động lực vật chất và bên trong
  - C. Động lực vật chất và tinh thần, nội sinh và ngoại sinh
  - D. Động lực tinh thần và nội sinh
- **su26_3#Q31** (`text.txt`, `no_answered_sibling`): Lực lượng làm nền tảng cho khối đại đoàn kết dân tộc theo tư tưởng Hồ Chí Minh là gì?
  - A. Công nhân
  - B. Công nhân, nông dân
  - C. Học trò, nhà buôn
  - D. Công nhân, nông dân, lao động trí óc
- **su26_3#Q32** (`text.txt`, `no_answered_sibling`): Hồ Chí Minh cho rằng đoàn kết toàn dân để làm gì?
  - A. Phục vụ nhân dân
  - B. Phục vụ cách mạng
  - C. Phục vụ tổ quốc
  - D. Phục vụ xã hội
- **su26_3#Q34** (`text.txt`, `no_answered_sibling`): Nội dung lớn trong xây dựng nguyên tắc đoàn kết quốc tế của Hồ Chí Minh là gì?
  - A. Đoàn kết trên cơ sở thống nhất mục tiêu, và lợi ích chính trị, có tình
  - B. Đoàn kết trên cơ sở dân chủ
  - C. Hợp tác quốc tế trên cơ sở có tính toàn vẹn lãnh thổ
  - D. Kết hợp sức mạnh dân tộc và sức mạnh thời đại
- **su26_3#Q36** (`text.txt`, `no_answered_sibling`): Hồ Chí Minh nhấn mạnh mục đích của Đảng Lao động Việt Nam là:
  - A. Liên kết toàn dân, chống giặc ngoại xâm
  - B. Đoàn kết đoàn kết đại đoàn kết
  - C. Đoàn kết toàn dân, phụng sự tổ quốc
  - D. Đoàn kết dân tộc, phụng sự tổ quốc
- **su26_3#Q52** (`text.txt`, `no_answered_sibling`): Hãy chọn phương án đúng nhất: Hồ Chí Minh luôn nhấn mạnh việc: thực hành dân chủ, mà trước hết là dân chủ:
  - A. Trong nhân dân
  - B. Trong nội bộ Đảng
  - C. Trong Nhà nước
  - D. Trong giai cấp công nhân
- **su26_3#Q54** (`text.txt`, `no_answered_sibling`): Trong Tư tưởng Hồ Chí Minh nhà nước thượng tôn pháp luật quản lý đất nước bằng:
  - A. Hiến pháp và Pháp luật
  - B. Pháp luật
  - C. Hiến pháp
  - D. Quốc hội
- **su26_3#Q55** (`text.txt`, `no_answered_sibling`): Theo Hồ Chí Minh, văn hóa phải sửa đổi được những thói xấu nào?
  - A. Tham nhũng
  - B. Lười biếng
  - C. Phù hoa, xa xỉ
  - D. Tâm lý tiểu nông
- **su26_3#Q58** (`text.txt`, `no_answered_sibling`): Đâu là một trong những chuẩn mực đạo đức cách mạng trong tư tưởng Hồ Chí Minh?
  - A. Trung với vua, hiếu với cha mẹ
  - B. Trung với nước, hiếu với dân
  - C. Trung thành với mẫu quốc
  - D. Nêu cao chủ nghĩa cá nhân
- **su26_3#Q59** (`text.txt`, `no_answered_sibling`): Lựa chọn cụm từ đúng điền vào chỗ trống: "Hồ Chí Minh cho rằng, đối với các dân tộc phương Đông......, thể hiện đúng đạo đức cách mạng của mình, mỗi con người có vai trò vô cùng......"
  - A. Giàu tình cảm, trọng đòi yêu, quan trọng
  - B. Giàu tình cảm, trọng tình nghĩa, quan trọng
  - C. Giàu tình cảm, trọng tình nghĩa, ý nghĩa
  - D. Giàu cảm xúc, trọng tình nghĩa, ý nghĩa
- **fa26_1#Q33** (`Screenshot 2026-12-04 130634.png`, `no_answered_sibling`): Tư tưởng Hồ Chí Minh hình thành trên cơ sở nào?
  - A. Vận dụng và phát triển sáng tạo chủ nghĩa Mác- Lênin
  - B. Tiếp thu toàn bộ chủ nghĩa Mác-Lênin
  - C. Tiếp thu một bộ phận của chủ nghĩa Mác-Lênin
  - D. Vận dụng hoàn toàn chủ nghĩa Mác - Lênin vào hoàn cảnh của Việt Nam
- **fa26_1#Q34** (`Screenshot 2026-12-04 130647.png`, `no_answered_sibling`): Hồ Chí Minh coi lý luận là gì?
  - A. Nền tảng của xã hội Việt Nam
  - B. Một hệ tư tưởng tiến bộ
  - C. Hệ thống học thuyết của Mác - Ăngghen và nền tảng lý thuyết vô sản
  - D. Đem thực tế trong lịch sử, trong kinh nghiệm, trong các cuộc đấu tranh để xem xét, so sánh và thành kết luận
- **fa26_1#Q35** (`Screenshot 2026-12-04 130651.png`, `no_answered_sibling`): Khái niệm: “Tư tưởng Hồ Chí Minh là một hệ thống quan điểm toàn diện và sâu sắc về những vấn đề cơ bản của cách mạng Việt Nam, kết quả sự vận dụng sáng tạo và phát triển chủ nghĩa Mác - Lênin vào điều kiện cụ thể của nước ta, kế thừa và phát triển các giá trị truyền thống tốt đẹp của dân tộc, tiếp thu tinh hoa văn hóa của nhân loại; là tài sản tinh thần vô cùng to lớn và quý giá của Đảng và dân tộc ta, mãi mãi soi đường cho sự nghiệp cách mạng của nhân dân ta giành thắng lợi” được đề cập ở Đại hội nào?
  - A. Đại hội X
  - B. Đại hội XI
  - C. Đại hội XII
  - D. Đại hội XIII
- **fa26_1#Q38** (`Screenshot 2026-12-04 130703.png`, `no_answered_sibling`): Trong tác phẩm Đường cách mệnh (Năm 1927) Hồ Chí Minh khẳng định: Cách mạng “Trước hết phải có ... , để trong thì vận động và tổ chức dân chúng, ngoài thì liên lạc với dân tộc bị áp bức và vô sản giai cấp mọi nơi. Đảng có vững cách mệnh mới thành công, cũng như người cầm lái có vững thuyền mới chạy”. Điền từ vào chỗ trống.
  - A. Đảng cách mệnh
  - B. Đảng Cộng sản
  - C. Đảng
  - D. Đảng Cộng sản Việt Nam
- **fa26_1#Q42** (`Screenshot 2026-12-04 130719.png`, `no_answered_sibling`): Cuộc Tổng tuyển cử được tiến hành thắng lợi với chế độ phổ thông đầu phiếu được diễn ra vào thời gian nào?
  - A. 1/6/1947
  - B. 1/6/1946
  - C. 6/1/1945
  - D. 6/1/1946
- **fa26_1#Q43** (`Screenshot 2026-12-04 130723.png`, `no_answered_sibling`): “Tôi mong rằng Đảng ta sẽ ra sức hoạt động, góp phần đắc lực khôi phục lại khối đoàn kết giữa các đảng anh em trên nền tảng chủ nghĩa Mác - Lê nin và ..., có lý có tình”. Đâu là cụm từ còn thiếu trong dấu [...]?
  - A. Chủ nghĩa quốc tế vô sản
  - B. Chủ nghĩa quốc tế của giai cấp công nhân
  - C. Chủ nghĩa quốc tế trong sáng
  - D. Tinh thần bốn phương vô sản đều là anh em
- **fa26_1#Q44** (`Screenshot 2026-12-04 130726.png`, `no_answered_sibling`): “Người cách mạng phải có ... làm nền tảng, mới hoàn thành được nhiệm vụ cách mạng vẻ vang”. Đâu là cụm từ còn thiếu trong dấu [...]?
  - A. Lý luận cách mạng
  - B. Tinh thần cách mạng
  - C. Nhiệt tình cách mạng
  - D. Đạo đức cách mạng
- **fa26_1#Q45** (`Screenshot 2026-12-04 130731.png`, `no_answered_sibling`): Theo Hồ Chí Minh: Con người có tính xã hội, là con người xã hội, thành viên của một cộng đồng xã hội. Được hiểu là?
  - A. Quan niệm của Hồ Chí Minh về con người.
  - B. Quan điểm của Hồ Chí Minh về vai trò của con người.
  - C. Quan điểm của Hồ Chí Minh về xây dựng con người.
  - D. Xây dựng và phát triển văn hóa con người.
- **fa26_1#Q46** (`Screenshot 2026-12-04 130736.png`, `no_answered_sibling`): Theo Hồ Chí Minh: Con người là động lực của cách mạng, con người là vốn quý nhất, động lực, nhân tố “...” của sự nghiệp cách mạng. Dấu “...” là phương án nào?
  - A. Quyết định thắng lợi.
  - B. Quan trọng thành công.
  - C. Chủ yếu quyết định.
  - D. Quyết định thành công.
- **fa26_1#Q47** (`Screenshot 2026-12-04 130739.png`, `no_answered_sibling`): Đâu không phải là nhận định về văn hóa của Hồ Chí Minh
  - A. “Dân ta phải biết sử ta, cho tường gốc tích nước nhà Việt Nam”
  - B. “Càng thấm nhuần chủ nghĩa Mác-Lênin càng phải coi trọng truyền thống tốt đẹp của cha ông”
  - C. “Mỗi dân tộc cần phải chăm lo đặc tính dân tộc mình trong nghệ thuật”
  - D. “Trị quốc, tất tiên tề kỳ gia”
- **fa26_1#Q48** (`Screenshot 2026-12-04 130744.png`, `no_answered_sibling`): Cả cuộc đời Hồ Chí Minh chú trọng đến những điều gì trong văn hóa?
  - A. Chống giặc dốt, phát triển văn hóa, nâng cao dân trí
  - B. Phát triển văn học nghệ thuật, mỗi nhà văn nhà thơ đều là một chiến sỹ
  - C. Phát triển tinh hoa văn hóa dân tộc
  - D. Tất cả phương án trên
- **fa26_1#Q49** (`Screenshot 2026-12-04 130747.png`, `no_answered_sibling`): Hồ Chí Minh thường xuyên chú trọng quan tâm giáo dục đạo đức, chăm lo rèn luyện đạo đức cho sinh viên. Người hằng mong muốn:
  - A. Thanh niên phải có đức có tài
  - B. Thanh niên phải có tâm có tài
  - C. Thanh niên phải có tài có đức
  - D. Thanh niên phải có cả đức tài và tâm
- **fa26_1#Q50** (`Screenshot 2026-12-04 130751.png`, `no_answered_sibling`): Xây dựng con người toàn diện thể hiện những khía cạnh nào dưới đây? (Chọn 3 phương án đúng)
  - A. Có ý thức làm chủ, tinh thần tập thể XHCN và tư tưởng mình vì mọi người.
  - B. Có lòng yêu nước nồng nàn, tinh thần quốc tế trong sáng.
  - C. Lấy gương người tốt, việc tốt hằng ngày để giáo dục lẫn nhau.
  - D. Có phương pháp làm việc khoa học, phong cách quần chúng, dân chủ, nêu gương.
- **fa26_1#Q52** (`Screenshot 2026-12-04 130757.png`, `no_answered_sibling`): “Suốt đời học tập đạo đức, tác phong của Người, bồi dưỡng phẩm chất cách mạng, không sợ gian khổ, không sợ hy sinh, rèn luyện mình thành những chiến sĩ trung thành với Đảng, với dân, xứng đáng là đồng chí, là học trò của Hồ Chủ tịch”. Lời khẳng định trên được nêu ra tại văn kiện nào?
  - A. Diễn văn của Ban chấp hành Trung ương Đảng tại Lễ kỷ niệm 30 năm thành lập Đảng Cộng sản Việt Nam
  - B. Điếu văn của Ban Chấp hành Trung ương Đảng tại Lễ truy điệu Chủ tịch Hồ Chí Minh
  - C. Diễn văn của Ban Chấp hành Trung ương Đảng tại Lễ mừng đất nước thống nhất
  - D. Diễn văn của Ban Chấp hành Trung ương Đảng tại Lễ kỷ niệm 100 năm ngày sinh Chủ tịch Hồ Chí Minh
- **fa26_1#Q53** (`Screenshot 2026-12-04 130804.png`, `no_answered_sibling`): Một trong những điều kiện để bảo đảm độc lập dân tộc gắn liền với chủ nghĩa xã hội. Chọn đáp án đúng nhất là phương án nào?
  - A. Kiên định mục tiêu và con đường cách mạng mà Hồ Chí Minh đã xác định.
  - B. Bảo đảm vai trò lãnh đạo tuyệt đối của Đảng Cộng sản trong suốt tiến trình cách mạng.
  - C. Củng cố, kiện toàn, phát huy sức mạnh và hiệu quả hoạt động của toàn bộ hệ thống chính trị.
  - D. Phát huy sức mạnh dân chủ xã hội chủ nghĩa.
- **fa26_1#Q56** (`Screenshot 2026-12-04 130813.png`, `no_answered_sibling`): Theo quan điểm của Hồ Chí Minh đối với một quốc gia, cần, kiệm, liêm, chính là thước đo sự giàu có về vật chất, vững mạnh về tinh thần. Quan điểm đó thể hiện điều gì?
  - A. Sự văn minh tiến bộ
  - B. Văn hóa cao
  - C. Truyền thống tốt đẹp
  - D. Văn hiến lâu đời

## 4. Xung đột đáp án giữa các đề (4 cụm)

- **C032**: Tư tưởng Hồ Chí Minh về cách mạng Việt Nam được hình thành về cơ bản trong thời kỳ nào?
  - Phương án: **"Từ 1920 đến 1930"** ← fa26_2#Q15 [B, official_label]; su26_2#Q12 [B, comments:B/B/B/B]
  - Phương án: **"Từ 1921 đến 1930"** ← sp25_1#Q32 [C, comments:C/C/C/C/C]
- **C104**: Trong tư tưởng Hồ Chí Minh, nền tảng của khối đại đoàn kết dân tộc là:
  - Phương án: **"Liên minh công-nông"** ← fa26_2#Q38 [A, official_label]
  - Phương án: **"Liên minh công-nông, lao động trí óc"** ← su26_2#Q42 [B, comments:B/B/B/B]; su25_2#Q48 [B, comments:B/B/B]; su25_1#Q50 [B, comments_conflict:B/C/B/B/C]
- **C125**: Trong tư tưởng Hồ Chí Minh về cách mạng Việt Nam được xem là gì?
  - Phương án: **"Một hệ thống quan điểm toàn diện và sâu sắc về cách mạng Việt Nam"** ← su26_1#Q1 [D, comments:D/D/D/D]; fa25_1#Q20 [D, comments:D/D]
  - Phương án: **"Một hệ thống các quan điểm sâu sắc về cách mạng Việt Nam"** ← su25_2#Q18 [D, comments_conflict:D/D/A]
- **C140**: Chọn phương án trả lời đúng với một trong những giai đoạn hình thành và phát triển tư tưởng Hồ Chí Minh?
  - Phương án: **"Từ năm 1911 - 1920: Thời kỳ hình thành tư tưởng yêu nước, chí hướng cứu nước"** ← fa26_2#Q13 [C, official_label]
  - Phương án: **"Từ năm 1921 - 1930: Thời kỳ hình thành cơ bản tư tưởng về con đường cách mạng Việt Nam"** ← su26_b5#Q4 [B, comments:B/B/B/B/B]; su25_2#Q37 [B, comments:B/B/B/B]

## 5. Xung đột trong Comments của từng ảnh (29 câu)

- **sp25_1#Q21** (`Screenshot 2026-12-04 151154.png`) — Chọn: `A` | Votes: `[A, B, A, A]` | Notes: Gốc đề chỉ có 3 phương án A, B, C; Comments split: 3x A vs 1x B
- **sp25_1#Q22** (`Screenshot 2026-12-04 151158.png`) — Chọn: `B` | Votes: `[C, B, B, A]` | Notes: Comments split: 2x B vs 1x C vs 1x A (plus 1 comment asking 'hả thế B hay C'; earlier comments collapsed)
- **su25_1#Q6** (`Screenshot 2026-12-04 145423.png`) — Chọn: `B` | Votes: `[B, A, B]` | Notes: Gốc đề chỉ có 3 phương án A, B, C. Comments split: 2x B (anhduc13092004, dfcxafa) vs 1x A (Minhiji)
- **su25_1#Q17** (`Screenshot 2026-12-04 145517.png`) — Chọn: `A,D` | Votes: `[A, D]` | Notes: Gốc đề lặp từ 'giữa giữa' ở phương án A. Comments split: 1x A (Hiee) vs 1x D (Truongwf)
- **su25_1#Q20** (`Screenshot 2026-12-04 145530.png`) — Chọn: `C` | Votes: `[C, D, C, C]` | Notes: Comments split: 3x C (Hiee, Anh Tuấn, kkkk) vs 1x D (ko donate)
- **su25_1#Q24** (`Screenshot 2026-12-04 145548.png`) — Chọn: `A` | Votes: `[A, D, A, A]` | Notes: Comments split: 3x A vs 1x D
- **su25_1#Q37** (`Screenshot 2026-12-04 145648.png`) — Chọn: `C` | Votes: `[A, C, C, C, C]` | Notes: Comments split: 4x C vs 1x A
- **su25_1#Q50** (`Screenshot 2026-12-04 145749.png`) — Chọn: `B` | Votes: `[B, C, B, B, C]` | Notes: Comments split: 3x B vs 2x C
- **su25_2#Q17** (`Screenshot 2026-12-04 150355.png`) — Chọn: `C` | Votes: `[A, C, C, A, C]` | Notes: Comments split: 3x C vs 2x A
- **su25_2#Q18** (`Screenshot 2026-12-04 150359.png`) — Chọn: `D` | Votes: `[D, D, A]` | Notes: Comments split: 2x D vs 1x A
- **su25_2#Q38** (`Screenshot 2026-12-04 150519.png`) — Chọn: `B` | Votes: `[B, B, A, B]` | Notes: Comments split: 3x B vs 1x A
- **su25_2#Q43** (`Screenshot 2026-12-04 150540.png`) — Chọn: `C` | Votes: `[B, C, C, C, C]` | Notes: Comments split: 4x C vs 1x B
- **su25_2#Q54** (`Screenshot 2026-12-04 150627.png`) — Chọn: `A,D` | Votes: `[A, D, A, D, B]` | Notes: Comments split (tied): 2x A vs 2x D vs 1x B
- **su25_2#Q59** (`Screenshot 2026-12-04 150650.png`) — Chọn: `A` | Votes: `[B, A, A, A]` | Notes: Comments split: 3x A vs 1x B
- **su25_2#Q60** (`Screenshot 2026-12-04 150655.png`) — Chọn: `A` | Votes: `[D, A, A, A, A]` | Notes: Comments split: 4x A vs 1x D
- **fa25_1#Q8** (`Screenshot 2026-12-04 140346.png`) — Chọn: `A` | Votes: `[A, C, A, A, A]` | Notes: Comments split: 4x A vs 1x C
- **fa25_1#Q29** (`Screenshot 2026-12-04 140641.png`) — Chọn: `A,B,C` | Votes: `[B, C, ABC, ABC, ABC]` | Notes: Comments split: 3x ABC vs 1x B, 1x C (older comments collapsed); image has no explicit Choose count label
- **fa25_1#Q53** (`Screenshot 2026-12-04 140843.png`) — Chọn: `C` | Votes: `[C, A, C, C, C]` | Notes: Comments split: 4x C vs 1x A
- **fa25_1#Q57** (`Screenshot 2026-12-04 140859.png`) — Chọn: `B` | Votes: `[B, D, B]` | Notes: Comments split: 2x B vs 1x D
- **sp26_1#Q26** (`Screenshot 2026-12-04 135946.png`) — Chọn: `A` | Votes: `[A, A, A, B, A]` | Notes: Comments split: 4x A vs 1x B
- **sp26_1#Q40** (`Screenshot 2026-12-04 140042.png`) — Chọn: `A` | Votes: `[A, A, D, A, D]` | Notes: Comments split: 3x A vs 2x D
- **su26_1#Q13** (`Screenshot 2026-12-04 134049.png`) — Chọn: `A` | Votes: `[C, A, A, A, A]` | Notes: Comments split: 4x A vs 1x C
- **su26_1#Q15** (`Screenshot 2026-12-04 134059.png`) — Chọn: `A` | Votes: `[A, A, A, A, C]` | Notes: Comments split: 4x A vs 1x C
- **su26_2#Q17** (`Screenshot 2026-12-04 134831.png`) — Chọn: `A` | Votes: `[A, A, C, A]` | Notes: Gốc đề chỉ có 3 phương án A, B, C; Comments split: 3x A vs 1x C
- **su26_2#Q24** (`Screenshot 2026-12-04 134913.png`) — Chọn: `C` | Votes: `[C, C, C, D, C]` | Notes: Comments split: 4x C vs 1x D (adrenaline ghi 'đảng cách mệnh : ...')
- **su26_2#Q35** (`Screenshot 2026-12-04 135024.png`) — Chọn: `B` | Votes: `[B, B, B, A, B]` | Notes: Gốc đề chỉ có 3 phương án A, B, C. Comments split: 4x B vs 1x A
- **su26_2#Q47** (`Screenshot 2026-12-04 135114.png`) — Chọn: `B` | Votes: `[B, B, B, B, A]` | Notes: Comments split: 4x B vs 1x A
- **su26_2#Q60** (`Screenshot 2026-12-04 135213.png`) — Chọn: `A` | Votes: `[A, A, A, C, A]` | Notes: Comments split: 4x A vs 1x C (adrenaline cites trường Dục Thanh)
- **su26_b5#Q25** (`Screenshot 2026-12-04 133517.png`) — Chọn: `A,B` | Votes: `[B, A, B, A]` | Notes: Comments split: 2x A vs 2x B (5th comment text cut off at bottom)

## 6. Bất thường cấu trúc

- **Câu chỉ có < 4 phương án**: 43 câu
  - sp25_1#Q6 (3 options): Gốc đề chỉ có 3 phương án A, B, C
  - sp25_1#Q9 (3 options): Gốc đề chỉ có 3 phương án A, B, C
  - sp25_1#Q13 (3 options): Gốc đề chỉ có 3 phương án A, B, C
  - sp25_1#Q21 (3 options): Gốc đề chỉ có 3 phương án A, B, C; Comments split: 3x A vs 1x B
  - sp25_1#Q28 (3 options): Gốc đề chỉ có 3 phương án A, B, C
  - sp25_1#Q41 (3 options): Gốc đề chỉ có 3 phương án A, B, C
  - sp25_1#Q42 (3 options): Gốc đề chỉ có 3 phương án A, B, C
  - sp25_1#Q43 (3 options): Gốc đề chỉ có 3 phương án A, B, C
  - sp25_1#Q59 (3 options): Gốc đề chỉ có 3 phương án A, B, C
  - su25_1#Q3 (3 options): Gốc đề chỉ có 3 phương án A, B, C
  - su25_1#Q6 (3 options): Gốc đề chỉ có 3 phương án A, B, C. Comments split: 2x B (anhduc13092004, dfcxafa) vs 1x A (Minhiji)
  - su25_1#Q25 (3 options): Gốc đề chỉ có 3 phương án A, B, C
  - su25_1#Q29 (3 options): Gốc đề chỉ có 3 phương án A, B, C
  - su25_1#Q55 (3 options): Gốc đề chỉ có 3 phương án A, B, C
  - su25_1#Q56 (3 options): Gốc đề chỉ có 3 phương án A, B, C
  - su25_2#Q2 (3 options): Gốc đề chỉ có 3 phương án A, B, C
  - su25_2#Q10 (3 options): Gốc đề chỉ có 3 phương án A, B, C
  - su25_2#Q12 (3 options): Gốc đề chỉ có 3 phương án A, B, C
  - su25_2#Q13 (3 options): Gốc đề chỉ có 3 phương án A, B, C
  - su25_2#Q24 (3 options): Gốc đề chỉ có 3 phương án A, B, C
  - su25_2#Q28 (3 options): Gốc đề chỉ có 3 phương án A, B, C
  - su25_2#Q33 (3 options): Gốc đề chỉ có 3 phương án A, B, C
  - su25_2#Q46 (3 options): Gốc đề chỉ có 3 phương án A, B, C
  - su25_2#Q51 (3 options): Gốc đề chỉ có 3 phương án A, B, C
  - su25_2#Q56 (3 options): Gốc đề chỉ có 3 phương án A, B, C
  - sp26_1#Q55 (3 options): Gốc đề chỉ có 3 phương án A, B, C
  - sp26_1#Q56 (3 options): Gốc đề chỉ có 3 phương án A, B, C
  - su26_1#Q17 (3 options): Gốc đề chỉ có 3 phương án A, B, C
  - su26_1#Q18 (3 options): Gốc đề chỉ có 3 phương án A, B, C
  - su26_1#Q54 (3 options): Gốc đề chỉ có 3 phương án A, B, C
  - su26_1#Q56 (3 options): Gốc đề chỉ có 3 phương án A, B, C
  - su26_2#Q17 (3 options): Gốc đề chỉ có 3 phương án A, B, C; Comments split: 3x A vs 1x C
  - su26_2#Q23 (3 options): Gốc đề chỉ có 3 phương án A, B, C
  - su26_2#Q29 (3 options): Gốc đề chỉ có 3 phương án A, B, C
  - su26_2#Q35 (3 options): Gốc đề chỉ có 3 phương án A, B, C. Comments split: 4x B vs 1x A
  - su26_3#Q21 (3 options): Gốc text.txt thiếu phương án D
  - su26_b5#Q40 (3 options): Gốc đề chỉ có 3 phương án A, B, C
  - fa26_1#Q28 (3 options): Gốc đề chỉ có 3 phương án A, B, C
  - fa26_2#Q18 (3 options): Gốc đề chỉ có 3 phương án A, B, C
  - fa26_2#Q34 (3 options): Gốc đề chỉ có 3 phương án A, B, C
  - fa26_2#Q45 (3 options): Gốc đề chỉ có 3 phương án A, B, C
  - fa26_2#Q58 (3 options): Gốc đề chỉ có 3 phương án A, B, C
  - fa26_2#Q59 (3 options): Gốc đề chỉ có 3 phương án A, B, C
- **Câu chọn nhiều đáp án (chooseCount > 1)**: 6 câu
  - sp26_1#Q43 (Choose 3): orig=[A,B,C], eff=[A,B,C] — Theo Hồ Chí Minh, Đảng lãnh đạo Nhà nước bằng các phương thức nào?
  - su26_1#Q37 (Choose 2): orig=[A,B], eff=[A,B] — Theo Hồ Chí Minh, tại sao phải đoàn kết quốc tế? Lựa chọn 2 đáp án.
  - su26_3#Q55 (Choose 3): orig=[], eff=[] — Theo Hồ Chí Minh, văn hóa phải sửa đổi được những thói xấu nào?
  - fa26_1#Q39 (Choose 3): orig=[A,B,C], eff=[A,B,C] — Trong Di chúc của Chủ tịch Hồ Chí Minh, Người đặt ra yêu cầu gì đối với cán bộ, đảng viên?
  - fa26_1#Q50 (Choose 3): orig=[], eff=[] — Xây dựng con người toàn diện thể hiện những khía cạnh nào dưới đây? (Chọn 3 phương án đúng)
  - fa26_2#Q40 (Choose 2): orig=[A,B], eff=[A,B] — Theo Hồ Chí Minh, tại sao phải đoàn kết quốc tế? Lựa chọn 2 đáp án.
- **Cảnh báo câu hỏi giống nhau nhưng < 2 phương án khớp**: 39
  - sp25_1#Q6 vs sp25_1#Q9 (matchedOpts=0): Đâu là chuẩn mực đạo đức cách mạng trong tư tưởng Hồ Chí Minh?
  - sp25_1#Q6 vs su25_1#Q5 (matchedOpts=0): Đâu là chuẩn mực đạo đức cách mạng trong tư tưởng Hồ Chí Minh?
  - sp25_1#Q6 vs fa25_1#Q10 (matchedOpts=0): Đâu là chuẩn mực đạo đức cách mạng trong tư tưởng Hồ Chí Minh?
  - sp25_1#Q6 vs su26_1#Q49 (matchedOpts=0): Đâu là chuẩn mực đạo đức cách mạng trong tư tưởng Hồ Chí Minh?
  - sp25_1#Q6 vs fa26_1#Q59 (matchedOpts=0): Đâu là chuẩn mực đạo đức cách mạng trong tư tưởng Hồ Chí Minh?
  - sp25_1#Q9 vs su25_1#Q5 (matchedOpts=0): Đâu là chuẩn mực đạo đức cách mạng trong tư tưởng Hồ Chí Minh?
  - sp25_1#Q9 vs su25_2#Q2 (matchedOpts=0): Đâu là chuẩn mực đạo đức cách mạng trong tư tưởng Hồ Chí Minh?
  - sp25_1#Q9 vs fa25_1#Q10 (matchedOpts=0): Đâu là chuẩn mực đạo đức cách mạng trong tư tưởng Hồ Chí Minh?
  - sp25_1#Q9 vs su26_1#Q49 (matchedOpts=0): Đâu là chuẩn mực đạo đức cách mạng trong tư tưởng Hồ Chí Minh?
  - sp25_1#Q9 vs su26_2#Q43 (matchedOpts=0): Đâu là chuẩn mực đạo đức cách mạng trong tư tưởng Hồ Chí Minh?
  - sp25_1#Q9 vs fa26_1#Q59 (matchedOpts=0): Đâu là chuẩn mực đạo đức cách mạng trong tư tưởng Hồ Chí Minh?
  - su25_1#Q5 vs su25_2#Q2 (matchedOpts=0): Đâu là chuẩn mực đạo đức cách mạng trong tư tưởng Hồ Chí Minh?
  - su25_1#Q5 vs su26_2#Q43 (matchedOpts=0): Đâu là chuẩn mực đạo đức cách mạng trong tư tưởng Hồ Chí Minh?
  - su25_2#Q2 vs fa25_1#Q10 (matchedOpts=0): Đâu là chuẩn mực đạo đức cách mạng trong tư tưởng Hồ Chí Minh?
  - su25_2#Q2 vs su26_1#Q49 (matchedOpts=0): Đâu là chuẩn mực đạo đức cách mạng trong tư tưởng Hồ Chí Minh?
  - su25_2#Q2 vs fa26_1#Q59 (matchedOpts=0): Đâu là chuẩn mực đạo đức cách mạng trong tư tưởng Hồ Chí Minh?
  - fa25_1#Q10 vs su26_2#Q43 (matchedOpts=0): Đâu là chuẩn mực đạo đức cách mạng trong tư tưởng Hồ Chí Minh?
  - su26_1#Q49 vs su26_2#Q43 (matchedOpts=0): Đâu là chuẩn mực đạo đức cách mạng trong tư tưởng Hồ Chí Minh?
  - su26_2#Q43 vs fa26_1#Q59 (matchedOpts=0): Đâu là chuẩn mực đạo đức cách mạng trong tư tưởng Hồ Chí Minh?
  - sp25_1#Q13 vs fa26_2#Q45 (matchedOpts=0): Hồ Chí Minh cho rằng:
  - su25_1#Q3 vs fa26_2#Q45 (matchedOpts=0): Hồ Chí Minh cho rằng:
  - su25_2#Q12 vs fa26_2#Q45 (matchedOpts=0): Hồ Chí Minh cho rằng:
  - su26_b5#Q40 vs fa26_2#Q45 (matchedOpts=0): Hồ Chí Minh cho rằng:
  - fa26_2#Q45 vs fa26_2#Q58 (matchedOpts=0): Hồ Chí Minh cho rằng:
  - su25_1#Q1 vs fa26_2#Q55 (matchedOpts=0): Đâu là chức năng của văn hóa theo tư tưởng Hồ Chí Minh?
  - su25_1#Q44 vs su26_3#Q32 (matchedOpts=0): Hồ Chí Minh cho rằng đoàn kết toàn dân để làm gì?
  - su25_2#Q42 vs su26_3#Q32 (matchedOpts=0): Hồ Chí Minh cho rằng đoàn kết toàn dân để làm gì?
  - su26_2#Q37 vs su26_3#Q32 (matchedOpts=0): Hồ Chí Minh cho rằng đoàn kết toàn dân để làm gì?
  - fa25_1#Q41 vs su26_2#Q41 (matchedOpts=0): Đâu là nguyên tắc đoàn kết quốc tế trong tư tưởng Hồ Chí Minh?
  - fa25_1#Q41 vs fa26_1#Q24 (matchedOpts=0): Đâu là nguyên tắc đoàn kết quốc tế trong tư tưởng Hồ Chí Minh?
  - fa25_1#Q41 vs fa26_2#Q36 (matchedOpts=0): Đâu là nguyên tắc đoàn kết quốc tế trong tư tưởng Hồ Chí Minh?
  - su26_1#Q38 vs su26_2#Q41 (matchedOpts=0): Đâu là nguyên tắc đoàn kết quốc tế trong tư tưởng Hồ Chí Minh?
  - su26_1#Q38 vs fa26_1#Q24 (matchedOpts=0): Đâu là nguyên tắc đoàn kết quốc tế trong tư tưởng Hồ Chí Minh?
  - su26_1#Q38 vs fa26_2#Q36 (matchedOpts=0): Đâu là nguyên tắc đoàn kết quốc tế trong tư tưởng Hồ Chí Minh?
  - su26_2#Q41 vs fa26_1#Q24 (matchedOpts=0): Đâu là nguyên tắc đoàn kết quốc tế trong tư tưởng Hồ Chí Minh?
  - su26_2#Q41 vs fa26_1#Q27 (matchedOpts=0): Đâu là nguyên tắc đoàn kết quốc tế trong tư tưởng Hồ Chí Minh?
  - fa26_1#Q24 vs fa26_1#Q27 (matchedOpts=0): Đâu là nguyên tắc đoàn kết quốc tế trong tư tưởng Hồ Chí Minh?
  - fa26_1#Q24 vs fa26_2#Q36 (matchedOpts=0): Đâu là nguyên tắc đoàn kết quốc tế trong tư tưởng Hồ Chí Minh?
  - fa26_1#Q27 vs fa26_2#Q36 (matchedOpts=0): Đâu là nguyên tắc đoàn kết quốc tế trong tư tưởng Hồ Chí Minh?