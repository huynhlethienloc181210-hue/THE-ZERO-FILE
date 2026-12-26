# THE ZERO FILE — Bản nâng cấp trải nghiệm điều tra

## Cập nhật trong bản này

### 1. Hồ sơ và hình ảnh
- Chuẩn hóa ảnh bìa CASE #001–#010 sang WebP và cập nhật đường dẫn dữ liệu.
- Chuyển 34 chân dung nhân vật đang có trong source sang WebP theo đúng tên tệp mà `cases.json` khai báo.
- Giữ ảnh PNG gốc làm bản dự phòng, không ghi đè ảnh gốc.
- Với tài nguyên chưa được cung cấp (CASE #011–#014 và chân dung Nguyễn Minh An), giao diện hiển thị bìa/monogram dự phòng đúng hồ sơ, không gán nhầm ảnh người khác.
- Ảnh bìa được ưu tiên tải WebP; ảnh vẫn có đường dẫn PNG/SVG dự phòng.

### 2. Bảng chứng cứ tương tác
- Tổng hợp chứng cứ, tài liệu, nhân vật và sự kiện của CASE hiện tại.
- Tìm kiếm và lọc theo loại nguồn.
- Chọn hai nguồn, tạo liên kết: hỗ trợ, mâu thuẫn, theo trình tự thời gian hoặc có liên quan.
- Lưu ghi chú giải thích cho từng liên kết; có sơ đồ các cặp liên kết và thao tác xóa.

### 3. Đối chiếu chứng cứ
- So sánh hai nguồn theo mã, loại, thời gian, địa điểm, vai trò/phân loại, trạng thái và nội dung.
- Đánh dấu trường trùng khớp, khác biệt hoặc chưa có dữ liệu.
- Lưu nhận định cùng ảnh chụp dữ liệu tại thời điểm đối chiếu để lịch sử không bị thay đổi khi mở lại.

### 4. Thẩm vấn nhân vật
- Xem vai trò, trạng thái, lời khai/thông tin và quan hệ đã có trong dữ liệu vụ án.
- Có mẫu câu hỏi điều tra, liên kết nguồn chứng cứ/tài liệu và xem trước chi tiết nguồn ngay trong biên bản.
- Đánh giá lời khai theo ba mức: được nguồn hỗ trợ, mâu thuẫn hoặc chưa đủ căn cứ.
- Lưu ảnh chụp lời khai và nguồn tại thời điểm thẩm vấn để lịch sử không bị thay đổi khi dữ liệu gốc thay đổi. Hệ thống không tự bịa lời khai mới.

### 5. Trắc nghiệm có giải thích
- Hiển thị trạng thái đúng/sai sau khi chọn, phản hồi của lựa chọn, đáp án phù hợp và giải thích nếu dữ liệu có cung cấp.
- Hiển thị tiến độ, điểm và độ chính xác.
- Điều kiện hoàn thành dựa trên số câu thật của từng CASE, không ép mọi hồ sơ phải có 10 câu. CASE có 5 câu vẫn có thể đi đến phần kết luận.

### 6. Kết thúc nhiều nhánh
- Lưu nhánh `perfect`, `partial` hoặc `unresolved` dựa trên lựa chọn người chịu trách nhiệm và kết quả quiz.
- Hiển thị kết quả khi quay về Kho hồ sơ, kèm điểm quiz, lựa chọn và phần giải thích/giới hạn có trong dữ liệu.
- Hỗ trợ cả cấu trúc `correctCharacterIds` (nhiều người) và `correctCharacterId` (một người).

### 7. Nhật ký và thành tựu
- Lưu ghi chú cá nhân, biên bản thẩm vấn, liên kết, đối chiếu và hoạt động điều tra.
- Thành tựu mở khóa theo hành động thực tế.
- Cho phép xuất nhật ký của một CASE thành tệp JSON.

## Lưu và trải nghiệm
- Dữ liệu nâng cấp lưu theo CASE trong `localStorage` và được ghi thêm vào IndexedDB nội bộ nếu có sẵn. Dữ liệu này nằm trên trình duyệt/thiết bị hiện tại, không tự đồng bộ giữa các thiết bị.
- Nhật ký của từng CASE có thể xuất thành JSON để sao lưu hoặc chuyển thủ công sang thiết bị khác.
- Lưu mục đang xem cuối cùng để có thể tiếp tục ở màn hình trước.
- Dòng thời gian có tìm kiếm, lọc sự kiện quan trọng và ghim/bỏ ghim mốc.
- Bổ sung bố cục responsive, trạng thái focus bàn phím và tôn trọng `prefers-reduced-motion`.
- Giữ nguyên bộ điều khiển âm thanh sẵn có; nhạc nền vẫn không tự tải trước.

## Cách cập nhật bằng GitHub Desktop
1. Sao lưu thư mục repository hiện tại.
2. Giải nén ZIP này. Các tệp `index.html`, `cases.html`, `investigation.html`, `data/`, `js/`, `css/`, `assets/` nằm trực tiếp ở thư mục gốc ZIP.
3. Chép toàn bộ nội dung đó vào thư mục repository đang mở trong GitHub Desktop, cho phép gộp thư mục và ghi đè tệp được cập nhật.
4. Mở GitHub Desktop, xem danh sách Changes. Chú ý các tệp mới `js/zero-file-upgrades.js`, `css/zero-file-upgrades.css`, `UPGRADE_GUIDE_VI.md` và các WebP mới.
5. Commit to `main`, rồi Push origin.
6. Sau khi GitHub Pages triển khai xong, mở trang ở tab mới và nhấn `Ctrl + Shift + R`.

## Kiểm thử và giới hạn xác nhận
- Đã kiểm tra cú pháp JavaScript bằng `node --check` cho các file JavaScript đã sửa/thêm.
- Đã parse lại `data/cases.json`, kiểm tra đủ 14 CASE, cấu trúc quiz và ID thủ phạm.
- Đã kiểm tra tệp WebP được tạo có thể mở/giải mã; các ảnh đã chuyển đổi có đường dẫn tương ứng trong dữ liệu.
- Đã kiểm tra các đường dẫn CSS/JS cục bộ được liên kết từ HTML và cấu trúc ZIP.
- Trình duyệt headless trong môi trường đóng gói không khởi chạy ổn định, nên chưa thể xác nhận tương tác bằng trình duyệt thật hoặc xác nhận trực tiếp trên GitHub Pages. Cần kiểm tra sau khi triển khai trên tài khoản/repository của bạn.
