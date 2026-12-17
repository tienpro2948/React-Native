
# 🎫 BookingApp – Ga Lịch Hẹn

- **Sinh viên:** Nguyễn Trần Nhật Tiến
- **Bài tập:** Bt07 – Bài 2: Xây dựng giao diện ứng dụng với React Native
- **Link ứng dụng Expo:** https://snack.expo.dev/@tienprosieucap/bookingapp

## 1. Ý tưởng phong cách

Ứng dụng là một **ga tàu cũ**. Mỗi dịch vụ là một **vé tàu** có cuống, đường răng cưa và số hiệu. Ngày là **tem thư**, khung giờ đã kín bị **gạch ngang**, và phiếu xác nhận đóng **dấu ĐÃ ĐẶT**. Chữ dùng font monospace như máy đánh chữ. Khác với Bt06 (sổ tay), Bt07 lấy cảm hứng từ vé tàu Đông Dương.

## 2. Đáp ứng yêu cầu

| Yêu cầu | Thực hiện ở |
|---|---|
| Trang chủ có banner và danh sách dịch vụ | `HomeScreen` |
| Dịch vụ có tên, hình, thời lượng, giá | `ServiceCard` |
| Nhấn dịch vụ mở chi tiết | `ServiceDetailScreen`, truyền `service` qua `navigate` |
| Chọn ngày, giờ, nhập tên | `DateSelector`, `TimeSlot`, `TextInput` trong `BookingScreen` |
| Hiển thị thông tin đặt lịch | `BookingSummary`, `ConfirmationScreen` |
| Quay lại và đổi lịch trước khi xác nhận | Nút ← trên thanh tiêu đề, đổi ngày, giờ, tên ngay trong `BookingScreen` |
| Stack Navigation, truyền tham số | `createNativeStackNavigator`, `route.params` |
| Pressable, useState, props | Toàn bộ nút bấm và trạng thái |

## 3. Luồng màn hình

`HomeScreen` → `ServiceDetailScreen` → `BookingScreen` → `ConfirmationScreen`

- Từ Home sang Detail và Booking: truyền `service`.
- Từ Booking sang Confirmation: truyền `service`, `dateLabel`, `time`, `name`.
- Ở Confirmation, nút "Đặt lịch khác" quay về Home bằng `popToTop()`.

## 4. Code các component

Toàn bộ code nằm trong [App.js](App.js). Dưới đây là phần chính của từng component.

### 4.1 ServiceCard
Nhận props `service` và `onPress`. Thẻ có cuống bên trái và đường răng cưa ở giữa.
```js
<Pressable onPress={onPress} style={({ pressed }) => [styles.ticket, pressed && styles.pressed]}>
  <Image source={{ uri: service.image }} style={styles.thumb} />
  <View style={styles.perf} />
  <View style={[styles.notch, { top: -10 }]} />
  <View style={[styles.notch, { bottom: -10 }]} />
  ...
</Pressable>
```

### 4.2 DateSelector
Nhận props `days`, `selectedIndex`, `onSelect`. Hiển thị 7 ô tem thư, ngày được chọn đổi màu đỏ đô.
```js
<Pressable onPress={() => onSelect(i)} style={[styles.dateBox, active && styles.dateBoxActive]}>
  <Text style={[styles.dateWd, active && styles.onDark]}>{WEEKDAYS[d.getDay()]}</Text>
  <Text style={[styles.dateNum, active && styles.onDark]}>{d.getDate()}</Text>
</Pressable>
```

### 4.3 TimeSlot
Nhận props `time`, `selected`, `disabled`, `onPress`. Khung giờ đã kín bị gạch ngang và không bấm được.
```js
<Pressable
  disabled={disabled}
  onPress={onPress}
  style={[styles.slot, selected && styles.slotActive, disabled && styles.slotDisabled]}
>
  <Text style={[styles.slotText, selected && styles.onDark, disabled && styles.slotTextOff]}>{time}</Text>
</Pressable>
```

### 4.4 BookingSummary
Nhận props `service`, `dateLabel`, `time`, `name`. Phiếu cập nhật ngay khi người dùng đổi ngày, giờ hoặc tên.
```js
<View style={styles.summary}>
  <SummaryRow label="Dịch vụ" value={service.name} />
  <SummaryRow label="Ngày" value={dateLabel || '—'} />
  <SummaryRow label="Giờ" value={time || '—'} />
  <SummaryRow label="Khách" value={name || '—'} />
  <SummaryRow label="Tổng tiền" value={formatPrice(service.price)} strong />
</View>
```

### 4.5 Các màn hình
- **HomeScreen:** banner ga tàu và danh sách `ServiceCard`.
- **ServiceDetailScreen:** ảnh lớn, thời lượng, giá, mô tả và nút đặt lịch.
- **BookingScreen:** `useState` lưu ngày, giờ, tên. Nút XÁC NHẬN chỉ bật khi đã chọn giờ và nhập tên.
- **ConfirmationScreen:** đọc dữ liệu từ `route.params`, hiển thị dấu ĐÃ ĐẶT và mã đặt lịch.

## 5. Thay đổi giao diện

So với bản đầu (nền trắng, chữ đen, nút xanh dương), bản hoàn thiện có:
- Bảng màu kem và xanh rêu, chữ monospace như máy đánh chữ.
- Banner có viền nét đứt vàng và tem "ĐANG MỞ 08–18h".
- Thẻ dịch vụ có cuống, răng cưa và số hiệu "Nº DV01".
- Ngày được chọn là tem thư đỏ đô, khung giờ đã kín bị gạch ngang.

![Trang chủ](images/sau-home.png)

## 6. Kết quả

| Chọn giờ và nhập tên | Phiếu xác nhận |
|---|---|
| ![Đặt lịch](images/sau-booking.png) | ![Xác nhận](images/sau-confirm.png) |

## 7. Cách chạy

1. Mở link Expo ở phần đầu.
2. Chờ phần Preview hiển thị, chọn Android.
3. Muốn xem trên điện thoại: cài app **Expo Go**, rồi quét mã QR trong Snack.

## 8. Công nghệ
- React Native, Expo Snack
- `@react-navigation/native`, `@react-navigation/native-stack`, `react-native-screens`, `react-native-safe-area-context`
- JavaScript (Hooks: `useState`, `useMemo`)
