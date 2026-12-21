
# Bài thực hành 01 – AllertApp 🚀

## 1. Link Expo
https://snack.expo.dev/@tienprosieucap/allertapp

## 2. Component và sự thay đổi giao diện

### App.js – quản lý trạng thái và hộp thoại
```js
Alert.alert('Thành công 🚀', 'Thông tin đã được lưu.');
```
![Trang chủ](images/trangchu.png)
![Lưu](images/luu.png)

```js
Alert.alert('Xác nhận xóa', 'Bạn có chắc muốn xóa dữ liệu?', [ /* Hủy bỏ, Đồng ý */ ]);
```
![Xóa](images/xoa.png)

```js
Alert.alert('Kết thúc phiên', 'Bạn muốn kết thúc phiên làm việc?', [ /* Ở lại, Kết thúc */ ]);
```
![Thoát](images/thoat.png)

### ActionButton.js – nút lún xuống khi nhấn
```js
pressed && styles.pressed
```

### Planet.js – đổi màu, biểu cảm theo lựa chọn
```js
const { face, color } = MOODS[mood];
```

### FlightLog.js – hiển thị kết quả lựa chọn
```js
{logs.map((log) => ( /* mỗi lựa chọn là một dòng */ ))}
```

### theme.js – bảng màu dùng chung
```js
export const COLORS = { /* ... */ };
```
