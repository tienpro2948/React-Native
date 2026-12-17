
# 🛒 ShoppingApp – Siêu thị mini

- **Sinh viên:** Nguyễn Trần Nhật Tiến
- **Bài tập:** Bt10 – Bài 2: Xây dựng giao diện ứng dụng với React Native
- **Link ứng dụng Expo:** https://snack.expo.dev/@tienprosieucap/shoppingapp

## 1. Ý tưởng phong cách

Ứng dụng là một **siêu thị mini**. Mỗi sản phẩm là một **nhãn giá** vàng có lỗ treo, giá đỏ và nút "+ Thêm". Giỏ hàng là một **tờ hóa đơn in nhiệt** có đường cắt nét đứt và tổng tiền ở cuối. Bt10 khác các bài trước ở màu vàng siêu thị, đỏ giá và giao diện hóa đơn.

## 2. Đáp ứng yêu cầu

| Yêu cầu | Thực hiện ở |
|---|---|
| Danh sách ít nhất 8 sản phẩm | `PRODUCTS` (8 sản phẩm), hiển thị lưới 2 cột bằng `FlatList` |
| Màn hình chi tiết sản phẩm | `ProductDetailScreen` và `ProductDetail` |
| Thêm vào giỏ | `addToCart` từ nút "+ Thêm" và nút "THÊM VÀO GIỎ" |
| Tăng, giảm, xóa khỏi giỏ | `increase`, `decrease`, `removeFromCart` trong `CartItem` |
| Tự tính tổng số lượng và tiền | Selector `selectTotalQty` và `selectTotalPrice` |
| Số lượng trên biểu tượng giỏ | `CartBadge` trên thanh tiêu đề |
| Redux giữ dữ liệu khi chuyển màn | `configureStore`, `cartSlice` và `Provider` bọc toàn app |
| Thanh toán giả lập, thông báo thành công | `CheckoutScreen` |
| Component bắt buộc | `ProductCard`, `ProductDetail`, `CartItem`, `CartBadge`, `CartSummary` |

## 3. Luồng mua hàng

`Products` → `ProductDetail` → `Cart` → `Checkout`

- Mọi màn hình đọc và ghi giỏ hàng qua Redux, nên đi qua lại không mất dữ liệu.
- Khi đặt hàng thành công, `clearCart` xóa giỏ. Thông tin đơn được giữ trong `CheckoutScreen` để hiển thị thông báo.

## 4. Redux

```js
const cartSlice = createSlice({
  name: 'cart',
  initialState: { items: [] }, // [{ id, quantity }]
  reducers: { addToCart, increase, decrease, removeFromCart, clearCart },
});

const selectTotalQty = (state) => state.cart.items.reduce((sum, l) => sum + l.quantity, 0);

const store = configureStore({ reducer: { cart: cartSlice.reducer } });
```

## 5. Code các component

Toàn bộ code nằm trong [App.js](App.js). Dưới đây là phần chính của từng component.

### 5.1 ProductCard
Nhãn giá sản phẩm. Nhận props `product`, `onPress`, `onAdd`. Bấm thẻ để xem chi tiết, bấm "+ Thêm" để thêm nhanh.
```js
<Pressable onPress={onPress} style={styles.tag}>
  <View style={styles.tagHole} />
  <Text style={styles.tagEmoji}>{product.emoji}</Text>
  <Text style={styles.tagName}>{product.name}</Text>
  <View style={styles.priceBadge}>
    <Text style={styles.priceText}>{formatPrice(product.price)}</Text>
  </View>
  <Pressable onPress={onAdd} style={styles.addBtn}>...</Pressable>
</Pressable>
```

### 5.2 ProductDetail
Chi tiết một sản phẩm. Nhận props `product`, `inCart`, `onAdd`. Dòng trạng thái đổi theo số lượng đã có trong giỏ.
```js
<Text style={styles.inCart}>
  {inCart > 0 ? `Đã có ${inCart} trong giỏ` : 'Chưa có trong giỏ'}
</Text>
<Pressable onPress={onAdd} style={styles.mainBtn}>...</Pressable>
```

### 5.3 CartItem
Một dòng trong giỏ. Nhận props `product`, `quantity`, `onIncrease`, `onDecrease`, `onRemove`. Nút "−" bị khóa khi số lượng là 1.
```js
<Pressable onPress={onDecrease} disabled={quantity <= 1} style={[styles.stepBtn, quantity <= 1 && styles.off]}>
  <Text style={styles.stepText}>−</Text>
</Pressable>
<Text style={styles.stepQty}>{quantity}</Text>
<Pressable onPress={onIncrease} style={styles.stepBtn}>...</Pressable>
```

### 5.4 CartBadge
Biểu tượng 🛒 kèm số đỏ. Component tự đọc tổng số lượng từ Redux, nên luôn đúng khi thêm, bớt hoặc xóa món.
```js
const count = useSelector(selectTotalQty);
...
{count > 0 && (
  <View style={styles.badge}>
    <Text style={styles.badgeText}>{count}</Text>
  </View>
)}
```

### 5.5 CartSummary
Hóa đơn tổng ở cuối màn giỏ hàng. Nhận props `totalQty`, `totalPrice`, `onCheckout`. Nút "THANH TOÁN" bị khóa khi giỏ trống.
```js
<LineRow label="Số lượng" value={`${totalQty} món`} />
<LineRow label="Tổng tiền" value={formatPrice(totalPrice)} strong />
<Pressable disabled={empty} onPress={onCheckout} style={styles.payBtn}>...</Pressable>
```

## 6. Hình ảnh giao diện

| Kệ hàng | Chi tiết |
|---|---|
| ![Kệ hàng](images/ke-hang.png) | ![Chi tiết](images/chi-tiet.png) |

| Giỏ hàng | Thanh toán thành công |
|---|---|
| ![Giỏ hàng](images/gio-hang.png) | ![Thành công](images/thanh-cong.png) |

Giao diện thay đổi theo trạng thái. Số đỏ trên 🛒 hiện số món trong giỏ, tổng tiền tự cập nhật khi tăng, giảm hoặc xóa, và màn thanh toán hiện thông báo khi đặt hàng xong.

## 7. Cách chạy

1. Mở link Expo ở phần đầu.
2. Chờ Preview hiển thị, chọn Android.
3. Muốn xem trên điện thoại: cài app **Expo Go**, rồi quét mã QR trong Snack.

## 8. Công nghệ
- React Native, Expo Snack
- `@react-navigation/native`, `native-stack`
- `@reduxjs/toolkit` (`createSlice`, `configureStore`), `react-redux` (`Provider`, `useSelector`, `useDispatch`)
- JavaScript (Hooks: `useState`)
