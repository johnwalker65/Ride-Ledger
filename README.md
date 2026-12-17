# Chốt Cung — Kế hoạch & Chia tiền tour Biker

Web app (PWA) toàn diện cho anh em chạy cung: lên lộ trình từng ngày, phân công đồ đoàn, chia cặp ngủ phòng qua đêm, lưu đội hình gọi nhanh, quản lý dự trù + quỹ chung và chia tiền tối ưu cuối chuyến. Hỗ trợ **sổ chung đồng bộ thời gian thực** qua Firebase Firestore và **chạy offline khi mất sóng trên đèo**.

Link chạy trực tiếp: https://rideledger.pages.dev/ (địa chỉ cũ johnwalker65.github.io/tour-fee-cal/ tự chuyển hướng sang đây)

## 5 Phân hệ chính

1. **Lộ trình:** Lên lịch chạy từng ngày (giờ, trạm xăng, đèo, quán ăn, homestay, số km), tự tính tổng km cả cung, tick các trạm đã chạy qua và bấm 1 chạm mở thẳng **Google Maps**.
2. **Chuẩn bị (Đồ đoàn & Chia phòng):**
   - **Đồ đoàn & Xe:** Nạp nhanh bộ checklist 8 món đồ nghề biker (vá lụi, bơm điện, y tế, kiểm tra NSD/nhớt/phanh...), anh em tự bấm nhận mang đồ và tick tiến độ.
   - **Chia phòng ngủ:** Chia cặp tự động (2 hoặc 3 người/phòng) hoặc tự xếp phòng đôi / phòng tập thể / lều qua đêm, báo rõ ai chưa có phòng.
3. **Đội xe:** Gắn vai trò (`Lead dẫn đoàn`, `Chốt đoàn`, `Thủ quỹ`, `Kỹ thuật / Y tế`), ghi dòng xe & biển số, kèm nút **Gọi** nhanh 1 chạm khi lạc đoàn.
4. **Chi tiêu (Thực chi / Quỹ đoàn / Dự trù):**
   - **Dự trù:** Ước tính ngân sách trước chuyến để báo mỗi xe cần chuẩn bị bao nhiêu tiền, đo % thực chi so với dự trù.
   - **Quỹ đoàn:** Thu quỹ đầu chuyến cho Thủ quỹ giữ, khi chi tiêu chọn trả từ `Quỹ đoàn` hoặc cá nhân ứng riêng đều được.
5. **Chốt sổ:** Tự cấn trừ cả tiền Quỹ đoàn còn dư/thiếu trong tay Thủ quỹ lẫn tiền cá nhân tự ứng để ra danh sách chuyển khoản cuối cùng ít lệnh nhất; xuất nhanh bản **Kế hoạch tour đầy đủ** hoặc **Bảng chốt sổ** gửi vào nhóm Zalo.

## Tính năng mới (v6.1)

- **Nút chuyển Anh / Việt** ở thanh trên cùng (`EN / VI`). Lựa chọn được nhớ trên từng máy; tin nhắn chia sẻ và bảng chốt sổ cũng đổi theo ngôn ngữ đang chọn.
- **Nhập lộ trình từ Google My Maps:** trong My Maps bấm menu ⋮ cạnh tên bản đồ, chọn *Export to KML/KMZ*, rồi vào tab Lộ trình bấm **Nhập từ My Maps**. Có thể chọn nhiều file cùng lúc (xếp theo tên file, ví dụ ngay1.kml, ngay2.kml), mỗi lớp trong mỗi file thành một ngày. Mỗi lớp (layer) thành một ngày, mỗi điểm thành một điểm dừng (tự đoán loại: xăng, ăn uống, đèo, nghỉ đêm). Km lấy theo đường vẽ nếu bản đồ có, không thì tính đường chim bay. Link rút gọn `maps.app.goo.gl` không đọc trực tiếp được.

## Giao diện v6.2

- **Giao diện sáng** kiểu biker phiêu lưu: nền giấy cát, đường đèo ở đầu trang, màu cam hoàng hôn và xanh rừng, font Barlow Condensed cho tiêu đề và số tiền.
- **Người ngồi sau (Pillion):** ở tab Đội xe, chọn ô *Chỗ ngồi* khi thêm người, hoặc bấm nút **+ Ngồi sau** trên thẻ của rider. Người ngồi sau được ghép với rider, tính là một thành viên của đoàn (chia tiền, xếp phòng, quỹ đoàn như bình thường). Mỗi xe tối đa một người ngồi sau; xoá rider thì người ngồi sau tự thành rider riêng. Cần deploy lại `firestore.rules` để sổ chung đồng bộ trường `pillionOf`.

## Đội hình & tên xe (v6.6)

- Ngay trong tab **Crew**: xếp thứ tự chạy từ đầu đoàn (nút ▲ ▼), vị trí 1 là đầu đoàn, xe cuối là chốt đoàn. Chọn vai ngay trên từng dòng: chọn **Lead dẫn đoàn** thì tự lên đầu, chọn **Chốt đoàn** thì tự xuống cuối, mỗi vai chỉ một người. Có nút chia sẻ đội hình vào nhóm chat, nút gọi và nút thêm người ngồi sau ngay trên từng dòng.
- Chỉ chủ hành trình và người được cấp quyền mới đổi đội hình (chặn trong app, chưa chặn ở Firestore). 
- Lựa chọn chỗ ngồi hiện tên xe thay cho chữ rider: **Tự lái xe (CB500X)**, **Ngồi sau Tí (CB500X)**. Điền tên xe ở hồ sơ thành viên. **Cần deploy lại `firestore.rules`** (thêm trường `pos`).
## Giờ xuất phát & phân quyền (v6.5)

- Đầu mỗi ngày trong tab Route có dòng **Xuất phát**: bấm **Đặt giờ xuất phát**, tick **Thông báo cho cả đoàn** để mọi máy đang mở app nhận banner, tuỳ chọn gửi luôn vào nhóm chat.
- **Chỉ chủ hành trình và người được cấp quyền** mới sửa lộ trình, nhập My Maps, đổi ngày bắt đầu và đặt giờ xuất phát. Thành viên khác vẫn tick hoàn thành điểm dừng và báo điểm phát sinh.
- Người tạo mã hành trình tự thành chủ. Hành trình cũ chưa có chủ: mở **Mã hành trình** rồi bấm **Tôi là người tạo, nhận quyền chủ**. Lần đầu mở hành trình chung, mỗi thành viên chọn tên của mình một lần; chủ vào **Mã hành trình** > **Quyền chỉnh lộ trình** và bấm **Cấp quyền sửa** cho ai tuỳ ý.
- Phân quyền được chặn ở `firestore.rules` bằng đăng nhập ẩn danh Firebase. **Phải bật Authentication > Sign-in method > Anonymous** trong Firebase Console và deploy lại rules. Danh tính nằm trong trình duyệt của máy: xoá dữ liệu trình duyệt hoặc gỡ app cài trên màn hình chính sẽ mất quyền chủ.
## Điểm phát sinh (v6.4)

Ở tab Route bấm **Điểm phát sinh** để thêm điểm dừng ngoài kế hoạch (nổ lốp, sập cầu, đổi đường...). Điểm có nhãn PHÁT SINH và tên người thêm. Ai đang mở app với cùng mã hành trình sẽ thấy banner báo ngay; bấm **Bật thông báo đoàn** để có thêm thông báo của trình duyệt. App không có máy chủ đẩy thông báo nên người đóng app sẽ thấy banner ở lần mở sau, vì vậy form có sẵn tuỳ chọn gửi luôn vào nhóm chat. **Cần deploy lại `firestore.rules`** (thêm trường `adhoc`, `by`).

## Logo

Logo The Nomad Republic nằm ở `assets/the-nomad-republic.png`. Chạy `python tools/make-assets.py` để tạo lại logo trong app và các icon (`icons/`) trên nền bình minh hợp với giao diện.

## Cập nhật code & luật bảo mật

1. Tăng `VERSION` trong `sw.js` rồi đẩy lên GitHub:
   ```powershell
   git add -A
   git commit -m "Cap nhat"
   git push
   ```
2. Nếu sửa `firestore.rules`, triển khai lên Firebase:
   ```powershell
   npx.cmd -y firebase-tools@latest deploy --only firestore:rules
   ```

## App Check (chống bot ghi dữ liệu, v7.3)
App đã có sẵn code App Check nhưng đang tắt (`APP_CHECK_SITE_KEY` trong `index.html` để trống). Bật như sau:
1. Vào https://www.google.com/recaptcha/admin, tạo khoá **reCAPTCHA v3**, thêm tên miền `rideledger.pages.dev` (và `localhost` nếu cần thử). Lấy **Site key** và **Secret key**.
2. Firebase Console > **App Check** > tab **Apps** > chọn app web > **reCAPTCHA** > dán **Secret key**.
3. Dán **Site key** vào hằng số `APP_CHECK_SITE_KEY` trong `index.html`, commit và push, đợi Cloudflare triển khai.
4. Dùng app vài ngày, xem trang App Check thấy phần lớn yêu cầu đã "Verified" thì mới bấm **Enforce** cho **Cloud Firestore** và **Authentication**. Bật enforce quá sớm sẽ chặn những điện thoại chưa cập nhật bản mới.

## Push notifications (v7.9)

Crew members can tap "Turn on notifications" in a shared trip and get a push for unplanned stops,
departure times and new people joining, even with the app closed. On iPhone this needs the app
added to the Home Screen (iOS 16.4+).

- `functions/api/notify.js` is a Cloudflare Pages Function that sends the pushes.
- It needs one secret in Cloudflare Pages (Settings → Variables and Secrets, Production):
  `VAPID_PRIVATE_KEY`. The matching public key is in `index.html` and `notify.js`.
- Subscriptions are stored in `trips/{code}/push/{uid}`; deploy `firestore.rules` before the app.
