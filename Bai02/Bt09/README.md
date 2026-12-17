
# 🪧 FlashCardApp – Bảng phấn học từ

- **Sinh viên:** Nguyễn Trần Nhật Tiến
- **Bài tập:** Bt09 – Bài 2: Vận dụng Animated API để xây dựng trải nghiệm học tập có tương tác
- **Link ứng dụng Expo:** https://snack.expo.dev/@tienprosieucap/flashcardapp

## 1. Ý tưởng phong cách

Ứng dụng là một **bảng phấn lớp học**. Nền xanh đen như bảng đen, khung gỗ quanh các thẻ, chữ viết bằng "phấn" trắng và vàng. Bt09 khác Bt06 (sổ tay), Bt07 (vé tàu) và Bt08 (bưu thiếp) ở nền tối và cách học bằng thẻ lật.

## 2. Đáp ứng yêu cầu

| Yêu cầu | Thực hiện ở |
|---|---|
| Màn hình chọn bộ từ vựng | `DeckSelectScreen` và `DeckCard` |
| Flashcard có từ tiếng Anh và nghĩa tiếng Việt | `Flashcard`: mặt trước là `en`, mặt sau là `vi` và câu ví dụ |
| Nhấn thẻ để lật bằng hiệu ứng động | `Animated.timing` với `rotateY` từ 0 đến 360 độ |
| Nút "Tiếp theo" và "Quay lại" | `StudyControls` |
| Tiến độ học, ví dụ 3/10 thẻ | `ProgressBar` (độ rộng thanh tăng bằng `Animated`) |
| Hiệu ứng hoàn thành | `ResultSummary`: dấu HOÀN THÀNH phóng to rồi thu về |
| Nút "Đã nhớ" và "Cần ôn tập" | `StudyControls`, kết quả lưu trong `StudyScreen` |
| Component bắt buộc | `DeckCard`, `Flashcard`, `ProgressBar`, `StudyControls`, `ResultSummary` |

## 3. Luồng học

`DeckSelectScreen` → `StudyScreen` → `ResultSummary`

- Chọn bộ thì `App` lưu bộ đang học bằng `useState`.
- Bấm "Đã nhớ" hoặc "Cần ôn tập" sẽ chấm thẻ và chuyển sang thẻ tiếp theo.
- "Tiếp theo" chuyển thẻ mà không chấm, nên thẻ đó được tính là "Chưa chấm".
- Ở thẻ cuối, nút đổi thành "Xem kết quả" và mở màn tổng kết.

## 4. Code các component

Toàn bộ code nằm trong [App.js](App.js). Dưới đây là phần chính của từng component.

### 4.1 DeckCard
Thẻ bộ từ trên màn chọn. Nhận props `deck` và `onPress`.
```js
<Pressable onPress={onPress} style={({ pressed }) => [styles.deckCard, pressed && styles.pressed]}>
  <View style={[styles.deckBadge, { borderColor: deck.color }]}>
    <Text style={[styles.deckCount, { color: deck.color }]}>{deck.cards.length}</Text>
  </View>
  ...
</Pressable>
```

### 4.2 Flashcard
Hai mặt thẻ xếp chồng lên nhau. Mặt trước quay từ 0 đến 180 độ, mặt sau quay từ 180 đến 360 độ. `backfaceVisibility: 'hidden'` giấu mặt đang quay ra sau.
```js
const flip = useRef(new Animated.Value(0)).current;
const frontRotate = flip.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '180deg'] });
const backRotate = flip.interpolate({ inputRange: [0, 1], outputRange: ['180deg', '360deg'] });

Animated.timing(flip, { toValue: next ? 1 : 0, duration: 450, useNativeDriver: true }).start();
```

### 4.3 ProgressBar
Thanh tiến độ tăng dần khi chuyển thẻ. Nhận props `current` và `total`.
```js
const width = anim.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] });

Animated.timing(anim, { toValue: current / total, duration: 400, useNativeDriver: false }).start();
```

### 4.4 StudyControls
Hàng trên là "Quay lại" và "Tiếp theo". Hàng dưới là "Cần ôn tập" và "Đã nhớ". Nút "Quay lại" bị mờ ở thẻ đầu tiên.
```js
<Pressable onPress={onBack} disabled={!canBack} style={[styles.navBtn, !canBack && styles.off]}>
  <Text style={styles.navText}>← Quay lại</Text>
</Pressable>
```

### 4.5 ResultSummary
Hiện khi học hết bộ. Dấu HOÀN THÀNH bắt đầu lớn gấp 2,4 lần rồi thu về kích thước thật, còn nội dung hiện dần bằng `Animated.timing`.
```js
const stampScale = stamp.interpolate({ inputRange: [0, 1], outputRange: [2.4, 1] });

Animated.spring(stamp, { toValue: 1, friction: 4, tension: 60, useNativeDriver: true }).start();
```

### 4.6 Màn hình
- **DeckSelectScreen:** danh sách `DeckCard` bằng `FlatList`.
- **StudyScreen:** giữ `index`, `results` và `finished` bằng `useState`.

## 5. Hình ảnh giao diện

| Chọn bộ từ | Mặt trước |
|---|---|
| ![Chọn bộ](images/chon-bo.png) | ![Mặt trước](images/mat-truoc.png) |

| Mặt sau | Hoàn thành |
|---|---|
| ![Mặt sau](images/mat-sau.png) | ![Hoàn thành](images/hoan-thanh.png) |

Giao diện thay đổi theo trạng thái. Thẻ đã chấm có nhãn "ĐÃ NHỚ" màu xanh hoặc "ÔN LẠI" màu hồng ở góc, còn thanh tiến độ tăng dần theo số thẻ đã xem.

## 6. Cách chạy

1. Mở link Expo ở phần đầu.
2. Chờ Preview hiển thị, chọn Android.
3. Muốn xem trên điện thoại: cài app **Expo Go**, rồi quét mã QR trong Snack.

## 7. Công nghệ
- React Native, Expo Snack
- Animated API: `Animated.Value`, `timing`, `spring`, `parallel`, `interpolate`
- Hooks: `useState`, `useRef`, `useEffect`
