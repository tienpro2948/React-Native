
# Bài 02 - Bt05: AnimateApp (Lên đỉnh Fansipan)

## Link ứng dụng Expo
https://snack.expo.dev/@tienprosieucap/animateapp

## Giới thiệu
AnimateApp là ứng dụng theo dõi mục tiêu học tập. Mục tiêu là 5 buổi ôn React Native,
mỗi buổi học xong thì người dùng "leo" thêm một chặng núi, từ chân núi 1.900m
lên đỉnh Fansipan 3.143m.
Ứng dụng dùng thư viện Animated có sẵn của React Native, gồm 3 component:
ProgressCard, ActionButton và AnimatedMessage.

## Mô tả các component

### 1. ProgressCard - Thẻ tiến độ
Hiển thị độ cao hiện tại, tên trạm đang đứng, số buổi đã học (ví dụ 2/5)
và một thanh tiến độ có 6 chấm tròn tương ứng 6 trạm.
- Hiệu ứng di chuyển: mỗi khi học xong một buổi, biểu tượng người leo núi 🧗
  trượt từ trạm cũ sang trạm mới, đồng thời thanh xanh dài ra theo.
- Các chấm tròn của trạm đã qua chuyển sang màu xanh có viền trắng.

```jsx
Animated.timing(anim, {
  toValue: done / TOTAL,
  duration: 900,
  easing: Easing.out(Easing.cubic),
  useNativeDriver: false,
}).start();

const climberX = anim.interpolate({ inputRange: [0, 1], outputRange: [0, w - 30] });
<Animated.Text style={{ transform: [{ translateX: climberX }] }}>🧗</Animated.Text>
```

### 2. ActionButton - Nút bắt đầu
Nút bo tròn màu cam. Chữ trên nút thay đổi theo trạng thái:
"Bắt đầu leo", "Đang leo... 3s", "Leo chặng tiếp theo", và "Leo lại từ đầu" khi đã lên đỉnh.
- Hiệu ứng nhún: khi nhấn giữ, nút thu nhỏ lại; khi thả tay, nút bật về kích thước cũ.
- Hiệu ứng nhịp thở: trong lúc đang đếm ngược, nút chuyển sang dạng viền cam
  và mờ đi rồi rõ lại liên tục. Lúc này nút bị khóa, không bấm được.

```jsx
const to = (v) => Animated.spring(press, { toValue: v, friction: 4, useNativeDriver: true }).start();
<Pressable onPressIn={() => to(0.92)} onPressOut={() => to(1)}>
```

### 3. AnimatedMessage - Thông báo hoàn thành
Xuất hiện sau mỗi buổi học, cho biết trạm vừa tới, độ cao và số chặng còn lại.
- Hiệu ứng xuất hiện: thông báo hiện ra từ kích thước nhỏ, phóng to có độ nảy,
  đồng thời trồi từ dưới lên và rõ dần.
- Khi lên tới đỉnh, thông báo chuyển sang dạng lớn nền trắng với dòng
  "🚩 Chinh phục Fansipan!" và lắc qua lại 3 lần như lá cờ bay.

```jsx
Animated.parallel([
  Animated.spring(scale, { toValue: 1, friction: 4, useNativeDriver: true }),
  Animated.timing(rise, { toValue: 0, duration: 450, useNativeDriver: true }),
]).start();
```

## Cách hoạt động
1. Bấm "Bắt đầu leo", nút đếm ngược 3 giây (mô phỏng một buổi học).
2. Hết giờ, người leo núi di chuyển lên trạm tiếp theo và thông báo bật lên.
3. Lặp lại đủ 5 lần để lên đỉnh và nhận thông báo chinh phục.
4. Bấm "Leo lại từ đầu" để quay về chân núi.

## Hình ảnh

### Giao diện ban đầu
![Ban đầu](hinh1.png)

### Sau 2 buổi học
![Tới Trạm 2](hinh2.png)

### Lên tới đỉnh
![Lên đỉnh](hinh3.png)
