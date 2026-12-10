
# Bài 02 - Bt04: MultiScreenApp (Phòng trưng bày nhạc cụ dân tộc)

## Link ứng dụng Expo
https://snack.expo.dev/@tienprosieucap/multiscreenapp

## Giới thiệu
MultiScreenApp giới thiệu 8 nhạc cụ dân tộc Việt Nam, chia thành 3 nhóm: dây, hơi và gõ.
Ứng dụng gồm 3 màn hình chính HomeScreen, ListScreen, DetailScreen và màn hình phụ Cá nhân.
Điều hướng dùng Stack Navigation kết hợp Tab Navigation.

## Cấu trúc điều hướng
- **Stack Navigation** gồm 2 màn: `Main` (chứa thanh Tab) và `Detail`.
  Khi chọn một nhạc cụ, màn Detail được đẩy lên trên, phía trên có nút quay lại.
- **Tab Navigation** ở cuối màn hình gồm 3 mục: Trang chủ, Danh sách, Cá nhân.

```jsx
<Stack.Navigator>
  <Stack.Screen name="Main" component={Tabs} options={{ headerShown: false }} />
  <Stack.Screen name="Detail" component={DetailScreen} />
</Stack.Navigator>

<Tab.Navigator>
  <Tab.Screen name="Home" component={HomeScreen} options={{ title: 'Trang chủ' }} />
  <Tab.Screen name="List" component={ListScreen} options={{ title: 'Danh sách' }} />
  <Tab.Screen name="Profile" component={ProfileScreen} options={{ title: 'Cá nhân' }} />
</Tab.Navigator>
```

## Mô tả các màn hình

### 1. HomeScreen - Trang chủ
- Tiêu đề lớn "Nhạc cụ dân tộc Việt" và dòng giới thiệu.
- 3 ô thống kê số nhạc cụ dây, hơi và gõ.
- Thẻ "Nhạc cụ nổi bật": bấm vào sẽ mở thẳng màn hình chi tiết của nhạc cụ đó.
- Nút "Xem toàn bộ danh sách": chuyển sang tab Danh sách.
- Dòng cuối cho biết số nhạc cụ đã yêu thích, tự cập nhật khi người dùng yêu thích ở màn Chi tiết.

### 2. ListScreen - Danh sách
- Hàng nút lọc: Tất cả, Dây, Hơi, Gõ. Nút đang chọn chuyển sang nền vàng.
- Danh sách nhạc cụ hiển thị bằng FlatList, mỗi dòng gồm con dấu chữ cái, tên, nhóm và vùng miền.
- Nhạc cụ đã yêu thích có dấu ♥ ở cuối dòng, nhạc cụ khác có dấu ›.
- Bấm vào một dòng để mở màn hình chi tiết, dữ liệu được truyền qua tham số:

```jsx
onPress={() => navigation.navigate('Detail', { item })}
```

### 3. DetailScreen - Chi tiết
- Hiển thị con dấu lớn, tên nhạc cụ, nhóm, vùng miền, phần giới thiệu và điều thú vị.
- Tiêu đề trên cùng tự đổi theo tên nhạc cụ đang xem.
- Nút "♡ Thêm vào yêu thích": bấm vào thì nút chuyển sang nền đỏ với chữ "♥ Đã yêu thích".
- Có 2 cách quay lại: mũi tên trên thanh tiêu đề, hoặc nút "← Quay lại" ở cuối màn hình:

```jsx
<TouchableOpacity onPress={() => navigation.goBack()}>
  <Text>← Quay lại</Text>
</TouchableOpacity>
```

### 4. ProfileScreen - Cá nhân
Hiển thị thông tin người dùng và danh sách nhạc cụ đã yêu thích.
Nếu chưa có thì hiện hướng dẫn cách thêm. Bấm vào một nhạc cụ để mở chi tiết.

Danh sách yêu thích được dùng chung giữa các màn hình bằng React Context,
nên yêu thích ở màn Chi tiết thì Trang chủ, Danh sách và Cá nhân đều cập nhật theo.

## Hình ảnh

### Trang chủ
![Trang chủ](hinh1.png)

### Danh sách (đang lọc nhạc cụ gõ)
![Danh sách](hinh2.png)

### Chi tiết nhạc cụ
![Chi tiết](hinh3.png)
