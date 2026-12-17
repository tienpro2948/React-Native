# 📒 ScheduleApp – Sổ Lịch Học cá nhân

- **Sinh viên:** Nguyễn Trần Nhật Tiến
- **Bài tập:** Bt06 – Bài 2: Xây dựng giao diện ứng dụng với React Native
- **Link ứng dụng Expo:** https://snack.expo.dev/@tienprosieucap/scheduleapp

## 1. Ý tưởng phong cách

Ứng dụng mô phỏng một **cuốn sổ tay sinh viên**: nền giấy kem, thẻ môn học như mẩu note dán băng keo nghiêng nhẹ, mỗi môn một màu bút dạ, ngày đang chọn như con tem dán nghiêng.

## 2. Đáp ứng yêu cầu

| Yêu cầu | Thực hiện ở |
|---|---|
| Header có tên ứng dụng, tên sinh viên | `Header` |
| 7 ngày trong tuần theo hàng ngang | `DayStrip` |
| Ít nhất 5 lịch học (môn, phòng, giờ, giảng viên) | `ClassCard` và `SCHEDULE` (13 lịch) |
| Màu sắc phân biệt môn học | `color` trong `SCHEDULE` |
| Chọn ngày thì danh sách đổi | `useState` trong `App` |
| Thông báo khi ngày không có lịch | `EmptyState` |

## 3. Các component

Toàn bộ code nằm trong `App.js`. Mỗi component bên dưới gồm hàm và phần `StyleSheet` tương ứng.

### 3.1 Header
- **Chức năng:** hiển thị tên ứng dụng và tên sinh viên.
- **Code:** (copy hàm `Header` và `headerStyles` từ App.js)
- **Thay đổi giao diện:** nền xanh đen, bo góc dưới, gạch highlight vàng, tên sinh viên có icon.

![Header: trước và sau](images/header.png)

### 3.2 DayStrip
- **Chức năng:** hiển thị 7 ngày theo hàng ngang, chạm vào ngày để đổi danh sách lịch.
- **Code:** (copy hàm `DayStrip` và `dayStripStyles` từ App.js)
- **Thay đổi giao diện:** ô viền nét đứt, ngày đang chọn màu đỏ san hô và nghiêng -3 độ như con tem, có chấm nhỏ đánh dấu hôm nay.

![DayStrip: trước và sau](images/daystrip.png)

### 3.3 ClassCard
- **Chức năng:** thẻ hiển thị tên môn, giờ học, phòng và giảng viên, màu theo môn.
- **Code:** (copy hàm `ClassCard` và `cardStyles` từ App.js)
- **Thay đổi giao diện:** vạch màu theo môn, chip giờ học, đổ bóng, thẻ nghiêng xen kẽ trái phải, băng keo vàng trang trí.

![ClassCard: trước và sau](images/card.png)

### 3.4 EmptyState
- **Chức năng:** thông báo khi ngày được chọn không có lịch học.
- **Code:** (copy hàm `EmptyState` và `emptyStyles` từ App.js)
- **Thay đổi giao diện:** từ dòng chữ đơn thành khung nét đứt, icon 🌿 và lời nhắc chọn ngày khác.

![EmptyState: trước và sau](images/empty.png)

### 3.5 App
- **Chức năng:** ghép các component, lưu ngày đang chọn bằng `useState`, hiển thị danh sách bằng `FlatList`.
- **Code:** (copy hàm `App` và `appStyles` từ App.js)
- **Thay đổi giao diện:** thêm tiêu đề ngày kèm số môn học, nền giấy kem, khoảng cách giữa các phần.

![App: trước và sau](images/app.png)

## 4. Kết quả

| Thứ Hai (có 5 môn) | Thứ Tư (không có lịch) |
|---|---|
| ![Thứ Hai](images/ketqua-thu2.png) | ![Thứ Tư](images/ketqua-thu4.png) |

## 5. Cách chạy

**Cách 1: Xem trên Expo Snack (không cần cài đặt)**
1. Mở link Expo ở phần đầu.
2. Chờ phần Preview hiển thị, chọn Android để xem.
3. Muốn xem trên điện thoại: cài app **Expo Go**, rồi quét mã QR trong Snack.

**Cách 2: Chạy trên máy tính** (cần có `package.json` trong thư mục Bt06)

```bash
npm install
npx expo start
```

Quét mã QR bằng Expo Go. Nếu không quét được, chạy `npx expo start --tunnel`.

## 6. Công nghệ
- React Native, Expo
- JavaScript (Hooks: `useState`, `useMemo`)
