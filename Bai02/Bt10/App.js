import { useState } from 'react';
import {
  FlatList,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { configureStore, createSlice } from '@reduxjs/toolkit';
import { Provider, useDispatch, useSelector } from 'react-redux';

// ================= THEME =================
// Siêu thị mini: nhãn giá vàng, giá đỏ, hóa đơn in nhiệt
const C = {
  ink: '#111111',
  market: '#FFD60A',
  red: '#E63946',
  green: '#2A9D8F',
  gray: '#F2F2F2',
  paper: '#FFFFFF',
  receipt: '#FFFDF7',
  mid: '#7A7A7A',
  line: '#CFCFCF',
};
const MONO = Platform.select({ ios: 'Courier New', default: 'monospace' });

// ================= DATA =================
// Dùng emoji thay cho ảnh để không phụ thuộc mạng và khớp với tên sản phẩm
const PRODUCTS = [
  { id: 'SP01', name: 'Sữa tươi không đường', unit: 'Hộp 1 lít', price: 32000, emoji: '🥛', desc: 'Sữa tươi tiệt trùng, vị nhẹ tự nhiên. Uống lạnh hoặc hâm nóng đều ngon.' },
  { id: 'SP02', name: 'Mì ly hải sản', unit: 'Ly 65g', price: 12000, emoji: '🍜', desc: 'Mì ly vị hải sản, chỉ cần rót nước sôi và chờ 3 phút.' },
  { id: 'SP03', name: 'Nước cam ép', unit: 'Chai 350ml', price: 25000, emoji: '🧃', desc: 'Nước cam ép nguyên chất, không thêm đường.' },
  { id: 'SP04', name: 'Bánh quy bơ', unit: 'Hộp 200g', price: 45000, emoji: '🍪', desc: 'Bánh quy giòn thơm mùi bơ, hợp ăn vặt cùng trà.' },
  { id: 'SP05', name: 'Cà phê hòa tan', unit: 'Hộp 15 gói', price: 89000, emoji: '☕', desc: 'Cà phê hòa tan đậm vị, pha nhanh với nước sôi.' },
  { id: 'SP06', name: 'Dầu ăn thực vật', unit: 'Chai 1 lít', price: 58000, emoji: '🥫', desc: 'Dầu ăn từ thực vật, phù hợp xào nấu hằng ngày.' },
  { id: 'SP07', name: 'Trứng gà ta', unit: 'Vỉ 10 quả', price: 42000, emoji: '🥚', desc: 'Trứng gà ta tươi, lòng đỏ đậm màu.' },
  { id: 'SP08', name: 'Khăn giấy hộp', unit: 'Hộp 100 tờ', price: 18000, emoji: '🧻', desc: 'Khăn giấy mềm, dai, tiện dùng trên bàn ăn.' },
];

const PRODUCT_BY_ID = Object.fromEntries(PRODUCTS.map((p) => [p.id, p]));

const PAY_METHODS = [
  { key: 'cod', label: 'Thanh toán khi nhận hàng', short: 'Khi nhận hàng' },
  { key: 'bank', label: 'Chuyển khoản (giả lập)', short: 'Chuyển khoản' },
];

// ================= HELPERS =================
const formatPrice = (n) => n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.') + 'đ';

// ================= REDUX =================
// Giỏ hàng là danh sách { id, quantity }. Mọi màn hình đọc và ghi qua store này.
const cartSlice = createSlice({
  name: 'cart',
  initialState: { items: [] },
  reducers: {
    addToCart(state, action) {
      const found = state.items.find((i) => i.id === action.payload);
      if (found) found.quantity += 1;
      else state.items.push({ id: action.payload, quantity: 1 });
    },
    increase(state, action) {
      const item = state.items.find((i) => i.id === action.payload);
      if (item) item.quantity += 1;
    },
    decrease(state, action) {
      const item = state.items.find((i) => i.id === action.payload);
      if (item && item.quantity > 1) item.quantity -= 1;
    },
    removeFromCart(state, action) {
      state.items = state.items.filter((i) => i.id !== action.payload);
    },
    clearCart(state) {
      state.items = [];
    },
  },
});

const { addToCart, increase, decrease, removeFromCart, clearCart } = cartSlice.actions;

// Selector: tổng được tính tự động từ danh sách trong store
const selectCartLines = (state) => state.cart.items;
const selectTotalQty = (state) => state.cart.items.reduce((sum, l) => sum + l.quantity, 0);
const selectTotalPrice = (state) =>
  state.cart.items.reduce((sum, l) => sum + PRODUCT_BY_ID[l.id].price * l.quantity, 0);

const store = configureStore({ reducer: { cart: cartSlice.reducer } });

// ================= COMPONENTS =================

// Nhãn giá sản phẩm: lỗ treo, emoji, giá đỏ, nút thêm nhanh
function ProductCard({ product, onPress, onAdd }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.tag, pressed && styles.pressed]}>
      <View style={styles.tagHole} />
      <Text style={styles.tagEmoji}>{product.emoji}</Text>
      <Text style={styles.tagName} numberOfLines={2}>
        {product.name}
      </Text>
      <Text style={styles.tagUnit}>{product.unit}</Text>
      <View style={styles.priceBadge}>
        <Text style={styles.priceText}>{formatPrice(product.price)}</Text>
      </View>
      <Pressable onPress={onAdd} style={({ pressed }) => [styles.addBtn, pressed && styles.pressed]}>
        <Text style={styles.addText}>+ Thêm</Text>
      </Pressable>
    </Pressable>
  );
}

// Chi tiết một sản phẩm: ảnh lớn, giá, mô tả và số lượng đã có trong giỏ
function ProductDetail({ product, inCart, onAdd }) {
  return (
    <View style={styles.detailCard}>
      <View style={styles.detailTag}>
        <Text style={styles.detailEmoji}>{product.emoji}</Text>
      </View>
      <Text style={styles.detailName}>{product.name}</Text>
      <Text style={styles.detailMeta}>{product.unit}</Text>
      <Text style={styles.detailPrice}>{formatPrice(product.price)}</Text>
      <Text style={styles.detailDesc}>{product.desc}</Text>
      <Text style={[styles.inCart, inCart === 0 && { color: C.mid }]}>
        {inCart > 0 ? `Đã có ${inCart} trong giỏ` : 'Chưa có trong giỏ'}
      </Text>
      <Pressable onPress={onAdd} style={({ pressed }) => [styles.mainBtn, pressed && styles.pressed]}>
        <Text style={styles.mainText}>{inCart > 0 ? '+ THÊM 1 NỮA' : 'THÊM VÀO GIỎ'}</Text>
      </Pressable>
    </View>
  );
}

// Một dòng trong giỏ: tăng, giảm, xóa và thành tiền
function CartItem({ product, quantity, onIncrease, onDecrease, onRemove }) {
  return (
    <View style={styles.lineItem}>
      <Text style={styles.lineEmoji}>{product.emoji}</Text>
      <View style={styles.lineBody}>
        <Text style={styles.lineName}>{product.name}</Text>
        <Text style={styles.lineUnit}>
          {formatPrice(product.price)} × {quantity}
        </Text>
        <View style={styles.stepper}>
          <Pressable
            onPress={onDecrease}
            disabled={quantity <= 1}
            style={[styles.stepBtn, quantity <= 1 && styles.off]}
          >
            <Text style={styles.stepText}>−</Text>
          </Pressable>
          <Text style={styles.stepQty}>{quantity}</Text>
          <Pressable onPress={onIncrease} style={styles.stepBtn}>
            <Text style={styles.stepText}>+</Text>
          </Pressable>
          <Pressable onPress={onRemove} hitSlop={8} style={styles.removeLink}>
            <Text style={styles.removeText}>Xóa</Text>
          </Pressable>
        </View>
      </View>
      <Text style={styles.lineTotal}>{formatPrice(product.price * quantity)}</Text>
    </View>
  );
}

// Biểu tượng giỏ hàng kèm số lượng, đọc trực tiếp từ Redux
function CartBadge({ onPress }) {
  const count = useSelector(selectTotalQty);
  return (
    <Pressable onPress={onPress} hitSlop={10} style={styles.cartBtn}>
      <Text style={styles.cartIcon}>🛒</Text>
      {count > 0 && (
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{count}</Text>
        </View>
      )}
    </Pressable>
  );
}

// Một dòng trong hóa đơn: nhãn bên trái, giá trị bên phải
function LineRow({ label, value, strong }) {
  return (
    <View style={styles.sumRow}>
      <Text style={[styles.sumLabel, strong && styles.sumStrong]} numberOfLines={1}>
        {label}
      </Text>
      <Text style={[styles.sumValue, strong && styles.sumStrong]}>{value}</Text>
    </View>
  );
}

// Tổng giỏ hàng ở cuối màn hình giỏ: số lượng, tổng tiền và nút thanh toán
function CartSummary({ totalQty, totalPrice, onCheckout }) {
  const empty = totalQty === 0;
  return (
    <View style={styles.summaryWrap}>
      <View style={styles.receipt}>
        <Text style={styles.receiptTitle}>— TỔNG HÓA ĐƠN —</Text>
        <LineRow label="Số lượng" value={`${totalQty} món`} />
        <View style={styles.dash} />
        <LineRow label="Tổng tiền" value={formatPrice(totalPrice)} strong />
      </View>
      <Pressable
        disabled={empty}
        onPress={onCheckout}
        style={({ pressed }) => [styles.payBtn, empty && styles.off, pressed && styles.pressed]}
      >
        <Text style={styles.payText}>THANH TOÁN</Text>
      </Pressable>
    </View>
  );
}

// Danh sách món trong đơn: tên × số lượng và thành tiền
function OrderLines({ items }) {
  return items.map((item) => (
    <LineRow
      key={item.id}
      label={`${item.name} × ${item.quantity}`}
      value={formatPrice(item.price * item.quantity)}
    />
  ));
}

// ================= SCREENS =================

// Kệ hàng: lưới 2 cột các nhãn giá
function ProductListScreen({ navigation }) {
  const dispatch = useDispatch();

  return (
    <FlatList
      style={styles.screen}
      data={PRODUCTS}
      numColumns={2}
      keyExtractor={(p) => p.id}
      contentContainerStyle={styles.grid}
      ListHeaderComponent={<Text style={styles.sectionTitle}>— KỆ HÀNG HÔM NAY —</Text>}
      renderItem={({ item }) => (
        <ProductCard
          product={item}
          onPress={() => navigation.navigate('ProductDetail', { id: item.id })}
          onAdd={() => dispatch(addToCart(item.id))}
        />
      )}
    />
  );
}

function ProductDetailScreen({ route }) {
  const { id } = route.params;
  const dispatch = useDispatch();
  const inCart = useSelector((s) => s.cart.items.find((i) => i.id === id)?.quantity ?? 0);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.pad}>
      <ProductDetail product={PRODUCT_BY_ID[id]} inCart={inCart} onAdd={() => dispatch(addToCart(id))} />
    </ScrollView>
  );
}

// Giỏ hàng: danh sách món và tổng ở dưới
function CartScreen({ navigation }) {
  const dispatch = useDispatch();
  const lines = useSelector(selectCartLines);
  const totalQty = useSelector(selectTotalQty);
  const totalPrice = useSelector(selectTotalPrice);

  return (
    <View style={styles.screen}>
      <FlatList
        data={lines}
        keyExtractor={(l) => l.id}
        contentContainerStyle={styles.cartList}
        renderItem={({ item }) => (
          <CartItem
            product={PRODUCT_BY_ID[item.id]}
            quantity={item.quantity}
            onIncrease={() => dispatch(increase(item.id))}
            onDecrease={() => dispatch(decrease(item.id))}
            onRemove={() => dispatch(removeFromCart(item.id))}
          />
        )}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyIcon}>🧺</Text>
            <Text style={styles.emptyTitle}>Giỏ hàng đang trống</Text>
            <Pressable onPress={() => navigation.goBack()} style={styles.smallBtn}>
              <Text style={styles.smallBtnText}>Về kệ hàng</Text>
            </Pressable>
          </View>
        }
      />
      <CartSummary
        totalQty={totalQty}
        totalPrice={totalPrice}
        onCheckout={() => navigation.navigate('Checkout')}
      />
    </View>
  );
}

// Thanh toán giả lập: kiểm tra đơn, chọn phương thức, xác nhận rồi hiện thông báo thành công
function CheckoutScreen({ navigation }) {
  const dispatch = useDispatch();
  const lines = useSelector(selectCartLines);
  const totalQty = useSelector(selectTotalQty);
  const totalPrice = useSelector(selectTotalPrice);
  const [method, setMethod] = useState('cod');
  const [order, setOrder] = useState(null);

  const items = lines.map((l) => ({ ...PRODUCT_BY_ID[l.id], quantity: l.quantity }));

  const placeOrder = () => {
    setOrder({
      code: 'DH' + Date.now().toString().slice(-6),
      items,
      totalQty,
      totalPrice,
      method: PAY_METHODS.find((m) => m.key === method).short,
    });
    dispatch(clearCart());
  };

  // Đã đặt hàng: hiện thông báo thành công (giỏ đã được xóa trong Redux)
  if (order) {
    return (
      <ScrollView style={styles.screen} contentContainerStyle={styles.pad}>
        <View style={styles.success}>
          <View style={styles.okStamp}>
            <Text style={styles.okText}>ĐẶT HÀNG THÀNH CÔNG</Text>
          </View>
          <Text style={styles.successTitle}>Cảm ơn bạn đã mua sắm!</Text>
          <Text style={styles.successSub}>Đơn hàng giả lập đã được ghi nhận.</Text>
          <View style={[styles.receipt, styles.receiptFull]}>
            <OrderLines items={order.items} />
            <View style={styles.dash} />
            <LineRow label="Số lượng" value={`${order.totalQty} món`} />
            <LineRow label="Thanh toán" value={order.method} />
            <LineRow label="Tổng tiền" value={formatPrice(order.totalPrice)} strong />
          </View>
          <Text style={styles.code}>MÃ ĐƠN · {order.code}</Text>
        </View>
        <Pressable
          onPress={() => navigation.popToTop()}
          style={({ pressed }) => [styles.ghostBtn, pressed && styles.pressed]}
        >
          <Text style={styles.ghostText}>VỀ KỆ HÀNG</Text>
        </Pressable>
      </ScrollView>
    );
  }

  if (lines.length === 0) {
    return (
      <View style={[styles.screen, styles.center]}>
        <Text style={styles.emptyIcon}>🧺</Text>
        <Text style={styles.emptyTitle}>Chưa có sản phẩm để thanh toán</Text>
        <Pressable onPress={() => navigation.popToTop()} style={styles.smallBtn}>
          <Text style={styles.smallBtnText}>Về kệ hàng</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.pad}>
      <Text style={styles.label}>1 · KIỂM TRA ĐƠN HÀNG</Text>
      <View style={styles.receipt}>
        <OrderLines items={items} />
        <View style={styles.dash} />
        <LineRow label="Số lượng" value={`${totalQty} món`} />
        <LineRow label="Tổng tiền" value={formatPrice(totalPrice)} strong />
      </View>

      <Text style={styles.label}>2 · PHƯƠNG THỨC THANH TOÁN</Text>
      {PAY_METHODS.map((m) => {
        const on = m.key === method;
        return (
          <Pressable
            key={m.key}
            onPress={() => setMethod(m.key)}
            style={[styles.payOption, on && styles.payOptionOn]}
          >
            <View style={[styles.radio, on && styles.radioOn]} />
            <Text style={styles.payOptionText}>{m.label}</Text>
          </Pressable>
        );
      })}

      <Pressable onPress={placeOrder} style={({ pressed }) => [styles.payBtn, pressed && styles.pressed]}>
        <Text style={styles.payText}>XÁC NHẬN ĐẶT HÀNG</Text>
      </Pressable>
    </ScrollView>
  );
}

// ================= NAVIGATION =================
const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <Provider store={store}>
      <StatusBar barStyle="light-content" backgroundColor={C.ink} />
      <NavigationContainer>
        <Stack.Navigator
          screenOptions={{
            headerStyle: { backgroundColor: C.ink },
            headerTintColor: C.market,
            headerTitleStyle: { fontFamily: MONO, fontWeight: 'bold' },
            contentStyle: { backgroundColor: C.gray },
          }}
        >
          <Stack.Screen
            name="Products"
            component={ProductListScreen}
            options={({ navigation }) => ({
              title: 'Siêu thị mini',
              headerRight: () => <CartBadge onPress={() => navigation.navigate('Cart')} />,
            })}
          />
          <Stack.Screen
            name="ProductDetail"
            component={ProductDetailScreen}
            options={({ navigation, route }) => ({
              title: PRODUCT_BY_ID[route.params.id]?.name ?? 'Chi tiết',
              headerRight: () => <CartBadge onPress={() => navigation.navigate('Cart')} />,
            })}
          />
          <Stack.Screen name="Cart" component={CartScreen} options={{ title: 'Giỏ hàng' }} />
          <Stack.Screen name="Checkout" component={CheckoutScreen} options={{ title: 'Thanh toán' }} />
        </Stack.Navigator>
      </NavigationContainer>
    </Provider>
  );
}

// ================= STYLES =================
const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: C.gray },
  pad: { padding: 16, paddingBottom: 40 },
  center: { alignItems: 'center', justifyContent: 'center', padding: 24 },
  pressed: { opacity: 0.8 },
  off: { opacity: 0.35 },

  // kệ hàng
  sectionTitle: {
    fontFamily: MONO,
    fontWeight: 'bold',
    fontSize: 13,
    color: C.ink,
    textAlign: 'center',
    marginTop: 14,
    marginBottom: 6,
    letterSpacing: 1,
  },
  grid: { paddingHorizontal: 8, paddingBottom: 30 },
  tag: {
    flex: 1,
    backgroundColor: C.market,
    borderWidth: 2,
    borderColor: C.ink,
    borderRadius: 10,
    padding: 12,
    paddingTop: 22,
    margin: 6,
    elevation: 3,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 3 },
  },
  tagHole: {
    position: 'absolute',
    top: 8,
    left: '50%',
    marginLeft: -6,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: C.gray,
    borderWidth: 1.5,
    borderColor: C.ink,
  },
  tagEmoji: { fontSize: 38, textAlign: 'center' },
  tagName: { fontSize: 14, fontWeight: '800', color: C.ink, textAlign: 'center', marginTop: 6, minHeight: 36 },
  tagUnit: { fontSize: 11, color: C.ink, textAlign: 'center', marginTop: 2 },
  priceBadge: {
    alignSelf: 'center',
    backgroundColor: C.red,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 4,
    marginTop: 8,
    transform: [{ rotate: '-3deg' }],
  },
  priceText: { color: C.paper, fontFamily: MONO, fontWeight: 'bold', fontSize: 14 },
  addBtn: { marginTop: 10, backgroundColor: C.ink, borderRadius: 6, paddingVertical: 7, alignItems: 'center' },
  addText: { color: C.market, fontWeight: 'bold', fontSize: 13 },

  // chi tiết
  detailCard: {
    backgroundColor: C.paper,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: C.ink,
    padding: 20,
    alignItems: 'center',
  },
  detailTag: {
    width: 150,
    height: 150,
    borderRadius: 16,
    backgroundColor: C.market,
    borderWidth: 2,
    borderColor: C.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  detailEmoji: { fontSize: 84 },
  detailName: { fontSize: 24, fontWeight: '800', color: C.ink, marginTop: 16, textAlign: 'center' },
  detailMeta: { fontSize: 13, color: C.mid, marginTop: 4 },
  detailPrice: { fontFamily: MONO, fontSize: 28, fontWeight: 'bold', color: C.red, marginTop: 10 },
  detailDesc: { fontSize: 14, color: C.ink, textAlign: 'center', lineHeight: 21, marginTop: 12 },
  inCart: { marginTop: 14, fontSize: 13, color: C.green, fontWeight: 'bold' },
  mainBtn: {
    alignSelf: 'stretch',
    marginTop: 18,
    backgroundColor: C.red,
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  mainText: { color: C.paper, fontWeight: 'bold', fontSize: 15, letterSpacing: 0.5 },

  // giỏ hàng
  cartList: { padding: 16, paddingBottom: 8 },
  lineItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: C.paper,
    borderRadius: 10,
    padding: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: C.line,
  },
  lineEmoji: { fontSize: 32, marginRight: 10 },
  lineBody: { flex: 1 },
  lineName: { fontSize: 15, fontWeight: '700', color: C.ink },
  lineUnit: { fontSize: 12, color: C.mid, marginTop: 2 },
  stepper: { flexDirection: 'row', alignItems: 'center', marginTop: 8 },
  stepBtn: {
    width: 30,
    height: 30,
    borderRadius: 6,
    backgroundColor: C.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepText: { color: C.market, fontSize: 18, fontWeight: 'bold' },
  stepQty: { minWidth: 34, textAlign: 'center', fontWeight: 'bold', fontSize: 15, color: C.ink },
  removeLink: { marginLeft: 10 },
  removeText: { color: C.red, fontWeight: 'bold', fontSize: 13 },
  lineTotal: { fontFamily: MONO, fontWeight: 'bold', fontSize: 14, color: C.ink, marginLeft: 8 },
  empty: { alignItems: 'center', marginTop: 60 },
  emptyIcon: { fontSize: 56 },
  emptyTitle: { fontWeight: 'bold', fontSize: 17, color: C.ink, marginTop: 10 },
  smallBtn: { marginTop: 16, backgroundColor: C.ink, paddingHorizontal: 18, paddingVertical: 10, borderRadius: 6 },
  smallBtnText: { color: C.market, fontWeight: 'bold' },

  // hóa đơn
  summaryWrap: { padding: 16, paddingTop: 8, backgroundColor: C.gray },
  receipt: {
    backgroundColor: C.receipt,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: C.ink,
    borderRadius: 4,
    padding: 16,
  },
  receiptFull: { alignSelf: 'stretch', marginTop: 16 },
  receiptTitle: { fontFamily: MONO, textAlign: 'center', fontWeight: 'bold', color: C.ink, letterSpacing: 1, marginBottom: 8 },
  sumRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 4 },
  sumLabel: { flex: 1, fontFamily: MONO, fontSize: 13, color: C.ink, marginRight: 8 },
  sumValue: { fontFamily: MONO, fontSize: 13, color: C.ink, fontWeight: '600' },
  sumStrong: { fontSize: 18, fontWeight: 'bold', color: C.red },
  dash: { borderTopWidth: 1.5, borderStyle: 'dashed', borderColor: C.ink, marginVertical: 10 },
  payBtn: { marginTop: 14, backgroundColor: C.red, paddingVertical: 14, borderRadius: 8, alignItems: 'center' },
  payText: { color: C.paper, fontWeight: 'bold', fontSize: 15, letterSpacing: 0.5 },

  // huy hiệu giỏ hàng
  cartBtn: { width: 44, height: 36, alignItems: 'center', justifyContent: 'center' },
  cartIcon: { fontSize: 22 },
  badge: {
    position: 'absolute',
    top: 0,
    right: 2,
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: C.red,
    borderWidth: 2,
    borderColor: C.market,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  badgeText: { color: C.paper, fontSize: 11, fontWeight: 'bold' },

  // thanh toán
  label: { fontFamily: MONO, fontWeight: 'bold', fontSize: 12, color: C.ink, marginTop: 18, marginBottom: 8 },
  payOption: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: C.paper,
    borderWidth: 1.5,
    borderColor: C.line,
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
  },
  payOptionOn: { borderColor: C.ink, borderWidth: 2 },
  radio: { width: 18, height: 18, borderRadius: 9, borderWidth: 2, borderColor: C.ink, marginRight: 10 },
  radioOn: { backgroundColor: C.ink },
  payOptionText: { fontSize: 14, color: C.ink, fontWeight: '600' },

  // thông báo thành công
  success: {
    alignItems: 'center',
    backgroundColor: C.paper,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: C.ink,
    padding: 18,
  },
  okStamp: {
    borderWidth: 4,
    borderColor: C.green,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
    transform: [{ rotate: '-6deg' }],
  },
  okText: { color: C.green, fontWeight: 'bold', fontSize: 16, letterSpacing: 1 },
  successTitle: { fontSize: 22, fontWeight: '800', color: C.ink, marginTop: 16 },
  successSub: { color: C.mid, marginTop: 4, textAlign: 'center' },
  code: { fontFamily: MONO, color: C.mid, marginTop: 14, fontSize: 12 },
  ghostBtn: {
    marginTop: 16,
    borderWidth: 2,
    borderColor: C.ink,
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  ghostText: { color: C.ink, fontWeight: 'bold', fontSize: 15 },
});
