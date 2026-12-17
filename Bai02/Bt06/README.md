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

## 3. Code các component

Toàn bộ code nằm trong [App.js](App.js), theo thứ tự: `Header`, `DayStrip`, `ClassCard`, `EmptyState`, `App`. Mỗi component có phần `StyleSheet` riêng ngay bên dưới.

### 3.1 Header
Hiển thị tên ứng dụng và tên sinh viên.
```js
<View style={headerStyles.wrap}>
  <Text style={headerStyles.appName}>{appName}</Text>
  <View style={headerStyles.highlight} />
  <Text style={headerStyles.student}>✏️ Sinh viên: {studentName}</Text>
</View>
```

### 3.2 DayStrip
Hiển thị 7 ngày theo hàng ngang. Chạm vào ngày để đổi danh sách lịch.
```js
<TouchableOpacity
  onPress={() => onSelect(i)}
  style={[dayStripStyles.day, active && dayStripStyles.dayActive]}
>
```

### 3.3 ClassCard
Thẻ hiển thị môn, giờ, phòng và giảng viên. Màu theo môn lấy từ `item.color`.
```js
<View style={[cardStyles.card, { transform: [{ rotate: tilt }] }]}>
  <View style={[cardStyles.stripe, { backgroundColor: item.color }]} />
  ...
</View>
```

### 3.4 EmptyState
Thông báo khi ngày được chọn không có lịch.
```js
<View style={emptyStyles.box}>
  <Text style={emptyStyles.emoji}>🌿</Text>
  <Text style={emptyStyles.title}>{dayName} không có lịch học</Text>
  ...
</View>
```

### 3.5 App
Lưu ngày đang chọn bằng `useState`, lọc lịch theo ngày và hiển thị bằng `FlatList`.
```js
const [selected, setSelected] = useState(todayIndex);
const classes = SCHEDULE[selected] ?? [];
```

## 4. Thay đổi giao diện

| Trước (chỉ đổi bảng màu) | Sau (hoàn thiện) |
|---|---|
| ![Trước](images/truoc.png) | ![Sau](images/sau-thu2.png) |

Bản trước chỉ thay đổi `COLORS` trong App.js:
- Nền từ trắng sang kem, thẻ từ trắng sang kem nhạt.
- Chữ từ đen sang xanh đen.
- Nút đang chọn từ xanh dương sang đỏ san hô.
- Viền từ xám sang be.
- Băng keo từ trong suốt sang vàng.

Thẻ nghiêng, đổ bóng và vạch màu theo môn vẫn giữ nguyên ở cả hai bản.

## 5. Kết quả

| Thứ Hai (có 5 môn) | Thứ Tư (không có lịch) |
|---|---|
| ![Thứ Hai](images/sau-thu2.png) | ![Thứ Tư](images/sau-thu4.png) |

## 6. Cách chạy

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

## 7. Công nghệ
- React Native, Expo
- JavaScript (Hooks: `useState`, `useMemo`)
