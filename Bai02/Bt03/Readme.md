
# Bài 02 - Bt03: ProductApp (Tiệm sách cũ Gác Mái)

## Link ứng dụng Expo
https://snack.expo.dev/@tenban/productapp

## Giới thiệu
ProductApp là giao diện ứng dụng bán sách cũ, viết bằng React Native.
Ứng dụng hiển thị 8 cuốn sách, mỗi cuốn có ảnh bìa, tên sách, tác giả, giá,
tình trạng sách và mô tả. Danh sách được hiển thị bằng FlatList dạng lưới 2 cột.

## Mô tả các component và tính năng

### 1. Header - Tên tiệm và túi sách
Nằm trên cùng, nền tím mận. Bên trái là tên tiệm "Gác Mái" và khẩu hiệu.
Bên phải là ô túi sách màu vàng, hiển thị số cuốn đã chọn và tổng tiền.
Mỗi khi cho sách vào túi hoặc bỏ ra, số cuốn và tổng tiền tự cập nhật.

### 2. GenreFilter - Lọc theo thể loại
Nằm dưới Header, gồm 4 mục: Tất cả, Văn học, Khoa học, Kỹ năng.
Bấm vào mục nào thì danh sách chỉ hiện sách thuộc thể loại đó.
Mục đang chọn có gạch chân màu vàng và chữ in đậm.

### 3. ProductCard - Thẻ sản phẩm
Mỗi cuốn sách là một thẻ, nhận toàn bộ dữ liệu qua props
(product, inBag, open, onToggle, onAdd), gồm:
- Ảnh bìa, phía dưới ảnh có dải tím ghi tên sách.
- Tem giá màu vàng dán xéo ở góc phải ảnh, giá hiển thị theo định dạng tiền Việt.
- Tên sách, tác giả và con dấu tình trạng sách màu xanh, nghiêng nhẹ.
- Mô tả: mặc định chỉ hiện 2 dòng. Bấm vào thẻ thì hiện đầy đủ, bấm lại thì thu gọn.
- Nút "Cho vào túi": bấm vào thì nút đổi sang màu vàng với chữ "Bỏ khỏi túi",
  và viền của cả thẻ chuyển sang màu vàng để dễ nhận biết sách đã chọn.

### 4. FlatList - Hiển thị danh sách
Danh sách sách được kết xuất bằng FlatList với numColumns = 2 để tạo dạng lưới 2 cột.
Mỗi phần tử được hiển thị bằng component ProductCard.

```jsx
<FlatList
  data={list}
  keyExtractor={(item) => item.id}
  numColumns={2}
  renderItem={({ item }) => (
    <ProductCard
      product={item}
      inBag={bag.includes(item.id)}
      open={openId === item.id}
      onToggle={() => setOpenId(openId === item.id ? null : item.id)}
      onAdd={() => toggleBag(item.id)}
    />
  )}
/>
```

## Hình ảnh

### Giao diện ban đầu
![Giao diện ban đầu](hinh1.png)

### Giao diện sau khi thao tác
Đã lọc thể loại Kỹ năng, cho vài cuốn vào túi và mở xem đầy đủ mô tả một cuốn.

![Giao diện sau khi thao tác](hinh2.png)
