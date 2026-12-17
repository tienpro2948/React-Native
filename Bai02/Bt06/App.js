import { useMemo, useState } from 'react';
import {
  FlatList,
  Platform,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

// ================= THEME =================
const COLORS = {
  paper: '#FFF4E0',
  card: '#FFFDF8',
  ink: '#2B2D42',
  muted: '#8D8699',
  accent: '#FF6B6B',
  line: '#E3D5BC',
  tape: 'rgba(255, 209, 102, 0.85)',
};

// ================= DATES =================
const WEEK_LABELS = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
const WEEK_NAMES = [
  'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy', 'Chủ Nhật',
];

// getDay() trả về CN = 0, đổi thành Thứ 2 = 0 ... CN = 6
const toWeekIndex = (date) => (date.getDay() + 6) % 7;

// Trả về 7 ngày của tuần chứa `base`, bắt đầu từ thứ 2
const getWeekDays = (base = new Date()) => {
  const start = new Date(base);
  start.setHours(0, 0, 0, 0);
  start.setDate(start.getDate() - toWeekIndex(start));

  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    return d;
  });
};

// ================= DATA =================
// Khóa: 0 = Thứ Hai ... 6 = Chủ Nhật
const SCHEDULE = {
  0: [
    { id: 'T2-1', subject: 'Lập trình React Native', room: 'A2-301', time: '07:00 – 09:30', teacher: 'ThS. Lê Minh Quân', color: '#FF7A59' },
    { id: 'T2-2', subject: 'Cơ sở dữ liệu', room: 'B1-204', time: '09:45 – 11:15', teacher: 'TS. Phạm Thu Hà', color: '#1B998B' },
    { id: 'T2-3', subject: 'Triết học Mác – Lênin', room: 'C3-105', time: '13:00 – 15:00', teacher: 'ThS. Võ Thanh Sơn', color: '#7B61FF' },
    { id: 'T2-4', subject: 'Tiếng Anh chuyên ngành', room: 'D1-402', time: '15:15 – 17:00', teacher: 'Ms. Emily Tran', color: '#E0457B' },
    { id: 'T2-5', subject: 'Thiết kế UI/UX', room: 'A1-110', time: '18:00 – 20:30', teacher: 'ThS. Đặng Khánh Linh', color: '#3A86FF' },
  ],
  1: [
    { id: 'T3-1', subject: 'Kiểm thử phần mềm', room: 'B2-210', time: '08:00 – 10:30', teacher: 'ThS. Trần Bảo Ngọc', color: '#E76F51' },
    { id: 'T3-2', subject: 'Mạng máy tính', room: 'B1-306', time: '13:00 – 15:30', teacher: 'TS. Nguyễn Hữu Phúc', color: '#06A77D' },
    { id: 'T3-3', subject: 'Kỹ năng làm việc nhóm', room: 'Hội trường H', time: '16:00 – 17:30', teacher: 'ThS. Hoàng Mai Anh', color: '#8338EC' },
  ],
  2: [], // Thứ Tư: không có lịch
  3: [
    { id: 'T5-1', subject: 'Phân tích thiết kế hệ thống', room: 'A3-201', time: '07:00 – 09:00', teacher: 'TS. Lý Quang Huy', color: '#FF7A59' },
    { id: 'T5-2', subject: 'Trí tuệ nhân tạo cơ bản', room: 'B2-115', time: '09:15 – 11:45', teacher: 'ThS. Bùi Gia Bảo', color: '#1B998B' },
    { id: 'T5-3', subject: 'Đồ họa máy tính', room: 'Lab 4', time: '13:30 – 16:00', teacher: 'ThS. Ngô Thảo Vy', color: '#E0457B' },
  ],
  4: [
    { id: 'T6-1', subject: 'Đồ án cơ sở', room: 'Online', time: '14:00 – 16:00', teacher: 'ThS. Đỗ Minh Tuấn', color: '#3A86FF' },
    { id: 'T6-2', subject: 'Giáo dục thể chất', room: 'Sân A', time: '16:15 – 17:45', teacher: 'GV. Phan Đức Long', color: '#E76F51' },
  ],
  5: [], // Thứ Bảy: nghỉ
  6: [], // Chủ Nhật: nghỉ
};

// ================= HEADER =================
// Chừa chỗ cho thanh trạng thái trên Android
const TOP_PADDING =
  (Platform.OS === 'android' ? StatusBar.currentHeight ?? 0 : 0) + 16;

function Header({ appName, studentName }) {
  return (
    <View style={headerStyles.wrap}>
      <Text style={headerStyles.appName}>{appName}</Text>
      <View style={headerStyles.highlight} />
      <Text style={headerStyles.student}>✏️ Sinh viên: {studentName}</Text>
    </View>
  );
}

const headerStyles = StyleSheet.create({
  wrap: {
    backgroundColor: COLORS.ink,
    paddingTop: TOP_PADDING,
    paddingHorizontal: 20,
    paddingBottom: 20,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  appName: { fontSize: 28, fontWeight: '800', color: COLORS.paper, letterSpacing: 0.5 },
  highlight: {
    width: 90,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#FFD166',
    marginTop: 4,
  },
  student: { fontSize: 14, color: '#CFC8DD', marginTop: 10 },
});

// ================= DAY STRIP =================
function DayStrip({ days, selectedIndex, todayIndex, onSelect }) {
  return (
    <View style={dayStripStyles.row}>
      {days.map((date, i) => {
        const active = i === selectedIndex;
        return (
          <TouchableOpacity
            key={i}
            onPress={() => onSelect(i)}
            activeOpacity={0.8}
            style={[dayStripStyles.day, active && dayStripStyles.dayActive]}
          >
            <Text style={[dayStripStyles.label, active && dayStripStyles.textActive]}>
              {WEEK_LABELS[i]}
            </Text>
            <Text style={[dayStripStyles.date, active && dayStripStyles.textActive]}>
              {date.getDate()}
            </Text>
            {i === todayIndex && (
              <View style={[dayStripStyles.dot, active && dayStripStyles.dotActive]} />
            )}
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const dayStripStyles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    paddingHorizontal: 12,
    marginTop: 16,
  },
  day: {
    flex: 1,
    marginHorizontal: 3,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 14,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: COLORS.line,
    backgroundColor: COLORS.card,
  },
  dayActive: {
    backgroundColor: COLORS.accent,
    borderColor: COLORS.accent,
    borderStyle: 'solid',
    transform: [{ rotate: '-3deg' }],
  },
  label: { fontSize: 12, fontWeight: '600', color: COLORS.muted },
  date: { fontSize: 18, fontWeight: '800', color: COLORS.ink, marginTop: 2 },
  textActive: { color: '#FFFFFF' },
  dot: { width: 5, height: 5, borderRadius: 3, backgroundColor: COLORS.accent, marginTop: 4 },
  dotActive: { backgroundColor: '#FFFFFF' },
});

// ================= CLASS CARD =================
function ClassCard({ item, index }) {
  // Xen kẽ nghiêng trái/phải cho giống mẩu giấy dán tay
  const tilt = index % 2 === 0 ? '-0.6deg' : '0.6deg';

  return (
    <View style={[cardStyles.card, { transform: [{ rotate: tilt }] }]}>
      <View style={[cardStyles.stripe, { backgroundColor: item.color }]} />
      <View style={cardStyles.body}>
        <View style={[cardStyles.chip, { backgroundColor: item.color }]}>
          <Text style={cardStyles.chipText}>⏰ {item.time}</Text>
        </View>
        <Text style={cardStyles.subject}>{item.subject}</Text>
        <Text style={cardStyles.meta}>📍 Phòng {item.room}</Text>
        <Text style={cardStyles.meta}>👩‍🏫 {item.teacher}</Text>
      </View>
      <View style={cardStyles.tape} />
    </View>
  );
}

const cardStyles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: COLORS.card,
    borderRadius: 10,
    padding: 14,
    marginTop: 14,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
    elevation: 3,
  },
  stripe: { width: 6, borderRadius: 3, marginRight: 12 },
  body: { flex: 1 },
  chip: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    marginBottom: 8,
  },
  chipText: { color: '#FFFFFF', fontWeight: '700', fontSize: 12 },
  subject: { fontSize: 17, fontWeight: '800', color: COLORS.ink },
  meta: { fontSize: 13, color: COLORS.muted, marginTop: 4 },
  tape: {
    position: 'absolute',
    top: -8,
    left: '50%',
    marginLeft: -35,
    width: 70,
    height: 18,
    backgroundColor: COLORS.tape,
    transform: [{ rotate: '-4deg' }],
  },
});

// ================= EMPTY STATE =================
function EmptyState({ dayName }) {
  return (
    <View style={emptyStyles.box}>
      <Text style={emptyStyles.emoji}>🌿</Text>
      <Text style={emptyStyles.title}>{dayName} không có lịch học</Text>
      <Text style={emptyStyles.text}>Chọn ngày khác phía trên hoặc tận hưởng ngày nghỉ nhé!</Text>
    </View>
  );
}

const emptyStyles = StyleSheet.create({
  box: {
    alignItems: 'center',
    paddingVertical: 40,
    marginTop: 20,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: COLORS.line,
    borderRadius: 16,
  },
  emoji: { fontSize: 48 },
  title: { fontSize: 17, fontWeight: '700', color: COLORS.ink, marginTop: 8 },
  text: { fontSize: 13, color: COLORS.muted, marginTop: 4, textAlign: 'center' },
});

// ================= APP =================
export default function App() {
  const days = useMemo(() => getWeekDays(), []);
  const todayIndex = toWeekIndex(new Date());
  const [selected, setSelected] = useState(todayIndex);

  const classes = SCHEDULE[selected] ?? [];
  const date = days[selected];
  const dd = String(date.getDate()).padStart(2, '0');
  const mm = String(date.getMonth() + 1).padStart(2, '0');

  return (
    <SafeAreaView style={appStyles.safe}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.ink} />
      <Header appName="Sổ Lịch Học" studentName="Nguyễn Trần Nhật Tiến" />
      <DayStrip
        days={days}
        selectedIndex={selected}
        todayIndex={todayIndex}
        onSelect={setSelected}
      />

      <View style={appStyles.titleRow}>
        <Text style={appStyles.dayTitle}>
          {WEEK_NAMES[selected]}, {dd}/{mm}
        </Text>
        <Text style={appStyles.count}>{classes.length} môn học</Text>
      </View>

      <FlatList
        data={classes}
        keyExtractor={(item) => item.id}
        renderItem={({ item, index }) => <ClassCard item={item} index={index} />}
        contentContainerStyle={appStyles.list}
        ListEmptyComponent={<EmptyState dayName={WEEK_NAMES[selected]} />}
      />
    </SafeAreaView>
  );
}

const appStyles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.paper },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginTop: 20,
  },
  dayTitle: { fontSize: 18, fontWeight: '800', color: COLORS.ink },
  count: { fontSize: 13, fontWeight: '600', color: COLORS.muted },
  list: { paddingHorizontal: 20, paddingBottom: 32 },
});