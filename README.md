# Chốt Cung — Chia tiền tour Biker

Web app (PWA) ghi chi phí chạy cung, chia bình quân đầu người và tính lệnh chuyển khoản ít bước nhất cho đội xe. Hỗ trợ **sổ chung đồng bộ thời gian thực** qua Firebase Firestore và **chạy offline khi mất sóng trên đèo**.

Link chạy trực tiếp: https://johnwalker65.github.io/tour-fee-cal/

## Tính năng chính

- **Sổ chung thời gian thực (không cần đăng nhập):** bấm **Bật sổ chung** ở góc trên bên phải để tạo mã cung 6 ký tự (ví dụ `K7M4P9`) và gửi link `?cung=K7M4P9` vào nhóm Zalo. Cả đoàn cùng mở, ai ghi xăng / ăn uống là máy mọi người tự nhảy số tức thì.
- **Chạy offline trên đèo:** mất sóng 4G vẫn mở app và ghi chi tiêu bình thường (lưu tạm vào IndexedDB trên máy); vừa có sóng trở lại app tự đồng bộ lên đám mây mà không đè dữ liệu của người khác.
- **Nhập tiền gõ tắt:** `150k`, `1.5tr`, `1.500.000` đều hiểu.
- **Tối ưu chuyển khoản:** tự gom công nợ để số lệnh chuyển khoản cuối chuyến là ít nhất.

## Cấu trúc dự án

| File | Vai trò |
|---|---|
| `index.html` | Giao diện phong cách Biker + logic chia tiền + đồng bộ Firestore |
| `manifest.webmanifest` | Cấu hình PWA cài ra màn hình chính điện thoại |
| `sw.js` | Service Worker lưu app, font và Firebase SDK để chạy offline |
| `firestore.rules` | Quy tắc bảo mật Firestore (chống dò danh sách cung, kiểm tra schema) |
| `firebase.json` / `.firebaserc` | Cấu hình project Firebase (`chot-cung-biker-65`, cụm `asia-southeast1`) |
| `icons/` | Bộ icon bát giác Biker (tạo từ `tools/make-icons.ps1`) |

## Cập nhật code lên GitHub Pages

Mỗi khi chỉnh sửa giao diện hoặc tính năng:
1. Tăng `VERSION` trong `sw.js` để điện thoại nhận bản mới.
2. Đẩy lên GitHub:
   ```powershell
   git add -A
   git commit -m "Cap nhat"
   git push
   ```
3. Nếu có sửa `firestore.rules`, triển khai lại luật lên Firebase:
   ```powershell
   npx.cmd -y firebase-tools@latest deploy --only firestore:rules
   ```
