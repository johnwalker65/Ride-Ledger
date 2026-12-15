# Chốt Cung — Kế hoạch & Chia tiền tour Biker

Web app (PWA) toàn diện cho anh em chạy cung: lên lộ trình từng ngày, phân công đồ đoàn, chia cặp ngủ phòng qua đêm, lưu đội hình gọi nhanh, quản lý dự trù + quỹ chung và chia tiền tối ưu cuối chuyến. Hỗ trợ **sổ chung đồng bộ thời gian thực** qua Firebase Firestore và **chạy offline khi mất sóng trên đèo**.

Link chạy trực tiếp: https://johnwalker65.github.io/tour-fee-cal/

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
