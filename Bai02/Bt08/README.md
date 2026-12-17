
# 🧳 TravellingApp – Bưu thiếp hành trình

- **Sinh viên:** Nguyễn Trần Nhật Tiến
- **Bài tập:** Bt08 – Bài 2: Xây dựng giao diện ứng dụng với React Native
- **Link ứng dụng Expo:** https://snack.expo.dev/@tienprosieucap/travellingapp

## 1. Ý tưởng phong cách

Ứng dụng là một **quầy bưu điện du lịch**. Mỗi địa điểm là một **tấm bưu thiếp** có ảnh, tem đỏ san hô, dấu bưu điện "ĐÃ GỬI" và câu mô tả viết nghiêng. Nút ♡ là cách bỏ bưu thiếp vào ngăn yêu thích. Bt08 khác Bt06 (sổ tay) và Bt07 (vé tàu) ở nền biển sương và chủ đề bưu thiếp.

## 2. Đáp ứng yêu cầu

| Yêu cầu | Thực hiện ở |
|---|---|
| Trang chủ có banner du lịch nổi bật | `HomeBanner` trong `HomeScreen` |
| Ít nhất 6 địa điểm | `DESTINATIONS` (8 địa điểm) hiển thị bằng `FlatList` |
| Danh sách yêu thích | `FavoritesScreen` và `FavoriteCard` |
| Thông tin cá nhân | `ProfileScreen` và `ProfileInfo` |
| Tab Navigation: Trang chủ, Yêu thích, Cá nhân | `createBottomTabNavigator` trong `TabsScreen` |
| Drawer Navigation: Giới thiệu, Cài đặt, Liên hệ | `createDrawerNavigator` trong `MainDrawer` |
| Nhấn địa điểm mở chi tiết | `DetailScreen` qua `createNativeStackNavigator` |
| Component bắt buộc | `TravelHeader`, `DestinationCard`, `CategoryList`, `FavoriteCard`, `ProfileInfo` |
| Kỹ thuật | Tab, Drawer, Stack, `FlatList`, Flexbox |

## 3. Cấu trúc điều hướng

```
Stack
├── Main (Drawer)
│   ├── Trang chính (Tab)
│   │   ├── Trang chủ
│   │   ├── Yêu thích
│   │   └── Cá nhân
│   ├── Giới thiệu
│   ├── Cài đặt
│   └── Liên hệ
└── Detail (chi tiết địa điểm)
```

- Tab và Drawer nằm trong `Main`, nên màn hình chi tiết phủ lên toàn bộ.
- Nút ☰ trên `TravelHeader` mở Drawer bằng `navigation.dispatch(DrawerActions.openDrawer())`.
- Nhấn bưu thiếp gọi `navigation.navigate('Detail', { id })`. Stack tìm màn hình `Detail` ở tầng trên.

## 4. Code các component

Toàn bộ code nằm trong [App.js](App.js). Dưới đây là phần chính của từng component.

### 4.1 TravelHeader
Thanh tiêu đề dùng chung cho các màn hình chính. Nhận props `title`, `subtitle`, `onMenu`.
```js
<View style={[styles.header, { paddingTop: insets.top + 12 }]}>
  {onMenu && (
    <Pressable onPress={onMenu} hitSlop={10} style={styles.menuBtn}>
      <Text style={styles.menuIcon}>☰</Text>
    </Pressable>
  )}
  <View style={styles.headerText}>
    <Text style={styles.headerTitle}>{title}</Text>
    ...
  </View>
</View>
```

### 4.2 DestinationCard
Nhận props `item`, `index`, `isFavorite`, `onPress`, `onToggleFavorite`. Ảnh nằm trong khung trắng như bưu thiếp, tem ở góc phải, dấu bưu điện đè lên ảnh. Thẻ nghiêng xen kẽ trái phải.
```js
<Pressable onPress={onPress} style={[styles.postcard, { transform: [{ rotate: tilt }] }]}>
  <View style={styles.photoFrame}>
    <Image source={{ uri: item.image }} style={styles.photo} />
    <View style={styles.stamp}>...</View>
  </View>
  ...
  <View style={styles.postmark}>...</View>
</Pressable>
```

### 4.3 CategoryList
Danh mục chạy ngang bằng `FlatList horizontal`. Chọn chip thì `HomeScreen` lọc lại danh sách.
```js
<FlatList
  data={categories}
  horizontal
  keyExtractor={(c) => c.key}
  renderItem={({ item }) => (
    <Pressable onPress={() => onSelect(item.key)} style={[styles.chip, active && styles.chipActive]}>
      ...
    </Pressable>
  )}
/>
```

### 4.4 FavoriteCard
Bưu thiếp nhỏ trong danh sách yêu thích. Nhận props `item`, `onPress`, `onRemove`.
```js
<Pressable onPress={onPress} style={styles.favCard}>
  <Image source={{ uri: item.image }} style={styles.favThumb} />
  <View style={styles.favBody}>...</View>
  <Pressable onPress={onRemove} style={styles.removeBtn}>...</Pressable>
</Pressable>
```

### 4.5 ProfileInfo
Hiển thị avatar (chữ cái đầu của họ và tên), tên, email và ba số liệu. Nhận props `name`, `email`, `memberSince`, `savedCount`, `tripCount`.
```js
const initials = name.split(' ').slice(-2).map((w) => w[0]).join('').toUpperCase();
```

### 4.6 Màn hình và điều hướng
- **HomeScreen:** `useState` lưu danh mục đang chọn, `useMemo` lọc địa điểm, `FlatList` có `ListHeaderComponent` gồm banner và danh mục.
- **FavoritesScreen:** lọc `DESTINATIONS` theo danh sách yêu thích.
- **DetailScreen:** đọc `route.params.id`, có nút lưu hoặc bỏ lưu.
- **Trạng thái yêu thích:** `FavoritesProvider` giữ `favIds` bằng `useState`, các màn hình lấy qua `useFavorites()`.

```js
<Tab.Navigator>      // Trang chủ, Yêu thích, Cá nhân
<Drawer.Navigator>   // Trang chính, Giới thiệu, Cài đặt, Liên hệ
<Stack.Navigator>    // Main (Drawer) và Detail
```

## 5. Hình ảnh giao diện

- **Banner:** ảnh nền, lớp phủ xanh biển, tem "GIẢM 20%" nghiêng.
- **Danh mục:** chip ngang, chọn chip thì danh sách bưu thiếp đổi.
- **Bưu thiếp:** khung trắng, tem góc phải, dấu "ĐÃ GỬI", tagline nghiêng, thẻ nghiêng xen kẽ trái phải.
- **Tab dưới:** icon ♥ hiện số địa điểm đã lưu.

| Trang chủ | Chi tiết |
|---|---|
| ![Trang chủ](images/trang-chu.png) | ![Chi tiết](images/chi-tiet.png) |

| Yêu thích | Menu |
|---|---|
| ![Yêu thích](images/yeu-thich.png) | ![Menu](images/menu.png) |

## 6. Cách chạy

1. Mở link Expo ở phần đầu.
2. Chờ Preview hiển thị, chọn Android.
3. Muốn xem trên điện thoại: cài app **Expo Go**, rồi quét mã QR trong Snack.

Ảnh địa điểm lấy từ picsum.photos nên là ảnh ngẫu nhiên, không đúng với tên địa điểm.

## 7. Công nghệ
- React Native, Expo Snack
- `@react-navigation/native`, `native-stack`, `bottom-tabs`, `drawer`
- `react-native-gesture-handler`, `react-native-safe-area-context`, `react-native-screens`
- JavaScript (Hooks: `useState`, `useMemo`, `useContext`)
