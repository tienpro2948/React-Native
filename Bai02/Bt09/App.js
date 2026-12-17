import { useEffect, useRef, useState } from 'react';
import {
  Animated,
  FlatList,
  Platform,
  Pressable,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';

// ================= THEME =================
// Bảng phấn lớp học: nền xanh đen, khung gỗ, chữ phấn trắng và vàng
const C = {
  board: '#2F3E38',
  boardDark: '#243129',
  boardLight: '#3A4D45',
  frame: '#8B5E3C',
  chalk: '#F5F5EF',
  chalkDim: '#B8C2BC',
  yellow: '#FFE066',
  pink: '#FF8FA3',
  blue: '#8ED1FC',
  green: '#A8E6A1',
};
const HAND = Platform.select({ ios: 'Chalkboard SE', default: 'sans-serif' });
const TOP = Platform.OS === 'android' ? (StatusBar.currentHeight ?? 0) : 0;

// ================= DATA =================
const DECKS = [
  {
    id: 'daily',
    title: 'Giao tiếp hằng ngày',
    desc: 'Những từ dùng mỗi ngày khi trò chuyện',
    color: C.yellow,
    cards: [
      { id: 'D01', en: 'morning', vi: 'buổi sáng', pos: 'danh từ', example: 'Good morning, how did you sleep?' },
      { id: 'D02', en: 'breakfast', vi: 'bữa sáng', pos: 'danh từ', example: 'I usually have breakfast at seven.' },
      { id: 'D03', en: 'friend', vi: 'bạn bè', pos: 'danh từ', example: 'She is my best friend.' },
      { id: 'D04', en: 'weather', vi: 'thời tiết', pos: 'danh từ', example: 'The weather is nice today.' },
      { id: 'D05', en: 'family', vi: 'gia đình', pos: 'danh từ', example: 'My family lives in Hue.' },
      { id: 'D06', en: 'favorite', vi: 'yêu thích', pos: 'tính từ', example: 'Coffee is my favorite drink.' },
      { id: 'D07', en: 'market', vi: 'chợ', pos: 'danh từ', example: 'We buy vegetables at the market.' },
      { id: 'D08', en: 'tired', vi: 'mệt mỏi', pos: 'tính từ', example: 'I feel tired after work.' },
      { id: 'D09', en: 'hungry', vi: 'đói', pos: 'tính từ', example: "Let's eat, I'm really hungry." },
      { id: 'D10', en: 'borrow', vi: 'mượn', pos: 'động từ', example: 'Can I borrow your pen?' },
    ],
  },
  {
    id: 'work',
    title: 'Công việc',
    desc: 'Từ vựng khi làm việc ở văn phòng',
    color: C.blue,
    cards: [
      { id: 'W01', en: 'meeting', vi: 'cuộc họp', pos: 'danh từ', example: 'We have a meeting at nine.' },
      { id: 'W02', en: 'deadline', vi: 'hạn chót', pos: 'danh từ', example: 'The deadline is next Friday.' },
      { id: 'W03', en: 'colleague', vi: 'đồng nghiệp', pos: 'danh từ', example: 'My colleague helped me with the report.' },
      { id: 'W04', en: 'schedule', vi: 'lịch trình', pos: 'danh từ', example: 'Please check the schedule for tomorrow.' },
      { id: 'W05', en: 'report', vi: 'báo cáo', pos: 'danh từ', example: 'I need to finish the report today.' },
      { id: 'W06', en: 'salary', vi: 'tiền lương', pos: 'danh từ', example: 'The salary is paid on the fifth.' },
      { id: 'W07', en: 'manager', vi: 'quản lý', pos: 'danh từ', example: 'My manager approved the new plan.' },
      { id: 'W08', en: 'improve', vi: 'cải thiện', pos: 'động từ', example: 'We want to improve our service.' },
      { id: 'W09', en: 'propose', vi: 'đề xuất', pos: 'động từ', example: "I'd like to propose a new idea." },
      { id: 'W10', en: 'available', vi: 'có thời gian rảnh', pos: 'tính từ', example: 'Are you available this afternoon?' },
    ],
  },
];

// ================= COMPONENTS =================

// Thẻ chọn bộ từ trên màn hình đầu tiên
function DeckCard({ deck, onPress }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.deckCard, pressed && styles.pressed]}>
      <View style={[styles.deckBadge, { borderColor: deck.color }]}>
        <Text style={[styles.deckCount, { color: deck.color }]}>{deck.cards.length}</Text>
        <Text style={[styles.deckCountLabel, { color: deck.color }]}>từ</Text>
      </View>
      <View style={styles.deckBody}>
        <Text style={styles.deckTitle}>{deck.title}</Text>
        <Text style={styles.deckDesc}>{deck.desc}</Text>
      </View>
      <Text style={[styles.arrow, { color: deck.color }]}>›</Text>
    </Pressable>
  );
}

// Nhãn nhỏ ở góc thẻ khi đã chấm: đã nhớ hoặc cần ôn tập
function StatusTag({ status }) {
  const known = status === 'known';
  const color = known ? C.green : C.pink;
  return (
    <View style={[styles.tag, { borderColor: color }]}>
      <Text style={[styles.tagText, { color }]}>{known ? '✓ ĐÃ NHỚ' : '✗ ÔN LẠI'}</Text>
    </View>
  );
}

// Flashcard: nhấn để lật. Hai mặt xếp chồng, mỗi mặt có rotateY riêng
function Flashcard({ item, status }) {
  const flip = useRef(new Animated.Value(0)).current; // 0 = mặt trước, 1 = mặt sau
  const enter = useRef(new Animated.Value(0.9)).current; // hiệu ứng thẻ hiện ra
  const [showBack, setShowBack] = useState(false);

  useEffect(() => {
    Animated.spring(enter, { toValue: 1, friction: 6, tension: 80, useNativeDriver: true }).start();
  }, [enter]);

  const onFlip = () => {
    const next = !showBack;
    setShowBack(next);
    Animated.timing(flip, { toValue: next ? 1 : 0, duration: 450, useNativeDriver: true }).start();
  };

  const frontRotate = flip.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '180deg'] });
  const backRotate = flip.interpolate({ inputRange: [0, 1], outputRange: ['180deg', '360deg'] });

  return (
    <Pressable onPress={onFlip} style={styles.flashPressable}>
      <Animated.View
        style={[styles.face, { transform: [{ perspective: 1000 }, { rotateY: frontRotate }, { scale: enter }] }]}
      >
        {status && <StatusTag status={status} />}
        <Text style={styles.posTag}>{item.pos}</Text>
        <Text style={styles.wordEn}>{item.en}</Text>
        <Text style={styles.hint}>Nhấn để xem nghĩa</Text>
      </Animated.View>

      <Animated.View
        style={[
          styles.face,
          styles.faceBack,
          { transform: [{ perspective: 1000 }, { rotateY: backRotate }, { scale: enter }] },
        ]}
      >
        {status && <StatusTag status={status} />}
        <Text style={styles.meaningVi}>{item.vi}</Text>
        <Text style={styles.example}>{item.example}</Text>
        <Text style={styles.hint}>Nhấn để quay lại</Text>
      </Animated.View>
    </Pressable>
  );
}

// Thanh tiến độ: độ rộng thanh tăng dần bằng Animated.timing
function ProgressBar({ current, total }) {
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(anim, { toValue: current / total, duration: 400, useNativeDriver: false }).start();
  }, [anim, current, total]);

  const width = anim.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] });

  return (
    <View style={styles.progressBox}>
      <View style={styles.progressTrack}>
        <Animated.View style={[styles.progressFill, { width }]} />
      </View>
      <Text style={styles.progressText}>
        {current}/{total} thẻ
      </Text>
    </View>
  );
}

// Nút điều hướng và nút chấm điểm
function StudyControls({ canBack, isLast, onBack, onNext, onKnown, onReview }) {
  return (
    <View style={styles.controls}>
      <View style={styles.row}>
        <Pressable onPress={onBack} disabled={!canBack} style={[styles.navBtn, !canBack && styles.off]}>
          <Text style={styles.navText}>← Quay lại</Text>
        </Pressable>
        <Pressable onPress={onNext} style={styles.navBtn}>
          <Text style={styles.navText}>{isLast ? 'Xem kết quả' : 'Tiếp theo →'}</Text>
        </Pressable>
      </View>
      <View style={styles.row}>
        <Pressable onPress={onReview} style={[styles.judgeBtn, { borderColor: C.pink }]}>
          <Text style={[styles.judgeText, { color: C.pink }]}>✗ Cần ôn tập</Text>
        </Pressable>
        <Pressable onPress={onKnown} style={[styles.judgeBtn, styles.judgeKnown]}>
          <Text style={[styles.judgeText, { color: C.board }]}>✓ Đã nhớ</Text>
        </Pressable>
      </View>
    </View>
  );
}

function Score({ label, value, color }) {
  return (
    <View style={styles.score}>
      <Text style={[styles.scoreValue, { color }]}>{value}</Text>
      <Text style={styles.scoreLabel}>{label}</Text>
    </View>
  );
}

// Màn tổng kết: dấu HOÀN THÀNH phóng to rồi thu về, nội dung hiện dần
function ResultSummary({ total, known, review, onRestart, onExit }) {
  const fade = useRef(new Animated.Value(0)).current;
  const stamp = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fade, { toValue: 1, duration: 500, useNativeDriver: true }),
      Animated.spring(stamp, { toValue: 1, friction: 4, tension: 60, useNativeDriver: true }),
    ]).start();
  }, [fade, stamp]);

  const stampScale = stamp.interpolate({ inputRange: [0, 1], outputRange: [2.4, 1] });
  const stampRotate = stamp.interpolate({ inputRange: [0, 1], outputRange: ['-30deg', '-10deg'] });
  const percent = Math.round((known / total) * 100);
  const unrated = total - known - review;

  return (
    <Animated.View style={[styles.summary, { opacity: fade }]}>
      <Animated.View style={[styles.doneStamp, { transform: [{ scale: stampScale }, { rotate: stampRotate }] }]}>
        <Text style={styles.doneText}>HOÀN THÀNH</Text>
      </Animated.View>
      <Text style={styles.summaryTitle}>{percent}% đã nhớ</Text>
      <View style={styles.scoreRow}>
        <Score label="Đã nhớ" value={known} color={C.green} />
        <Score label="Cần ôn" value={review} color={C.pink} />
        <Score label="Chưa chấm" value={unrated} color={C.chalkDim} />
      </View>
      <Pressable onPress={onRestart} style={({ pressed }) => [styles.primaryBtn, pressed && styles.pressed]}>
        <Text style={styles.primaryText}>↻ Học lại bộ này</Text>
      </Pressable>
      <Pressable onPress={onExit} style={({ pressed }) => [styles.ghostBtn, pressed && styles.pressed]}>
        <Text style={styles.ghostText}>Chọn bộ khác</Text>
      </Pressable>
    </Animated.View>
  );
}

// ================= SCREENS =================

function DeckSelectScreen({ decks, onSelect }) {
  return (
    <View style={styles.screen}>
      <View style={styles.intro}>
        <Text style={styles.appTitle}>Bảng phấn</Text>
        <Text style={styles.appSub}>Chọn một bộ từ để bắt đầu học</Text>
      </View>
      <FlatList
        data={decks}
        keyExtractor={(d) => d.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => <DeckCard deck={item} onPress={() => onSelect(item)} />}
      />
    </View>
  );
}

// Màn học: giữ thẻ đang xem, kết quả từng thẻ và trạng thái hoàn thành
function StudyScreen({ deck, onExit, onRestart }) {
  const total = deck.cards.length;
  const [index, setIndex] = useState(0);
  const [results, setResults] = useState({}); // { [id thẻ]: 'known' | 'review' }
  const [finished, setFinished] = useState(false);

  const card = deck.cards[index];
  const isLast = index === total - 1;
  const known = Object.values(results).filter((v) => v === 'known').length;
  const review = Object.values(results).filter((v) => v === 'review').length;

  const goNext = () => {
    if (isLast) setFinished(true);
    else setIndex((i) => i + 1);
  };
  const goBack = () => setIndex((i) => Math.max(0, i - 1));
  const judge = (status) => {
    setResults((r) => ({ ...r, [card.id]: status }));
    goNext();
  };

  const topBar = (
    <View style={styles.topBar}>
      <Pressable onPress={onExit} hitSlop={10} style={styles.sideSlot}>
        <Text style={styles.backLink}>← Bộ khác</Text>
      </Pressable>
      <Text style={styles.topTitle} numberOfLines={1}>
        {deck.title}
      </Text>
      <View style={styles.sideSlot} />
    </View>
  );

  if (finished) {
    return (
      <View style={styles.screen}>
        {topBar}
        <ResultSummary total={total} known={known} review={review} onRestart={onRestart} onExit={onExit} />
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      {topBar}
      <ProgressBar current={index + 1} total={total} />
      <View style={styles.stage}>
        <Flashcard key={card.id} item={card} status={results[card.id]} />
      </View>
      <StudyControls
        canBack={index > 0}
        isLast={isLast}
        onBack={goBack}
        onNext={goNext}
        onKnown={() => judge('known')}
        onReview={() => judge('review')}
      />
    </View>
  );
}

// ================= APP =================
export default function App() {
  const [deck, setDeck] = useState(null);
  const [round, setRound] = useState(0); // tăng lên khi học lại để reset màn học

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" backgroundColor={C.board} />
      {deck ? (
        <StudyScreen
          key={`${deck.id}-${round}`}
          deck={deck}
          onExit={() => setDeck(null)}
          onRestart={() => setRound((r) => r + 1)}
        />
      ) : (
        <DeckSelectScreen decks={DECKS} onSelect={setDeck} />
      )}
    </SafeAreaView>
  );
}

// ================= STYLES =================
const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.board, paddingTop: TOP },
  screen: { flex: 1, backgroundColor: C.board, paddingHorizontal: 20, paddingTop: 12, paddingBottom: 16 },
  pressed: { opacity: 0.8 },
  off: { opacity: 0.35 },

  // màn chọn bộ
  intro: {
    alignItems: 'center',
    paddingVertical: 16,
    marginBottom: 16,
    borderBottomWidth: 2,
    borderStyle: 'dashed',
    borderColor: C.frame,
  },
  appTitle: { fontFamily: HAND, fontSize: 30, fontWeight: 'bold', color: C.chalk },
  appSub: { fontSize: 14, color: C.chalkDim, marginTop: 4 },
  list: { paddingBottom: 30 },
  deckCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: C.boardDark,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: C.chalkDim,
    borderRadius: 14,
    padding: 16,
    marginBottom: 14,
  },
  deckBadge: {
    width: 58,
    height: 58,
    borderRadius: 29,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deckCount: { fontSize: 20, fontWeight: 'bold' },
  deckCountLabel: { fontSize: 10 },
  deckBody: { flex: 1, marginLeft: 14 },
  deckTitle: { fontFamily: HAND, fontSize: 18, fontWeight: 'bold', color: C.chalk },
  deckDesc: { fontSize: 13, color: C.chalkDim, marginTop: 4 },
  arrow: { fontSize: 30, fontWeight: 'bold' },

  // thanh trên màn học
  topBar: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10 },
  sideSlot: { width: 90 },
  backLink: { color: C.blue, fontWeight: '600', fontSize: 14 },
  topTitle: { flex: 1, textAlign: 'center', fontFamily: HAND, fontSize: 18, fontWeight: 'bold', color: C.chalk },

  // tiến độ
  progressBox: { marginBottom: 16 },
  progressTrack: {
    height: 14,
    borderRadius: 7,
    borderWidth: 2,
    borderColor: C.frame,
    backgroundColor: C.boardDark,
    overflow: 'hidden',
  },
  progressFill: { height: '100%', backgroundColor: C.yellow, borderRadius: 7 },
  progressText: { color: C.chalk, marginTop: 6, textAlign: 'right', fontWeight: 'bold' },

  // flashcard
  stage: { flex: 1, justifyContent: 'center' },
  flashPressable: { height: 320, width: '100%' },
  face: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backfaceVisibility: 'hidden',
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: C.chalk,
    borderRadius: 16,
    backgroundColor: C.boardDark,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  faceBack: { backgroundColor: C.boardLight, borderColor: C.yellow },
  posTag: { fontSize: 13, color: C.blue, fontStyle: 'italic', letterSpacing: 1 },
  wordEn: { fontFamily: HAND, fontSize: 40, fontWeight: 'bold', color: C.chalk, marginTop: 10, textAlign: 'center' },
  meaningVi: { fontFamily: HAND, fontSize: 32, fontWeight: 'bold', color: C.yellow, textAlign: 'center' },
  example: { fontSize: 15, color: C.chalk, fontStyle: 'italic', textAlign: 'center', marginTop: 16, lineHeight: 22 },
  hint: { position: 'absolute', bottom: 14, fontSize: 12, color: C.chalkDim },
  tag: {
    position: 'absolute',
    top: 12,
    right: 12,
    borderWidth: 2,
    borderRadius: 4,
    paddingHorizontal: 8,
    paddingVertical: 2,
    transform: [{ rotate: '6deg' }],
  },
  tagText: { fontSize: 11, fontWeight: 'bold', letterSpacing: 1 },

  // nút điều khiển
  controls: { marginTop: 16 },
  row: { flexDirection: 'row', gap: 10, marginTop: 10 },
  navBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: C.chalkDim,
    alignItems: 'center',
  },
  navText: { color: C.chalk, fontWeight: '600' },
  judgeBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 10,
    borderWidth: 2,
    alignItems: 'center',
    backgroundColor: C.boardDark,
  },
  judgeKnown: { backgroundColor: C.green, borderColor: C.green },
  judgeText: { fontWeight: 'bold', fontSize: 15 },

  // tổng kết
  summary: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  doneStamp: {
    borderWidth: 4,
    borderColor: C.pink,
    borderRadius: 10,
    paddingHorizontal: 18,
    paddingVertical: 8,
    marginBottom: 18,
  },
  doneText: { fontFamily: HAND, fontSize: 30, fontWeight: 'bold', color: C.pink, letterSpacing: 2 },
  summaryTitle: { fontFamily: HAND, fontSize: 24, fontWeight: 'bold', color: C.yellow },
  scoreRow: { flexDirection: 'row', marginTop: 18, alignSelf: 'stretch' },
  score: {
    flex: 1,
    alignItems: 'center',
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: C.chalkDim,
    borderRadius: 10,
    paddingVertical: 12,
    marginHorizontal: 4,
  },
  scoreValue: { fontSize: 26, fontWeight: 'bold' },
  scoreLabel: { fontSize: 12, color: C.chalkDim, marginTop: 2 },
  primaryBtn: {
    marginTop: 26,
    alignSelf: 'stretch',
    backgroundColor: C.yellow,
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  primaryText: { color: C.board, fontWeight: 'bold', fontSize: 15 },
  ghostBtn: {
    marginTop: 12,
    alignSelf: 'stretch',
    paddingVertical: 14,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: C.chalkDim,
    alignItems: 'center',
  },
  ghostText: { color: C.chalk, fontWeight: '600' },
});
