import { useMemo, useState } from 'react';
import {
  Image,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

// ================= THEME =================
// Vé tàu Đông Dương cũ: giấy kem, mực xanh rêu, chữ máy đánh
const C = {
  paper: '#F4EAD5',
  card: '#FBF5E6',
  green: '#1F4D3A',
  burgundy: '#8B2E2E',
  brass: '#C9A227',
  ink: '#2B2A26',
  muted: '#7D7463',
  line: '#CDBB94',
};
const MONO = Platform.select({ ios: 'Courier New', default: 'monospace' });
const STUB_W = 112; // chiều rộng cuống vé

// ================= DATA =================
const SERVICES = [
  { id: 'DV01', name: 'Cắt tóc nam', duration: 45, price: 120000, image: 'https://picsum.photos/seed/haircut/600/400', desc: 'Cắt và tạo kiểu theo yêu cầu, kèm gội đầu thư giãn.' },
  { id: 'DV02', name: 'Massage vai gáy', duration: 60, price: 250000, image: 'https://picsum.photos/seed/massage/600/400', desc: 'Xoa bóp giảm mỏi vai gáy bằng tinh dầu thảo mộc.' },
  { id: 'DV03', name: 'Chăm sóc da mặt', duration: 75, price: 350000, image: 'https://picsum.photos/seed/facial/600/400', desc: 'Làm sạch sâu, đắp mặt nạ và dưỡng ẩm theo loại da.' },
  { id: 'DV04', name: 'Làm móng tay', duration: 50, price: 150000, image: 'https://picsum.photos/seed/nails/600/400', desc: 'Cắt, dũa và sơn gel theo mẫu bạn chọn.' },
  { id: 'DV05', name: 'Nhuộm tóc', duration: 90, price: 450000, image: 'https://picsum.photos/seed/hairdye/600/400', desc: 'Nhuộm màu, phủ bóng và dưỡng tóc sau khi nhuộm.' },
];

const TIMES = ['08:00', '09:00', '10:00', '11:00', '13:00', '14:00', '15:00', '16:00', '17:00'];
const BOOKED = ['10:00', '15:00']; // khung giờ đã kín (giả lập)
const WEEKDAYS = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];

// ================= HELPERS =================
const formatPrice = (n) => n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.') + 'đ';
const pad = (n) => String(n).padStart(2, '0');

// 7 ngày kể từ hôm nay
const getNextDays = () =>
  Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() + i);
    return d;
  });

// ================= COMPONENTS =================

// Thẻ vé dịch vụ: cuống bên trái, đường răng cưa ở giữa
function ServiceCard({ service, onPress }) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.ticket, pressed && styles.pressed]}
    >
      <Image source={{ uri: service.image }} style={styles.thumb} />
      <View style={styles.perf} />
      <View style={[styles.notch, { top: -10 }]} />
      <View style={[styles.notch, { bottom: -10 }]} />
      <View style={styles.ticketBody}>
        <Text style={styles.ticketNo}>Nº {service.id}</Text>
        <Text style={styles.serviceName}>{service.name}</Text>
        <Text style={styles.meta}>⏱ {service.duration} phút</Text>
        <Text style={styles.price}>{formatPrice(service.price)}</Text>
      </View>
    </Pressable>
  );
}

// Chọn ngày: 7 ô tem thư, ngày được chọn đổi màu đỏ đô
function DateSelector({ days, selectedIndex, onSelect }) {
  return (
    <View style={styles.dateRow}>
      {days.map((d, i) => {
        const active = i === selectedIndex;
        return (
          <Pressable
            key={i}
            onPress={() => onSelect(i)}
            style={[styles.dateBox, active && styles.dateBoxActive]}
          >
            <Text style={[styles.dateWd, active && styles.onDark]}>{WEEKDAYS[d.getDay()]}</Text>
            <Text style={[styles.dateNum, active && styles.onDark]}>{d.getDate()}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

// Khung giờ: đã chọn đổi màu, giờ đã kín bị gạch ngang và không bấm được
function TimeSlot({ time, selected, disabled, onPress }) {
  return (
    <Pressable
      disabled={disabled}
      onPress={onPress}
      style={[styles.slot, selected && styles.slotActive, disabled && styles.slotDisabled]}
    >
      <Text style={[styles.slotText, selected && styles.onDark, disabled && styles.slotTextOff]}>
        {time}
      </Text>
    </Pressable>
  );
}

function SummaryRow({ label, value, strong }) {
  return (
    <View style={styles.sumRow}>
      <Text style={styles.sumLabel}>{label}</Text>
      <Text style={[styles.sumValue, strong && styles.sumStrong]}>{value}</Text>
    </View>
  );
}

// Phiếu tóm tắt: cập nhật ngay khi đổi ngày, giờ, tên
function BookingSummary({ service, dateLabel, time, name }) {
  return (
    <View style={styles.summary}>
      <Text style={styles.summaryTitle}>— PHIẾU ĐẶT LỊCH —</Text>
      <SummaryRow label="Dịch vụ" value={service.name} />
      <SummaryRow label="Ngày" value={dateLabel || '—'} />
      <SummaryRow label="Giờ" value={time || '—'} />
      <SummaryRow label="Khách" value={name || '—'} />
      <View style={styles.sumDivider} />
      <SummaryRow label="Tổng tiền" value={formatPrice(service.price)} strong />
    </View>
  );
}

// ================= SCREENS =================

function HomeScreen({ navigation }) {
  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.pad}>
      <View style={styles.banner}>
        <Text style={styles.bannerKicker}>CHUYẾN ĐI THƯ GIÃN · HÔM NAY</Text>
        <Text style={styles.bannerTitle}>Đặt lịch trong 3 bước</Text>
        <Text style={styles.bannerSub}>Chọn dịch vụ → chọn giờ → xác nhận</Text>
        <View style={styles.bannerStamp}>
          <Text style={styles.bannerStampText}>ĐANG MỞ{'\n'}08–18h</Text>
        </View>
      </View>

      <Text style={[styles.sectionTitle, { marginTop: 24 }]}>— DỊCH VỤ HÔM NAY —</Text>
      {SERVICES.map((s) => (
        <ServiceCard
          key={s.id}
          service={s}
          onPress={() => navigation.navigate('ServiceDetail', { service: s })}
        />
      ))}
    </ScrollView>
  );
}

function ServiceDetailScreen({ route, navigation }) {
  const { service } = route.params;

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.pad}>
      <Image source={{ uri: service.image }} style={styles.detailImg} />
      <View style={styles.detailCard}>
        <Text style={styles.ticketNo}>Nº {service.id}</Text>
        <Text style={styles.detailTitle}>{service.name}</Text>
        <View style={styles.infoRow}>
          <View style={styles.infoBox}>
            <Text style={styles.infoLabel}>THỜI LƯỢNG</Text>
            <Text style={styles.infoValue}>{service.duration} phút</Text>
          </View>
          <View style={styles.infoBox}>
            <Text style={styles.infoLabel}>GIÁ</Text>
            <Text style={styles.infoValue}>{formatPrice(service.price)}</Text>
          </View>
        </View>
        <Text style={styles.desc}>{service.desc}</Text>
      </View>

      <Pressable
        onPress={() => navigation.navigate('Booking', { service })}
        style={({ pressed }) => [styles.primaryBtn, pressed && styles.pressed]}
      >
        <Text style={styles.primaryText}>ĐẶT LỊCH DỊCH VỤ NÀY</Text>
      </Pressable>
    </ScrollView>
  );
}

function BookingScreen({ route, navigation }) {
  const { service } = route.params;
  const days = useMemo(getNextDays, []);
  const [dayIndex, setDayIndex] = useState(0);
  const [time, setTime] = useState(null);
  const [name, setName] = useState('');

  const day = days[dayIndex];
  const dateLabel = `${WEEKDAYS[day.getDay()]}, ${pad(day.getDate())}/${pad(day.getMonth() + 1)}`;
  const trimmedName = name.trim();
  const canConfirm = time !== null && trimmedName.length > 0;

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.pad}>
      <Text style={styles.label}>1 · CHỌN NGÀY</Text>
      <DateSelector days={days} selectedIndex={dayIndex} onSelect={setDayIndex} />

      <Text style={styles.label}>2 · CHỌN GIỜ</Text>
      <View style={styles.slotGrid}>
        {TIMES.map((t) => (
          <TimeSlot
            key={t}
            time={t}
            selected={t === time}
            disabled={BOOKED.includes(t)}
            onPress={() => setTime(t)}
          />
        ))}
      </View>

      <Text style={styles.label}>3 · TÊN KHÁCH HÀNG</Text>
      <TextInput
        value={name}
        onChangeText={setName}
        placeholder="Nhập họ và tên"
        placeholderTextColor={C.muted}
        maxLength={40}
        style={styles.input}
      />

      <BookingSummary service={service} dateLabel={dateLabel} time={time} name={trimmedName} />

      <Pressable
        disabled={!canConfirm}
        onPress={() =>
          navigation.navigate('Confirmation', {
            service,
            dateLabel,
            time,
            name: trimmedName,
          })
        }
        style={({ pressed }) => [
          styles.primaryBtn,
          !canConfirm && styles.btnOff,
          pressed && canConfirm && styles.pressed,
        ]}
      >
        <Text style={styles.primaryText}>XÁC NHẬN</Text>
      </Pressable>
      {!canConfirm && <Text style={styles.hint}>Chọn giờ và nhập tên để tiếp tục.</Text>}
    </ScrollView>
  );
}

function ConfirmationScreen({ route, navigation }) {
  const { service, dateLabel, time, name } = route.params;
  const bookingCode = useMemo(() => 'BK' + Date.now().toString().slice(-6), []);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.pad}>
      <View style={styles.confWrap}>
        <Text style={styles.stampOk}>ĐÃ ĐẶT</Text>
        <Text style={styles.confTitle}>Cảm ơn {name}!</Text>
        <Text style={styles.confSub}>Lịch hẹn giả lập đã được ghi nhận.</Text>
        <BookingSummary service={service} dateLabel={dateLabel} time={time} name={name} />
        <Text style={styles.code}>MÃ ĐẶT LỊCH · {bookingCode}</Text>
      </View>

      <Pressable
        onPress={() => navigation.popToTop()}
        style={({ pressed }) => [styles.primaryBtn, pressed && styles.pressed]}
      >
        <Text style={styles.primaryText}>ĐẶT LỊCH KHÁC</Text>
      </Pressable>
    </ScrollView>
  );
}

// ================= NAVIGATION =================
const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <>
      <StatusBar barStyle="light-content" backgroundColor={C.green} />
      <NavigationContainer>
        <Stack.Navigator
          screenOptions={{
            headerStyle: { backgroundColor: C.green },
            headerTintColor: C.paper,
            headerTitleStyle: { fontFamily: MONO, fontWeight: 'bold' },
            contentStyle: { backgroundColor: C.paper },
          }}
        >
          <Stack.Screen name="Home" component={HomeScreen} options={{ title: 'Ga Lịch Hẹn' }} />
          <Stack.Screen name="ServiceDetail" component={ServiceDetailScreen} options={{ title: 'Chi tiết vé' }} />
          <Stack.Screen name="Booking" component={BookingScreen} options={{ title: 'Đặt lịch' }} />
          <Stack.Screen
            name="Confirmation"
            component={ConfirmationScreen}
            options={{ title: 'Xác nhận', headerBackVisible: false }}
          />
        </Stack.Navigator>
      </NavigationContainer>
    </>
  );
}

// ================= STYLES =================
const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: C.paper },
  pad: { padding: 20, paddingBottom: 40 },
  pressed: { opacity: 0.85, transform: [{ scale: 0.98 }] },
  onDark: { color: C.paper },
  sectionTitle: { fontFamily: MONO, fontSize: 13, fontWeight: 'bold', color: C.green, letterSpacing: 1, marginBottom: 12 },
  label: { fontFamily: MONO, fontSize: 12, fontWeight: 'bold', color: C.green, letterSpacing: 1, marginTop: 20, marginBottom: 8 },
  primaryBtn: { backgroundColor: C.burgundy, paddingVertical: 14, borderRadius: 4, alignItems: 'center', marginTop: 20 },
  primaryText: { color: C.paper, fontFamily: MONO, fontWeight: 'bold', fontSize: 15, letterSpacing: 1 },
  btnOff: { opacity: 0.4 },
  hint: { textAlign: 'center', color: C.muted, fontSize: 13, marginTop: 10 },

  // banner
  banner: { backgroundColor: C.green, borderRadius: 6, padding: 20, paddingTop: 22, borderWidth: 2, borderStyle: 'dashed', borderColor: C.brass },
  bannerKicker: { fontFamily: MONO, fontSize: 11, color: C.brass, letterSpacing: 1 },
  bannerTitle: { fontSize: 26, fontWeight: '800', color: C.paper, marginTop: 6 },
  bannerSub: { fontSize: 14, color: '#D9D2BE', marginTop: 6, width: '70%' },
  bannerStamp: { position: 'absolute', right: 14, top: 14, borderWidth: 2, borderColor: C.brass, borderRadius: 6, paddingHorizontal: 8, paddingVertical: 4, transform: [{ rotate: '8deg' }] },
  bannerStampText: { fontFamily: MONO, fontSize: 11, fontWeight: 'bold', color: C.brass, textAlign: 'center' },

  // ServiceCard (vé)
  ticket: { flexDirection: 'row', height: 130, backgroundColor: C.card, borderRadius: 6, borderWidth: 1, borderColor: C.line, marginBottom: 18 },
  thumb: { width: STUB_W, height: '100%', borderTopLeftRadius: 6, borderBottomLeftRadius: 6 },
  perf: { position: 'absolute', left: STUB_W, top: 12, bottom: 12, borderLeftWidth: 1.5, borderStyle: 'dashed', borderColor: C.line },
  notch: { position: 'absolute', left: STUB_W - 10, width: 20, height: 20, borderRadius: 10, backgroundColor: C.paper, borderWidth: 1, borderColor: C.line },
  ticketBody: { flex: 1, paddingLeft: 22, paddingRight: 12, justifyContent: 'center' },
  ticketNo: { fontFamily: MONO, fontSize: 11, color: C.muted },
  serviceName: { fontSize: 17, fontWeight: '800', color: C.ink, marginTop: 2 },
  meta: { fontSize: 13, color: C.muted, marginTop: 4 },
  price: { fontFamily: MONO, fontSize: 16, fontWeight: 'bold', color: C.burgundy, marginTop: 6 },

  // chi tiết
  detailImg: { width: '100%', height: 210, borderRadius: 6, borderWidth: 1, borderColor: C.line },
  detailCard: { backgroundColor: C.card, borderRadius: 6, borderWidth: 1.5, borderStyle: 'dashed', borderColor: C.green, padding: 16, marginTop: 16 },
  detailTitle: { fontSize: 24, fontWeight: '800', color: C.ink, marginTop: 4 },
  infoRow: { flexDirection: 'row', gap: 10, marginTop: 14 },
  infoBox: { flex: 1, borderWidth: 1, borderColor: C.line, borderRadius: 4, padding: 10 },
  infoLabel: { fontFamily: MONO, fontSize: 10, color: C.muted },
  infoValue: { fontFamily: MONO, fontSize: 16, fontWeight: 'bold', color: C.green, marginTop: 4 },
  desc: { fontSize: 15, color: C.ink, lineHeight: 22, marginTop: 14 },

  // chọn ngày, giờ, tên
  dateRow: { flexDirection: 'row', gap: 6 },
  dateBox: { flex: 1, alignItems: 'center', paddingVertical: 8, borderWidth: 1.5, borderStyle: 'dashed', borderColor: C.line, borderRadius: 4, backgroundColor: C.card },
  dateBoxActive: { backgroundColor: C.burgundy, borderColor: C.burgundy, borderStyle: 'solid' },
  dateWd: { fontFamily: MONO, fontSize: 11, color: C.muted },
  dateNum: { fontSize: 18, fontWeight: '800', color: C.ink, marginTop: 2 },
  slotGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  slot: { width: '31%', paddingVertical: 10, alignItems: 'center', borderWidth: 1.5, borderColor: C.green, borderRadius: 4, backgroundColor: C.card },
  slotActive: { backgroundColor: C.green },
  slotDisabled: { borderColor: C.line, backgroundColor: 'transparent' },
  slotText: { fontFamily: MONO, fontSize: 14, fontWeight: 'bold', color: C.green },
  slotTextOff: { color: C.muted, textDecorationLine: 'line-through' },
  input: { backgroundColor: C.card, borderWidth: 1.5, borderColor: C.green, borderRadius: 4, paddingHorizontal: 12, paddingVertical: 10, fontSize: 16, color: C.ink },

  // phiếu tóm tắt
  summary: { backgroundColor: C.card, borderWidth: 1.5, borderStyle: 'dashed', borderColor: C.green, borderRadius: 6, padding: 16, marginTop: 20 },
  summaryTitle: { fontFamily: MONO, fontSize: 12, fontWeight: 'bold', color: C.burgundy, textAlign: 'center', letterSpacing: 1, marginBottom: 8 },
  sumRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 5 },
  sumLabel: { fontFamily: MONO, fontSize: 13, color: C.muted },
  sumValue: { flexShrink: 1, marginLeft: 12, textAlign: 'right', fontSize: 14, fontWeight: '600', color: C.ink },
  sumStrong: { fontSize: 18, fontWeight: '800', color: C.burgundy },
  sumDivider: { borderTopWidth: 1, borderStyle: 'dashed', borderColor: C.line, marginVertical: 8 },

  // xác nhận
  confWrap: { backgroundColor: C.card, borderRadius: 6, borderWidth: 1, borderColor: C.line, padding: 18 },
  stampOk: { alignSelf: 'center', fontFamily: MONO, fontSize: 18, fontWeight: 'bold', color: C.burgundy, borderWidth: 3, borderColor: C.burgundy, borderRadius: 6, paddingHorizontal: 14, paddingVertical: 4, transform: [{ rotate: '-8deg' }], letterSpacing: 2 },
  confTitle: { fontSize: 22, fontWeight: '800', color: C.green, textAlign: 'center', marginTop: 14 },
  confSub: { fontSize: 14, color: C.muted, textAlign: 'center', marginTop: 4, marginBottom: 6 },
  code: { fontFamily: MONO, fontSize: 12, color: C.muted, textAlign: 'center', marginTop: 12, letterSpacing: 1 },
});
