
# StudentApp (Bai04 / Bt03)

- **Tên bài nộp:** StudentApp
- **Link Expo / Snack:** `https://snack.expo.dev/@tienprosieucap/studentapp
- **Thư viện chính:** `expo-sqlite` (native), `react-native-paper` (`4.9.2`), `@expo/vector-icons` (`^15.0.2`)

## Chức năng & Cơ sở dữ liệu
- 2 bảng quan hệ 1–n: `classes(id, name)` và `students(id, class_id, code, fullname, email, phone, score)`.
- Tách riêng module `DB` khỏi UI; truy vấn tham số (`?`) trên native, fallback `localStorage` trên Snack Web.
- Seed sẵn **3 lớp** (`CNTT-K18A`, `KTPM-K18B`, `HTTT-K18C`) và **21 sinh viên**, giữ nguyên sau khi khởi động lại.
- CRUD lớp & sinh viên, tìm kiếm theo mã/họ tên, lọc theo lớp, sắp xếp theo tên/điểm, thống kê sĩ số + ĐTB từng lớp, kiểm tra dữ liệu & chống trùng mã SV.

## Đoạn code trọng tâm

```js
// Kiểm tra trùng mã SV & thêm bằng truy vấn tham số
const dup = await db.getFirstAsync('SELECT id FROM students WHERE code = ?', [input.code]);
if (dup) throw new Error(`Mã sinh viên "${input.code}" đã tồn tại.`);

await db.runAsync(
  `INSERT INTO students (class_id, code, fullname, email, phone, score) VALUES (?, ?, ?, ?, ?, ?)`,
  [input.class_id, input.code, input.fullname, input.email, input.phone, input.score]
);
