# Phiếu Khảo sát Thực tế Phòng thí nghiệm Đối tác tại Việt Nam
# Partner Lab Field Discovery Questionnaire (Vietnam Validation)

> **Trạng thái / Status:** `VALIDATED PROTOTYPE (Ready for Field Use)` — Ticket [Prototype partner lab discovery questionnaire for Vietnam lab validation](https://github.com/GenTpham/BioFermentation-AI/issues/18) trên bản đồ quyết định [BioFermentation AI — System Architecture & Commercial Product Plan](https://github.com/GenTpham/BioFermentation-AI/issues/2).  
> **Mục đích / Purpose:** Kiểm chứng thực tế các giả định kỹ thuật cốt lõi của **BioFermentation AI** trước khi chốt đặc tả triển khai MVP (`/to-spec`) — bao gồm định dạng xuất CSV/Excel từ bioreactor, ràng buộc máy tính Windows/Docker và mạng OT, mức độ sử dụng LIMS/ELN (`eLabFTW`, `SENAITE`, Excel), định dạng tài liệu SOP, và quy trình ký duyệt chuyên môn (`Domain Reviewer`).  
> **Từ / From:** Nhóm phát triển BioFermentation AI (`[Tên người phỏng vấn / Interviewer]`)  
> **Gửi tới / To:** Trưởng phòng thí nghiệm / Nghiên cứu viên chính / Chuyên gia lên men tại Viện nghiên cứu công lập hoặc Trường đại học (ví dụ: VAST / IBT / bộ môn CNSH — mở rộng được cho doanh nghiệp & startup R&D) (`[Tên chuyên gia / Đơn vị đối tác]`)  
> **Kết quả sẽ dùng để làm gì / How your answers will be used:** Điều chỉnh trực tiếp bộ đọc file MVP (`Mapping Profile`), cấu hình triển khai (Cloud vs On-Premise Windows/Linux), bộ công cụ trích xuất SOP (`Knowledge Document`), và quy trình phê duyệt (`AI Proposal`) sao cho khớp 100% với thực tế vận hành tại Việt Nam.

---

## Bối cảnh ngắn gọn / Brief Context

Chúng tôi đang xây dựng **BioFermentation AI** — nền tảng phần mềm hỗ trợ phòng thí nghiệm R&D tại các viện nghiên cứu, trường đại học và doanh nghiệp công nghệ sinh học Việt Nam tổng hợp dữ liệu lên men (`Batch`, `Telemetry`, `Lab Sample`, `Batch Event`), chuẩn hóa đơn vị đo, so sánh đường cong với mẻ chuẩn (`Golden Batch`), dự báo sản lượng, tra cứu SOP bằng Trợ lý AI Tiếng Việt có trích dẫn nguồn, và xuất báo cáo kỹ thuật kèm luồng kiểm duyệt của chuyên gia (`Domain Reviewer` — **không tự động ghi ngược lệnh điều khiển xuống thiết bị**).

Trước khi lập trình bản MVP, chúng tôi cần kiểm chứng thực tế từ chính phòng thí nghiệm của Anh/Chị để tránh thiết kế các giả định sai lệch về file xuất máy, hạ tầng IT/OT, và thói quen phê duyệt.

## Hướng dẫn trả lời / How to Answer

- **Hai chế độ sử dụng / Two usage modes:**
  - **Chế độ A — Trả lời nhanh từ xa (*Core Async Pass — ~10 phút*):** Nếu Anh/Chị bận hoặc trả lời qua Email/Zalo/Word, chỉ cần điền **12 câu gắn thẻ `⭐ Core`** (`1.5`, `1.6`, `2.1`, `2.3`, `2.4`, `3.1`, `4.1`, `4.2`, `4.6`, `5.1`, `5.3`, `6.2`) và xem nhanh **Phần 7** (nếu có thể gửi kèm file mẫu ẩn danh).
  - **Chế độ B — Phỏng vấn trực tiếp tại phòng thí nghiệm (*Live Field Interview — 45–60 phút*):** Trao đổi trọn bộ **36 câu hỏi** (Phần 1–8) theo thứ tự ưu tiên từ trên xuống.
- **Câu trả lời chưa chắc chắn / Partial answers welcome:** Nếu có mục chưa rõ hoặc chưa áp dụng tại đơn vị, xin ghi *"Chưa rõ"* hoặc *"Chưa có"* thay vì bỏ qua.
- **Phạm vi kỹ thuật thuần túy / Strictly technical & workflow scope:** Phiếu này chỉ khảo sát quy trình thí nghiệm và hạ tầng kỹ thuật (không chứa câu hỏi thương mại/báo giá).

---

## Phần 1: Hồ sơ Phòng thí nghiệm & Quy mô Lên men
_Section 1: Lab Profile, Fermentation Modes & Cohort Readiness_

### 1.1. Đơn vị của Anh/Chị thuộc loại hình tổ chức (`Organization`) nào?
_What type of organization does your lab belong to?_

- [ ] Viện nghiên cứu công lập (ví dụ: VAST / IBT / viện chuyên ngành) / *Public research institute*
- [ ] Trường đại học / Bộ môn công nghệ sinh học / *University lab*
- [ ] Doanh nghiệp / Startup R&D công nghệ sinh học / *Biotech R&D company or startup*
- [ ] Nhà máy sản xuất dược phẩm / vaccine / chế phẩm sinh học (WHO-GMP / pilot plant) / *Commercial pharma, vaccine, or industrial plant*
- [ ] Khác / *Other*:

> 

### 1.2. Nhóm trực tiếp tham gia vận hành lên men và phân tích dữ liệu (`Lab`) hiện có khoảng bao nhiêu người?
_How many active staff work directly on fermentation execution and analysis in this lab?_

- [ ] 1–3 người / *1–3 people*
- [ ] 4–10 người / *4–10 people*
- [ ] 11–25 người / *11–25 people*
- [ ] Trên 25 người (hoặc nhiều `Lab` dùng chung danh mục chủng) / *25+ people or multiple labs*

> 

### 1.3. Hiện tại phòng thí nghiệm đang triển khai các chế độ lên men (`fermentation_mode`) nào?
_Which fermentation modes are actively run today? (Check all that apply)_

- [ ] Lên men gián đoạn (*Batch*)
- [ ] Lên men bán liên tục / bổ sung cơ chất (*Fed-batch*)
- [ ] Lên men liên tục (*Continuous / Chemostat*)
- [ ] Lên men rắn (*Solid-State Fermentation — SSF*)

> 

### 1.4. Các cấp thiết bị nuôi cấy (`Vessel`) và dải thể tích đang sử dụng gồm những loại nào?
_What vessel classes and working volumes are in active use?_

- [ ] Bình tam giác / tủ lắc (*Shake flask*, e.g., 100 mL – 2 L)
- [ ] Bioreactor để bàn (*Benchtop bioreactor*, e.g., 1 L – 15 L)
- [ ] Bioreactor pilot (*Pilot fermenter*, e.g., 20 L – 500 L)
- [ ] Quy mô sản xuất (*Production tank*, > 500 L)

> 

### 1.5. `⭐ Core` Các đối tượng chủng (`Strain`), sản phẩm mục tiêu (`Target Product`) và đơn vị đo sản lượng chính là gì?
_What are your primary strains, target products, and final quantification units?_

_Vì sao câu hỏi này quan trọng / Why this matters: Hệ thống MVP hiện ưu tiên sẵn `g/L` và `U/mL`; nếu lab dùng `CFU/mL` (probiotic), `% độ tinh khiết`, hoặc đơn vị khác, chúng tôi cần bổ sung ngay vào danh mục chuẩn._

| Nhóm chủng (`Strain`) | Sản phẩm mục tiêu (`Target Product`) | Đơn vị đo chính (`g/L`, `U/mL`, `CFU/mL`, khác) |
|---|---|---|
| Ví dụ: *Bacillus subtilis* | Alpha-amylase / Protease | `U/mL` |
| | | |
| | | |

> 

### 1.6. `⭐ Core` Với một tổ hợp `(Chủng + Sản phẩm + Thiết bị)` lặp lại nhiều nhất, hiện phòng thí nghiệm đã lưu trữ được bao nhiêu mẻ (`Batch`) sạch hoàn chỉnh ở dạng file số?
_For your single most-repeated `(Strain, Target Product, Vessel)` combination, how many clean, complete historical batches exist in digital files today?_

_Why this matters: Số lượng mẻ sạch (<5, 5–14, hay ≥15) quyết định trực tiếp mô hình phân tích và dự báo ML nào hoạt động được ngay khi triển khai._

- [ ] Dưới 5 mẻ / *< 5 batches*
- [ ] 5–14 mẻ / *5–14 batches*
- [ ] 15–30 mẻ / *15–30 batches*
- [ ] Trên 30 mẻ / *> 30 batches*

> 

### 1.7. Một mẻ lên men tiêu biểu kéo dài bao lâu?
_What is the typical duration of a single batch?_

- [ ] Dưới 24 giờ / *< 24 hours*
- [ ] 24–72 giờ / *24–72 hours*
- [ ] 3–7 ngày / *3–7 days*
- [ ] Trên 7 ngày / *> 7 days*

> 

---

## Phần 2: Thiết bị Lên men & Định dạng Xuất CSV/Excel Thực tế (Ưu tiên cao nhất cho MVP)
_Section 2: Bioreactor Controllers & Real-World CSV/Excel Export Formats_

### 2.1. `⭐ Core` Phòng thí nghiệm đang dùng thiết bị bioreactor và phần mềm điều khiển nào?
_Which bioreactor brands and controller software are installed in your lab?_

- [ ] **Sartorius** (Biostat B / C / D / STR) — Phần mềm `BioPAT MFCS 4` / `MFCS-win` / `Biobrain`
- [ ] **Eppendorf / New Brunswick** (BioFlo 120 / 320 / DASbox / DASGIP) — `DASware` hoặc `BioCommand` cũ
- [ ] **Getinge Applikon** (my-Control / ez-Control) — `Lucullus PIMS` hoặc `BioXpert`
- [ ] **Infors HT** (Minifors / Labfors / Techfors) — `eve` hoặc `IRIS`
- [ ] **Thiết bị Trung Quốc / Nội địa / PLC tùy chỉnh** (Bailun BLBIO, Holves, Eastbio, bồn inox PLC Siemens S7 / Delta / Mitsubishi / màn hình HMI MCGS)
- [ ] Khác (hoặc chỉ đo thủ công từ tủ lắc) / *Other*:

> 

### 2.2. Dữ liệu cảm biến trực tuyến (`Telemetry`) hiện đi từ thiết bị lên men ra file làm việc bằng con đường nào?
_How does online sensor telemetry leave the bioreactor today?_

- [ ] Xuất trực tiếp thành file `.csv` / `.xlsx` từ phần mềm trên máy tính Windows cạnh thiết bị
- [ ] Cắm USB trực tiếp vào màn hình cảm ứng (HMI) trên tủ điều khiển thiết bị để chép file
- [ ] Phần mềm tự ghi vào thư mục chia sẻ / SQL historian trên mạng nội bộ
- [ ] Đọc mắt trên màn hình và nhập tay vào Excel / sổ giấy
- [ ] Khác / *Other*:

> 

### 2.3. `⭐ Core` File CSV/Excel xuất ra từ máy có những đặc điểm định dạng nào sau đây?
_Which structural quirks appear in your raw exported CSV/Excel files? (Check all that apply)_

_Why this matters: Hầu hết trình đọc CSV thông thường sẽ lỗi nếu file có nhiều dòng thông tin mẻ ở đầu trang, dấu thập phân kiểu châu Âu, hoặc lỗi bảng mã tiếng Trung/Việt._

- [ ] Có nhiều dòng tiêu đề / metadata ở đầu file (tên mẻ, ngày chạy, tên máy) trước khi đến hàng tên cột dữ liệu
- [ ] Có một hàng riêng ghi đơn vị (`°C`, `%`, `rpm`, `L/min`) ngay bên dưới hàng tên cột
- [ ] Dùng dấu chấm phẩy `;` để tách cột và dấu phẩy `,` cho số thập phân (ví dụ `37,25`)
- [ ] Xuất thành file Excel `.xlsx`/`.xls` gồm nhiều sheet (ví dụ tách riêng sheet thông số online và sheet bình luận/sự kiện)
- [ ] Tên cột có tiếng Việt có dấu hoặc ký tự tiếng Trung (bảng mã `GBK` / `Windows-1252` / lỗi font)
- [ ] Xuất hiện nhiều ô trống/`NaN` xen kẽ trong cùng bảng dữ liệu
- [ ] Khác / *Other*:

> 

### 2.4. `⭐ Core` Cột thời gian trong file xuất từ máy được ghi theo kiểu nào?
_How are timestamps formatted inside the bioreactor export file?_

- [ ] Thời gian thực theo đồng hồ máy tính (ví dụ `15/06/2026 14:30:00` giờ Việt Nam UTC+7)
- [ ] Chuẩn quốc tế ISO / UTC (ví dụ `2026-06-15T07:30:00Z`)
- [ ] Thời gian chạy tương đối từ lúc bắt đầu / cấy giống (`Elapsed Fermentation Time — EFT`, ví dụ `00:15:00` hoặc `12.5` giờ)
- [ ] Khác / *Other*:

> 

### 2.5. Những thông số trực tuyến nào đang được ghi log tự động và đơn vị thực tế trên máy là gì?
_Which online parameters are logged automatically, and under what exact column names/units?_

| Thông số chuẩn | Có ghi? | Tên cột thường gặp trên máy của Lab | Đơn vị thực tế trên file |
|---|---|---|---|
| Nhiệt độ (*Temperature*) | [ ] | | `°C` / khác: |
| pH | [ ] | | `pH` |
| Oxy hòa tan (*DO*) | [ ] | | `% air sat` hay `mg/L`? |
| Khuấy (*Agitation*) | [ ] | | `RPM` |
| Sục khí (*Aeration*) | [ ] | | `L/min` / `SLPM` / `vvm`? |
| Tốc độ cấp dịch (*Feed rate*) | [ ] | | `mL/h` / `% bơm` / `cân kg`? |
| Lượng NaOH / Acid / Antifoam | [ ] | | `mL` / `g` / `số xung bơm`? |
| Khí thải (*Off-gas CO2 / O2*) | [ ] | | `%` |
| Thông số khác (Áp suất, ORP, Trọng lượng bình...) | [ ] | | |

> 

### 2.6. Tần suất lấy mẫu dữ liệu tự động trên máy (`logging interval`) thường đặt là bao nhiêu, và một file xuất trọn mẻ thường nặng khoảng bao nhiêu?
_What logging interval is configured on the controller, and how large is a typical full-batch export file?_

- [ ] 1–10 giây / điểm | File khoảng: ___ MB
- [ ] 30–60 giây / điểm | File khoảng: ___ MB
- [ ] 5–15 phút / điểm | File khoảng: ___ MB
- [ ] Khác / *Other*:

> 

---

## Phần 3: Mẫu Ngoại tuyến (`Lab Sample`), Sự kiện (`Batch Event`) & Căn chỉnh Thời gian
_Section 3: Offline Lab Samples, Batch Events & Time Alignment_

### 3.1. `⭐ Core` Kết quả phân tích mẫu ngoại tuyến (`Lab Sample`: `OD600`, sinh khối khô `DCW`, đường dư, hoạt độ enzyme/titer, kiểm tra tạp nhiễm) hiện được tổng hợp ở đâu?
_Where are offline analytical results recorded today?_

- [ ] Nhập chung vào một workbook Excel tổng hợp của mẻ (cùng hoặc khác sheet với dữ liệu máy)
- [ ] Nằm rải rác trong file riêng của từng thiết bị phân tích (máy đo quang phổ, HPLC, đầu đọc đĩa...)
- [ ] Ghi vào sổ tay giấy hoặc bảng giấy trước, cuối tuần/cuối mẻ mới nhập Excel
- [ ] Nhập vào ELN / LIMS nội bộ
- [ ] Khác / *Other*:

> 

### 3.2. Các thiết bị đo ngoại tuyến tại lab (quang phổ UV-Vis, plate reader, HPLC, máy đếm tế bào) có xuất file kết quả điện tử (CSV/XLSX/TXT) không? Nếu có, là dòng máy nào?
_Do offline analytical instruments export machine files (CSV/XLSX/TXT)? If yes, which instrument models?_

_Why this matters: Quyết định liệu chúng tôi có tích hợp sẵn bộ đọc tự động cho thiết bị đó (`allotropy`) trong bản MVP hay chỉ dùng mẫu Excel nhập liệu._

> 

### 3.3. Khi ghi nhận kết quả `Lab Sample`, phòng thí nghiệm có phân biệt hai mốc giờ: lúc rút mẫu khỏi bình (`sampled_at`) và lúc máy đo trả kết quả (`analyzed_at`) không?
_When recording offline Lab Samples, do technicians record sample draw time (`sampled_at`) separately from assay analysis time (`analyzed_at`)?_

_Why this matters: Để ghép đúng giá trị `OD600` hay đường dư lên đường cong `pH`/`DO`, phần mềm phải neo theo giờ rút mẫu sinh học (`sampled_at`), không phải giờ đọc máy HPLC hôm sau._

- [ ] Có ghi rõ cả giờ rút mẫu (`sampled_at`) và giờ phân tích (`analyzed_at`)
- [ ] Chỉ ghi giờ rút mẫu (hoặc giờ `EFT` lúc lấy mẫu)
- [ ] Chỉ ghi ngày / giờ lúc nhập kết quả
- [ ] Có kèm thêm hệ số pha loãng (`dilution_factor`) và mẫu lặp kỹ thuật (duplicate/triplicate): [ ] Có / [ ] Không

> 

### 3.4. Các sự kiện quan trọng trong mẻ (`Batch Event` như: cấy giống, cảm ứng, bật/đổi tốc độ cấp dịch, bổ sung chất phá bọt, hiệu chuẩn đầu dò, phát hiện tạp nhiễm) hiện được ghi lại ở đâu?
_Where and how are operational or biological Batch Events recorded during a run?_

- [ ] Ghi chú trực tiếp trong phần mềm bioreactor (xuất kèm timestamp)
- [ ] Ghi vào sổ vận hành giấy tại bàn máy hoặc nhắn nhóm Zalo/chat
- [ ] Nhập vào một tab/cột ghi chú trong Excel sau khi kết thúc mẻ
- [ ] Thường không ghi mốc giờ chính xác

> 

---

## Phần 4: Hạ tầng Máy tính Lab, Mạng OT & Ràng buộc Triển khai
_Section 4: Lab PCs, Windows/Docker Environment, Data Residency & OT Network Constraints_

### 4.1. `⭐ Core` Máy tính nối trực tiếp với bioreactor (hoặc máy tính làm việc chính của lab) đang chạy hệ điều hành gì và quyền cài đặt phần mềm ra sao?
_What OS and IT admin permissions exist on the bioreactor PC / primary lab computer?_

- [ ] Windows 10 / 11 — Nhóm lab có quyền Admin tự cài phần mềm
- [ ] Windows 10 / 11 — Bị bộ phận IT khóa quyền Admin (khó hoặc không cài được Docker Desktop)
- [ ] Windows cũ (Windows 7 / XP) để giữ tương thích phần mềm bioreactor cũ
- [ ] Có máy tính / máy chủ Linux riêng trong phòng lab hoặc phòng server nội bộ

> 

### 4.2. `⭐ Core` Về nơi lưu trữ dữ liệu nghiên cứu (`Telemetry`, công thức môi trường, kết quả chủng), đơn vị ưu tiên mô hình triển khai nào?
_Which hosting and data-residency model is acceptable to your organization?_

- [ ] **Cloud SaaS khu vực Đông Nam Á (AWS Singapore `ap-southeast-1`)** — có mã hóa và cam kết không dùng dữ liệu để huấn luyện AI (*Zero Data Retention*)
- [ ] **Cloud đặt máy chủ tại Việt Nam** (Viettel / VNPT / CMC) để đáp ứng quy định nội địa hóa dữ liệu
- [ ] **Cài đặt hoàn toàn nội bộ (On-Premise)** trên máy chủ tại viện / nhà máy, không đưa dữ liệu ra Internet
- [ ] Chưa rõ / cần hỏi bộ phận IT hoặc Ban lãnh đạo

> 

### 4.3. Nếu chọn cài đặt nội bộ (On-Premise), đơn vị hiện có hạ tầng phần cứng nào sẵn sàng?
_If On-Premise deployment is preferred or required, what server/GPU hardware is available locally?_

- [ ] Chưa có GPU — chỉ có máy chủ/PC chạy CPU thông thường
- [ ] Có máy trạm / server gắn GPU phổ thông (ví dụ: 1× RTX 4090 / NVIDIA L4 — ~24 GB VRAM)
- [ ] Có server AI chuyên dụng (GPU 48–80 GB VRAM hoặc cụm Kubernetes nội bộ)
- [ ] Chưa rõ cấu hình

> 

### 4.4. Tình trạng kết nối Internet và tường lửa tại khu vực máy tính bioreactor như thế nào?
_What are the internet connectivity and firewall rules on the bioreactor / OT network?_

- [ ] Máy tính lab nối mạng bình thường, không chặn kết nối ra ngoài
- [ ] Nằm trong mạng riêng (OT VLAN), chỉ mở cổng web HTTPS tiêu chuẩn (`443`), có thể chặn cổng `MQTT 8883`
- [ ] Cô lập hoàn toàn (*Air-gapped* — không nối Internet, chỉ chép dữ liệu bằng USB hoặc LAN nội bộ)

> 

### 4.5. Độ ổn định của mạng LAN / Wi-Fi tại khu vực phòng lên men trong suốt mẻ chạy nhiều ngày như thế nào?
_How reliable is LAN/Wi-Fi connectivity in the fermentation room across multi-day runs?_

- [ ] Ổn định gần như 100% (cắm dây LAN)
- [ ] Thỉnh thoảng rớt Wi-Fi / mất điện cục bộ vài phút đến vài giờ — cần bộ đệm lưu offline tại chỗ

> 

### 4.6. `⭐ Core` Ở giai đoạn tích hợp trực tuyến (Pha 2), bộ điều khiển bioreactor của lab hiện có bật sẵn giao thức mở như `OPC-UA`, `Modbus TCP/RTU`, hay `REST API` không?
_For future live streaming (Phase 2), do your bioreactor controllers expose or have licenses enabled for OPC-UA, Modbus TCP/RTU, or REST API?_

- [ ] Có sẵn / đã mở khóa `OPC-UA` (hoặc `REST API` trên Infors `eve` / Lucullus)
- [ ] Có `Modbus TCP/RTU` (PLC Siemens / Bailun / Holves / nội địa)
- [ ] Chỉ có xuất file thủ công (hoặc không biết / bị khóa bản quyền hãng)

> 

### 4.7. Bộ phận IT / QA của đơn vị có chấp nhận cài một phần mềm thu thập trung gian **chỉ đọc (read-only)** (dạng Windows Service hoặc Docker) trên máy tính nối bioreactor không?
_Would your IT/QA team allow installing a strictly read-only collector agent (Windows Service or Docker container) on the bioreactor PC or OT subnet?_

_Why this matters: Xác nhận cam kết "chỉ đọc — tuyệt đối không ghi lệnh xuống PLC" có đủ để vượt qua rào cản an toàn OT hay không._

- [ ] Có thể chấp nhận nếu chứng minh được chỉ đọc và không ảnh hưởng phần mềm hãng
- [ ] Chỉ cho phép đọc file từ một thư mục chia sẻ / NAS trung gian (không cài trực tiếp lên PC điều khiển)
- [ ] Không cho phép kết nối mạng trực tiếp dưới mọi hình thức (chỉ upload file thủ công)

> 

---

## Phần 5: Phần mềm LIMS/ELN, Tài liệu SOP (`Knowledge Document`) & Trợ lý AI
_Section 5: LIMS/ELN Footprint, SOP Corpus & Vietnamese AI Assistant Expectations_

### 5.1. `⭐ Core` Hiện tại phòng thí nghiệm có đang sử dụng hệ thống quản lý dữ liệu / nhật ký điện tử (LIMS / ELN) nào không?
_Which ELN, LIMS, or sample-tracking tools are currently used in the lab?_

- [ ] Chưa có LIMS/ELN — chủ yếu dùng **Excel + thư mục chia sẻ / Google Drive / NAS / Zalo**
- [ ] **Sổ tay phòng thí nghiệm bản giấy** (*Paper lab notebooks*)
- [ ] **eLabFTW** (mã nguồn mở)
- [ ] **SENAITE** / Bika LIMS (mã nguồn mở)
- [ ] **Benchling**
- [ ] **LabWare** / **LabVantage** / LIMS nội bộ tự phát triển
- [ ] Khác / *Other*:

> 

### 5.2. Nếu có dùng (hoặc dự kiến triển khai) LIMS/ELN, nhu cầu kết nối hai chiều quan trọng nhất là gì?
_If using or planning an ELN/LIMS, what is the highest-priority data flow?_

- [ ] Đồng bộ danh mục `Strain`, `Media Formulation`, mã `Batch` vào hệ thống phân tích
- [ ] Tự động kéo kết quả `Lab Sample` đã duyệt từ LIMS vào gắn lên biểu đồ lên men
- [ ] Đẩy ngược bản báo cáo PDF/DOCX đã được `Domain Reviewer` phê duyệt sang ELN/LIMS lưu trữ
- [ ] Chưa cần kết nối LIMS/ELN trong năm đầu

> 

### 5.3. `⭐ Core` Các tài liệu SOP, quy trình lên men chuẩn, hoặc báo cáo cũ (`Knowledge Document`) hiện lưu ở định dạng nào?
_In what formats do your internal SOPs and fermentation protocols exist today?_

_Why this matters: Nếu phần lớn SOP là file PDF scan có dấu mộc đỏ hoặc chứa nhiều sơ đồ quy trình, hệ thống AI bắt buộc phải bật OCR tiếng Việt ngay từ đầu thay vì chỉ đọc text PDF thuần._

- [ ] File Word (`.docx`) hoặc PDF xuất trực tiếp từ Word (copy được chữ)
- [ ] File **PDF scan / chụp ảnh từ bản in giấy** (cần OCR nhận diện chữ tiếng Việt)
- [ ] Chứa nhiều bảng định mức, công thức pha môi trường và sơ đồ khối
- [ ] Ngôn ngữ chủ đạo: [ ] Tiếng Việt thuần | [ ] Song ngữ Việt + thuật ngữ Anh | [ ] Chủ yếu Tiếng Anh

> 

### 5.4. Trong thực tế nghiên cứu/vận hành hàng ngày, 3 câu hỏi hoặc tác vụ nào Anh/Chị muốn **Trợ lý AI Tiếng Việt** giải quyết tốt nhất?
_Which top 3 daily tasks would make a Vietnamese AI Assistant genuinely useful in your workflow?_

- [ ] Tra cứu nhanh thông số, bước pha chế, xử lý sự cố từ kho SOP nội bộ (có trích dẫn số trang/mục)
- [ ] Giải thích nhanh nguyên nhân bất thường khi `DO` tụt, `pH` trôi, hoặc đường cong lệch khỏi mẻ chuẩn (`Golden Batch`)
- [ ] So sánh nhanh các mẻ trong cùng `Experiment` theo thời gian sinh học (`EFT`) và tóm tắt khác biệt
- [ ] Đề xuất điều chỉnh thông số cho mẻ tiếp theo hoặc thiết kế ma trận thí nghiệm (`DoE`)
- [ ] Tự động tổng hợp số liệu, biểu đồ và soạn bản nháp báo cáo kỹ thuật
- [ ] Khác / *Other*:

> 

### 5.5. Điều gì ở một câu trả lời hoặc gợi ý của AI sẽ khiến Anh/Chị mất tin tưởng hoặc từ chối sử dụng trong phòng thí nghiệm?
_What AI behavior or failure mode would immediately break your trust in the tool?_

> 

---

## Phần 6: Quy trình Phê duyệt (`Domain Reviewer`), Báo cáo Kỹ thuật & Khả năng Thí điểm
_Section 6: Governance Sign-Off, Report Deliverables & Pilot Readiness_

### 6.1. Trong phòng thí nghiệm thực tế, ai là người thực hiện các vai trò sau?
_In your lab, which job titles correspond to these operational roles?_

| Vai trò trên hệ thống | Chức danh thực tế tại đơn vị (ví dụ: Kỹ thuật viên, Nghiên cứu viên, Trưởng lab, QA) |
|---|---|
| Người nhập dữ liệu & ghi nhận `Lab Sample` (`Lab Operator`) | |
| Người thiết kế thí nghiệm & chạy phân tích (`Researcher`) | |
| Người thẩm định & ký phê duyệt cuối (`Domain Reviewer`) | |

> 

### 6.2. `⭐ Core` Khi đề xuất thay đổi thông số lên men hoặc chốt báo cáo kỹ thuật, người có thẩm quyền (`Domain Reviewer` / Trưởng lab) có thể tự duyệt đề xuất do chính mình tạo ra không, hay bắt buộc phải có người thứ hai kiểm tra độc lập (4-eyes)?
_Can a lead/PI approve an AI proposal they drafted themselves (common in 1–3 person labs), or does QA/governance require a separate second reviewer (4-eyes rule)?_

- [ ] Cho phép tự phê duyệt (*Self-approval allowed*) — ghi rõ dấu vết tự duyệt trong `Audit Trail`
- [ ] Bắt buộc kiểm tra chéo 2 người (*4-eyes Segregation of Duties*) đối với đề xuất điều chỉnh thông số / báo cáo chính thức
- [ ] Tùy loại đề xuất (gợi ý thiết kế thí nghiệm có thể tự duyệt, báo cáo/quy trình chuẩn phải có người thứ hai duyệt)

> 

### 6.3. Hiện tại việc ký xác nhận / phê duyệt báo cáo hoặc thay đổi quy trình đang thực hiện bằng hình thức nào?
_How are reports and process changes formally signed off today?_

- [ ] Ký tươi bằng tay trên bản in giấy (và scan lưu)
- [ ] Phê duyệt qua email nội bộ / tin nhắn Zalo / hệ thống quản lý văn bản cơ quan
- [ ] Ký điện tử có tài khoản mật khẩu / 2FA nội bộ
- [ ] Dùng chữ ký số chuẩn Việt Nam (USB Token / Remote Signing: VNPT SmartCA, Viettel MySign...) theo yêu cầu VILAS / GMP

> 

### 6.4. Nếu sau khi báo cáo hoặc đề xuất đã được phê duyệt mà có kết quả phân tích bổ sung (hoặc phát hiện sai số nhập liệu), phòng thí nghiệm xử lý chỉnh sửa như thế nào?
_When late lab results or corrections arrive after a report has been approved, how is the revision handled?_

- [ ] Tạo phiên bản mới (`v2` — đánh dấu bản cũ đã được thay thế) và giữ nguyên bản cũ để đối chiếu
- [ ] Sửa trực tiếp trên file Word cũ và xuất lại file PDF mới
- [ ] Lập biên bản / phụ lục đính chính đi kèm bản cũ

> 

### 6.5. Thiết kế xuất báo cáo gồm: **PDF đã ký là bản chính thức không sửa được + DOCX là bản làm việc có thể chỉnh sửa/copy** (với biểu đồ 300 DPI và bảng dữ liệu gốc) có đáp ứng đúng nhu cầu nộp báo cáo nội bộ và hồ sơ đề tài (ví dụ Bộ KH&CN) của đơn vị không?
_Does our report split—authoritative signed A4 PDF + editable working-copy DOCX (with 300 DPI charts and locked evidence tables)—fit your reporting workflow (e.g., grant dossiers, internal reviews, VILAS/GMP)?_

- [ ] Phù hợp — đúng nhu cầu cần cả bản ký chuẩn lẫn bản Word để biên tập báo cáo tổng hợp
- [ ] Chỉ cần PDF hoặc chỉ cần DOCX (xin nêu rõ lý do):
- [ ] Cần thêm biểu mẫu / tiêu chí đặc thù khác (ví dụ bảng thống kê ANOVA, trang bìa chuẩn cơ quan...):

> 

### 6.6. Để kiểm thử bộ đọc dữ liệu MVP trên dữ liệu thật của Việt Nam, phòng thí nghiệm có thể hỗ trợ chia sẻ ẩn danh 2–5 file CSV/Excel mẻ cũ và 1–2 file SOP mẫu không?
_Would your lab be open to sharing 2–5 anonymized historical batch CSV/Excel exports and 1–2 sample SOPs for MVP ingestion validation?_

- [ ] Có thể chia sẻ mẫu ẩn danh (đã xóa tên chủng/sản phẩm nhạy cảm)
- [ ] Chỉ chia sẻ được sau khi ký thỏa thuận bảo mật (NDA)
- [ ] Cần thử nghiệm trực tiếp trên máy nội bộ của lab (không gửi file ra ngoài)

> 

---

## Phần 7: Danh mục Mẫu Vật phẩm Thực tế Đề nghị Thu thập
_Section 7: Tangible Sample Artifact Request Checklist_

_(Đính kèm hoặc thu thập trong buổi làm việc nếu được phép — mọi tên chủng/dự án có thể thay bằng mã giả `STRAIN-A`, `BATCH-01`)_

- [ ] **1–2 file xuất thô (`.csv` / `.xlsx`)** lấy trực tiếp từ phần mềm bioreactor (chưa chỉnh sửa tay trong Excel)
- [ ] **1 bảng Excel ghi nhận `Lab Sample` ngoại tuyến** (`OD600`, `DCW`, đường dư, hoạt độ/titer...) kèm mốc giờ lấy mẫu
- [ ] **1 file xuất từ thiết bị phân tích ngoại tuyến** (spectrophotometer, plate reader, hoặc HPLC nếu có)
- [ ] **1 tài liệu SOP / hướng dẫn lên men mẫu** (`.docx` hoặc `.pdf`, kể cả bản scan) để kiểm thử trích xuất bảng & OCR tiếng Việt
- [ ] **1 ảnh chụp màn hình phần mềm điều khiển / HMI** (nếu được phép) để nhận diện tên thẻ sensor và giao diện vận hành thực tế

---

## Phần 8: Còn điều gì khác chúng tôi chưa hỏi không?
_Section 8: Anything Else We Should Know?_

### 8.1. Có rào cản thực tế nào tại phòng thí nghiệm của Anh/Chị (ví dụ: thói quen nhập liệu, ca kíp ban đêm, bảo mật IP chủng, chi phí phần mềm...) mà nếu không giải quyết thì nhóm sẽ không thể dùng công cụ mới hàng ngày?
_Are there any day-to-day realities, shift handoffs, IP concerns, or adoption blockers we didn't ask about that could stop your team from using the platform daily?_

> 

---

---

## Phụ lục Nội bộ (Dành cho Nhóm Sản phẩm & Kỹ thuật — Gỡ bỏ trước khi gửi ra ngoài)
_Internal Appendix: Spec & ADR Traceability Map (Strip before external async send)_

| Câu hỏi / Question | Quyết định & ADR cần kiểm chứng | Điều gì thay đổi trong `/to-spec` tùy theo câu trả lời? |
|---|---|---|
| **1.1 – 1.4** | `ADR-0001` (`Organization` → `Lab`, `Vessel`, `fermentation_mode`) | Xác nhận tỷ lệ R&D vs pilot/GMP; nếu `SSF` hoặc `chemostat` xuất hiện ở beachhead, cần ghi rõ phạm vi loại trừ hoặc metadata mở rộng. |
| **1.5** | [Decide core fermentation domain data model and ingestion contract](https://github.com/GenTpham/BioFermentation-AI/issues/7) (10 seeded `Lab Sample` params: `g/L`, `U/mL`) | Kiểm tra xem có phải thêm `CFU/mL` (probiotics) hoặc `%` vào danh mục chuẩn ngay từ migration MVP hay không. |
| **1.6 – 1.7** | `ADR-0006` (`N<5`, `5–14`, `15+` ML Cohort tiers) | Nếu hầu hết lab Việt Nam chỉ có `3–8` mẻ lặp lại mỗi `Model Cohort`, phải đẩy mạnh `Golden Batch Envelope` + exploratory GP/PLS trong UX MVP thay vì nhấn mạnh `LightGBM`. |
| **2.1 – 2.6** | `ADR-0001`, [Research LIMS, ELN, and bioreactor sensor integration protocols & Vietnam lab landscape](https://github.com/GenTpham/BioFermentation-AI/issues/6) (`Mapping Profile`, locale, encoding, `EFT`) | Quyết định bộ preset `Mapping Profile` ship sẵn trong MVP (Sartorius/Eppendorf/Bailun/Infors), bộ nhận diện `;`/`,`/`GBK`/`Windows-1252`, và giới hạn 50 MB / 1M dòng. |
| **3.1 – 3.4** | `ADR-0001` (`sampled_at` vs `analyzed_at`, `allotropy`, `Batch Event`) | Xác nhận lab có tách `sampled_at`/`analyzed_at` không, dòng máy phân tích nào cần ưu tiên trong `allotropy`, và UX ghi `Batch Event` (nhập sau mẻ vs nhập realtime). |
| **4.1 – 4.3** | `ADR-0004`, `ADR-0007` (Cloud SaaS vs `Docker Compose` vs Windows PC, GPU tiers) | Kiểm chứng liệu On-Premise có cần gói nhẹ CPU-only / `external_gateway` hay gói GPU 24 GB (`Qwen3.5-9B`) và liệu `Edge Gateway` có bắt buộc phải đóng gói dạng Windows EXE/Service không-Docker. |
| **4.4 – 4.7** | `ADR-0008` (`Edge Gateway` Sparkplug B `8883` vs HTTPS `443`, SQLite WAL, `$BatchID`) | Xác nhận mức độ chặn cổng `8883`, tần suất rớt Wi-Fi, quyền đọc folder chia sẻ vs cài agent, và mức độ sẵn có của `OPC-UA` / `Modbus` trên máy thật. |
| **5.1 – 5.2** | `ADR-0008` (`eLabFTW`, `SENAITE`, `Benchling`, `LabWare`, Excel) | Xác thực xếp hạng ưu tiên các connector Pha 3 (`eLabFTW`/`SENAITE` vs pure Excel/NAS). |
| **5.3 – 5.5** | `ADR-0005` (Vietnamese RAG, OCR `PaddleOCR`/`Tesseract`, citation trust) | Nếu >30% SOP là PDF scan/dấu đỏ, OCR tiếng Việt phải bật mặc định ở `worker-io` MVP; xác thực top use cases cho `50–100` case eval suite. |
| **6.1 – 6.5** | `ADR-0002`, `ADR-0009`, `ADR-0010` (`Domain Reviewer`, `allow_self_approval`, PDF vs DOCX) | Kiểm chứng default `allow_self_approval = true` cho lab nhỏ vs `4-eyes` cho doanh nghiệp/GMP, nhu cầu Vietnam CA (VNPT/Viettel), và template báo cáo Bộ KH&CN. |
| **6.6 & 7** | [Research benchmark and demo fermentation datasets](https://github.com/GenTpham/BioFermentation-AI/issues/15), [Decide 12-month roadmap, team structure, budget, and Vietnam commercial business model](https://github.com/GenTpham/BioFermentation-AI/issues/14) | Thu thập dữ liệu thật (ẩn danh) để viết test parser chính xác cho `/to-spec` → `/implement` và chuẩn bị mô hình thương mại ở ticket tiếp theo. |

> **Ghi chú phỏng vấn trực tiếp (Commercial / Pilot Boundary):** Phiếu này cố tình giữ phạm vi thuần kỹ thuật & vận hành để tối ưu mức độ cởi mở và chia sẻ dữ liệu mẫu. Nếu buổi làm việc trực tiếp có thiện chí cao, người phỏng vấn có thể hỏi thêm bằng lời ở 5 phút cuối về nguồn ngân sách phần mềm (đề tài Bộ KH&CN / ngân sách viện / chi phí SaaS hàng năm) để phục vụ [Decide 12-month roadmap, team structure, budget, and Vietnam commercial business model](https://github.com/GenTpham/BioFermentation-AI/issues/14).
