# Chia tiền tour

App ghi chi phí chuyến đi, chia bình quân đầu người và tính ai cần chuyển cho ai.
Chạy trên điện thoại như app thật (PWA), dùng được khi không có mạng.

## Cấu trúc

| File | Vai trò |
|---|---|
| `index.html` | Toàn bộ giao diện và logic |
| `manifest.webmanifest` | Tên app, icon, màu, chế độ toàn màn hình |
| `sw.js` | Lưu app để chạy offline |
| `icons/` | Icon app (tạo bằng `tools/make-icons.ps1`) |

## Đưa app lên điện thoại

Điện thoại chỉ cài được PWA khi app chạy qua link **https**. App này đưa lên GitHub Pages (miễn phí):

1. Repo GitHub: https://github.com/johnwalker65/tour-fee-cal
2. Đẩy code lên:
   ```powershell
   git remote add origin https://github.com/johnwalker65/tour-fee-cal.git
   git push -u origin main
   ```
3. Trên trang repo GitHub: vào **Settings → Pages**, mục **Source** chọn **Deploy from a branch**, mục **Branch** chọn `main` và `/ (root)` rồi bấm **Save**.
   Khoảng 1 phút sau app chạy ở https://johnwalker65.github.io/tour-fee-cal/
4. Mở link đó trên điện thoại:
   - **Android (Chrome):** bấm tên chuyến đi ở trên cùng, chọn "Cài app lên màn hình chính". Hoặc menu ⋮, chọn "Thêm vào màn hình chính".
   - **iPhone (Safari):** nút Chia sẻ, chọn "Thêm vào MH chính".
5. Gửi link cho cả nhóm, ai cũng cài được.

Mỗi lần sửa code: tăng `VERSION` trong `sw.js`, rồi chạy `git add -A`, `git commit -m "Cap nhat"`, `git push`. GitHub Pages tự cập nhật sau khoảng 1 phút.

## Muốn có file APK

Sau khi đã có link https, vào https://www.pwabuilder.com, dán link, chọn Android, tải file APK về cài. Không cần Android Studio.

## Lưu ý

- Dữ liệu nằm trong máy từng người. Muốn chuyển cho người khác: bấm tên chuyến, chọn "Xuất file", gửi qua Zalo, người kia chọn "Nhập file".
- Xoá dữ liệu trình duyệt/gỡ app sẽ mất dữ liệu, nên xuất file sau mỗi chuyến.
