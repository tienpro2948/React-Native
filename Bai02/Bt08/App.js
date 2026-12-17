import { createContext, useContext, useMemo, useState } from 'react';
import {
  FlatList,
  Image,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import { DrawerActions, NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createDrawerNavigator } from '@react-navigation/drawer';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';

// ================= THEME =================
// Bưu thiếp du lịch: nền biển sương, giấy bưu thiếp, tem đỏ san hô, nắng vàng
const C = {
  sea: '#0E7C86',
  seaDark: '#0A4F56',
  sun: '#FFC93C',
  coral: '#F26B5B',
  paper: '#FFFBF2',
  mist: '#E6F3F2',
  ink: '#1B2A41',
  muted: '#6B7A8F',
  line: '#B9D6D3',
  edge: '#E8DCC4',
};
const SERIF = Platform.select({ ios: 'Georgia', default: 'serif' });

// ================= DATA =================
const CATEGORIES = [
  { key: 'all', label: 'Tất cả', icon: '🌍' },
  { key: 'sea', label: 'Biển', icon: '🌊' },
  { key: 'mountain', label: 'Núi', icon: '⛰️' },
  { key: 'city', label: 'Thành phố', icon: '🏙️' },
  { key: 'culture', label: 'Văn hóa', icon: '🏮' },
];

const DESTINATIONS = [
  {
    id: 'BC01',
    name: 'Đà Lạt',
    region: 'Lâm Đồng',
    category: 'mountain',
    days: 3,
    cost: 2500000,
    tagline: 'Thành phố ngàn hoa, sương sớm và cà phê',
    desc: 'Đồi thông, hồ Xuân Hương và những vườn hoa quanh năm. Nên đi vào mùa hoa để có những tấm ảnh đẹp nhất.',
    image: 'https://picsum.photos/seed/dalat/600/400',
  },
  {
    id: 'BC02',
    name: 'Hội An',
    region: 'Quảng Nam',
    category: 'culture',
    days: 2,
    cost: 1800000,
    tagline: 'Phố cổ đèn lồng lúc chiều tà',
    desc: 'Phố cổ với nhà gỗ rêu phong, đèn lồng về đêm và những món ăn đường phố đậm vị miền Trung.',
    image: 'https://picsum.photos/seed/hoian/600/400',
  },
  {
    id: 'BC03',
    name: 'Hạ Long',
    region: 'Quảng Ninh',
    category: 'sea',
    days: 2,
    cost: 2200000,
    tagline: 'Vịnh nghìn đảo trôi trên mặt nước',
    desc: 'Du thuyền qua những hòn đảo đá vôi, chèo kayak vào hang động và ngắm hoàng hôn trên boong tàu.',
    image: 'https://picsum.photos/seed/halong/600/400',
  },
  {
    id: 'BC04',
    name: 'Sapa',
    region: 'Lào Cai',
    category: 'mountain',
    days: 3,
    cost: 2300000,
    tagline: 'Ruộng bậc thang mùa lúa chín',
    desc: 'Ruộng bậc thang, bản làng của người Mông và đỉnh Fansipan nhìn từ trên mây.',
    image: 'https://picsum.photos/seed/sapa/600/400',
  },
  {
    id: 'BC05',
    name: 'Phú Quốc',
    region: 'Kiên Giang',
    category: 'sea',
    days: 4,
    cost: 3200000,
    tagline: 'Hoàng hôn và nước biển trong xanh',
    desc: 'Bãi Sao, cáp treo vượt biển và những quán hải sản ven biển buổi tối.',
    image: 'https://picsum.photos/seed/phuquoc/600/400',
  },
  {
    id: 'BC06',
    name: 'Hà Nội',
    region: 'Hà Nội',
    category: 'city',
    days: 2,
    cost: 1500000,
    tagline: 'Phố cổ, hồ Gươm và cà phê vỉa hè',
    desc: 'Hồ Hoàn Kiếm buổi sớm, dạo quanh các phố cổ và ăn phở nóng vào lúc tờ mờ sáng.',
    image: 'https://picsum.photos/seed/hanoi/600/400',
  },
  {
    id: 'BC07',
    name: 'Huế',
    region: 'Thừa Thiên Huế',
    category: 'culture',
    days: 2,
    cost: 1600000,
    tagline: 'Cố đô với kinh thành và sông Hương',
    desc: 'Đại Nội, lăng tẩm các vua Nguyễn và chuyến thuyền rồng trên sông Hương.',
    image: 'https://picsum.photos/seed/hue/600/400',
  },
  {
    id: 'BC08',
    name: 'Nha Trang',
    region: 'Khánh Hòa',
    category: 'sea',
    days: 3,
    cost: 2600000,
    tagline: 'Biển xanh, đảo nhỏ và nắng vàng',
    desc: 'Tắm biển Trần Phú, tour các đảo bằng tàu đáy kính và tắm bùn khoáng.',
    image: 'https://picsum.photos/seed/nhatrang/600/400',
  },
];

// ================= HELPERS =================
const formatPrice = (n) => n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.') + 'đ';
const openMenu = (navigation) => navigation.dispatch(DrawerActions.openDrawer());

// ================= FAVORITES CONTEXT =================
// Danh sách yêu thích dùng chung cho Trang chủ, Yêu thích, Cá nhân và Chi tiết
const FavoritesContext = createContext(null);
const useFavorites = () => useContext(FavoritesContext);

function FavoritesProvider({ children }) {
  const [favIds, setFavIds] = useState(['BC01', 'BC03']);

  const value = useMemo(
    () => ({
      favIds,
      isFavorite: (id) => favIds.includes(id),
      toggleFavorite: (id) =>
        setFavIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id])),
    }),
    [favIds]
  );

  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>;
}

// ================= COMPONENTS =================

// Thanh tiêu đề dùng chung: nút ☰ mở menu, tiêu đề, tem góc phải
function TravelHeader({ title, subtitle, onMenu }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
      {onMenu && (
        <Pressable onPress={onMenu} hitSlop={10} style={styles.menuBtn}>
          <Text style={styles.menuIcon}>☰</Text>
        </Pressable>
      )}
      <View style={styles.headerText}>
        <Text style={styles.headerTitle}>{title}</Text>
        {subtitle ? <Text style={styles.headerSub}>{subtitle}</Text> : null}
      </View>
      <View style={styles.headerStamp}>
        <Text style={styles.headerStampText}>VN</Text>
      </View>
    </View>
  );
}

// Banner nổi bật ở đầu trang chủ
function HomeBanner() {
  return (
    <View style={styles.banner}>
      <Image source={{ uri: 'https://picsum.photos/seed/travelbanner/800/450' }} style={styles.bannerImg} />
      <View style={styles.bannerOverlay}>
        <Text style={styles.bannerKicker}>CHUYẾN ĐI MỚI MỖI TUẦN</Text>
        <Text style={styles.bannerTitle}>{'Gửi lời chào\ntừ Việt Nam'}</Text>
        <Text style={styles.bannerSub}>Ưu đãi cho 3 bưu thiếp đầu tiên của bạn</Text>
      </View>
      <View style={styles.bannerStamp}>
        <Text style={styles.bannerStampText}>{'GIẢM\n20%'}</Text>
      </View>
    </View>
  );
}

// Danh mục ngang: chọn chip để lọc danh sách bưu thiếp
function CategoryList({ categories, selected, onSelect }) {
  return (
    <FlatList
      data={categories}
      horizontal
      showsHorizontalScrollIndicator={false}
      keyExtractor={(c) => c.key}
      style={styles.catList}
      contentContainerStyle={styles.catRow}
      renderItem={({ item }) => {
        const active = item.key === selected;
        return (
          <Pressable
            onPress={() => onSelect(item.key)}
            style={[styles.chip, active && styles.chipActive]}
          >
            <Text style={[styles.chipText, active && styles.onDark]}>
              {item.icon} {item.label}
            </Text>
          </Pressable>
        );
      }}
    />
  );
}

// Tấm bưu thiếp: ảnh trong khung trắng, tem góc phải, dấu bưu điện đè lên ảnh
function DestinationCard({ item, index, isFavorite, onPress, onToggleFavorite }) {
  const tilt = index % 2 === 0 ? '-0.8deg' : '0.8deg';
  const icon = CATEGORIES.find((c) => c.key === item.category)?.icon;

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.postcard, { transform: [{ rotate: tilt }] }, pressed && styles.pressed]}
    >
      <View style={styles.photoFrame}>
        <Image source={{ uri: item.image }} style={styles.photo} />
        <View style={styles.stamp}>
          <Text style={styles.stampEmoji}>{icon}</Text>
          <Text style={styles.stampText}>VN</Text>
        </View>
      </View>

      <View style={styles.cardBody}>
        <View style={styles.cardTop}>
          <Text style={styles.placeName}>{item.name}</Text>
          <Pressable onPress={onToggleFavorite} hitSlop={10}>
            <Text style={[styles.heart, isFavorite && styles.heartOn]}>{isFavorite ? '♥' : '♡'}</Text>
          </Pressable>
        </View>
        <Text style={styles.tagline}>“{item.tagline}”</Text>
        <Text style={styles.meta}>
          {item.region} · {item.days} ngày
        </Text>
      </View>

      <View style={styles.postmark}>
        <Text style={styles.postmarkText}>{`${item.name.toUpperCase()}\nĐÃ GỬI`}</Text>
      </View>
    </Pressable>
  );
}

// Thẻ yêu thích: bưu thiếp nhỏ, bấm để xem chi tiết, bấm "Bỏ lưu" để gỡ
function FavoriteCard({ item, onPress, onRemove }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.favCard, pressed && styles.pressed]}>
      <Image source={{ uri: item.image }} style={styles.favThumb} />
      <View style={styles.favBody}>
        <Text style={styles.favPlace}>{item.name}</Text>
        <Text style={styles.favMeta}>
          {item.region} · {item.days} ngày
        </Text>
        <Text style={styles.favCost}>~ {formatPrice(item.cost)}/người</Text>
      </View>
      <Pressable onPress={onRemove} hitSlop={8} style={styles.removeBtn}>
        <Text style={styles.removeText}>Bỏ lưu</Text>
      </Pressable>
    </Pressable>
  );
}

// Thông tin cá nhân: avatar, tên, email và các số liệu
function ProfileInfo({ name, email, memberSince, savedCount, tripCount }) {
  const initials = name.split(' ').slice(-2).map((w) => w[0]).join('').toUpperCase();
  return (
    <View style={styles.profileCard}>
      <View style={styles.avatar}>
        <Text style={styles.avatarText}>{initials}</Text>
      </View>
      <Text style={styles.profileName}>{name}</Text>
      <Text style={styles.profileEmail}>{email}</Text>
      <View style={styles.statRow}>
        <Stat label="ĐÃ LƯU" value={savedCount} />
        <Stat label="ĐÃ ĐI" value={tripCount} />
        <Stat label="THÀNH VIÊN" value={memberSince} />
      </View>
    </View>
  );
}

function Stat({ label, value }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function InfoBox({ label, value }) {
  return (
    <View style={styles.infoBox}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  );
}

function SettingRow({ label, value, onChange }) {
  return (
    <View style={styles.settingRow}>
      <Text style={styles.settingLabel}>{label}</Text>
      <Switch
        value={value}
        onValueChange={onChange}
        trackColor={{ false: C.line, true: C.sea }}
        thumbColor={C.paper}
      />
    </View>
  );
}

function ContactLine({ icon, label, value }) {
  return (
    <View style={styles.contactRow}>
      <Text style={styles.contactIcon}>{icon}</Text>
      <View>
        <Text style={styles.contactLabel}>{label}</Text>
        <Text style={styles.contactValue}>{value}</Text>
      </View>
    </View>
  );
}

// ================= SCREENS =================

function HomeScreen({ navigation }) {
  const { isFavorite, toggleFavorite } = useFavorites();
  const [category, setCategory] = useState('all');
  const data = useMemo(
    () => (category === 'all' ? DESTINATIONS : DESTINATIONS.filter((d) => d.category === category)),
    [category]
  );

  return (
    <View style={styles.screen}>
      <TravelHeader
        title="Bưu thiếp hành trình"
        subtitle="Chào Nhật Tiến, hôm nay đi đâu?"
        onMenu={() => openMenu(navigation)}
      />
      <FlatList
        data={data}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          <>
            <HomeBanner />
            <Text style={styles.sectionTitle}>— ĐIỂM ĐẾN —</Text>
            <CategoryList categories={CATEGORIES} selected={category} onSelect={setCategory} />
          </>
        }
        renderItem={({ item, index }) => (
          <DestinationCard
            item={item}
            index={index}
            isFavorite={isFavorite(item.id)}
            onPress={() => navigation.navigate('Detail', { id: item.id })}
            onToggleFavorite={() => toggleFavorite(item.id)}
          />
        )}
      />
    </View>
  );
}

function FavoritesScreen({ navigation }) {
  const { favIds, toggleFavorite } = useFavorites();
  const favorites = DESTINATIONS.filter((d) => favIds.includes(d.id));

  return (
    <View style={styles.screen}>
      <TravelHeader
        title="Bưu thiếp yêu thích"
        subtitle={`${favorites.length} địa điểm đã lưu`}
        onMenu={() => openMenu(navigation)}
      />
      <FlatList
        data={favorites}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <FavoriteCard
            item={item}
            onPress={() => navigation.navigate('Detail', { id: item.id })}
            onRemove={() => toggleFavorite(item.id)}
          />
        )}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyIcon}>💌</Text>
            <Text style={styles.emptyTitle}>Chưa có bưu thiếp nào</Text>
            <Text style={styles.emptyText}>Nhấn ♡ ở trang chủ để lưu điểm đến yêu thích.</Text>
          </View>
        }
      />
    </View>
  );
}

function ProfileScreen({ navigation }) {
  const { favIds } = useFavorites();

  return (
    <View style={styles.screen}>
      <TravelHeader
        title="Hồ sơ du khách"
        subtitle="Thông tin tài khoản"
        onMenu={() => openMenu(navigation)}
      />
      <ScrollView contentContainerStyle={styles.pad}>
        <ProfileInfo
          name="Nguyễn Trần Nhật Tiến"
          email="tien@example.com"
          memberSince="2026"
          savedCount={favIds.length}
          tripCount={2}
        />
      </ScrollView>
    </View>
  );
}

function DetailScreen({ route }) {
  const { id } = route.params;
  const { isFavorite, toggleFavorite } = useFavorites();
  const item = DESTINATIONS.find((d) => d.id === id);
  const liked = isFavorite(id);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.pad}>
      <Image source={{ uri: item.image }} style={styles.detailImg} />
      <View style={styles.detailCard}>
        <Text style={styles.detailName}>{item.name}</Text>
        <Text style={styles.detailRegion}>{item.region}</Text>
        <Text style={styles.detailTagline}>“{item.tagline}”</Text>
        <View style={styles.infoRow}>
          <InfoBox label="SỐ NGÀY" value={`${item.days} ngày`} />
          <InfoBox label="CHI PHÍ/NGƯỜI" value={formatPrice(item.cost)} />
        </View>
        <Text style={styles.desc}>{item.desc}</Text>
      </View>

      <Pressable
        onPress={() => toggleFavorite(id)}
        style={({ pressed }) => [styles.primaryBtn, pressed && styles.pressed]}
      >
        <Text style={styles.primaryText}>{liked ? '♥ ĐÃ LƯU · BỎ LƯU' : '♡ LƯU VÀO YÊU THÍCH'}</Text>
      </Pressable>
    </ScrollView>
  );
}

function AboutScreen({ navigation }) {
  return (
    <View style={styles.screen}>
      <TravelHeader title="Giới thiệu" subtitle="Về TravellingApp" onMenu={() => openMenu(navigation)} />
      <ScrollView contentContainerStyle={styles.pad}>
        <View style={styles.paperCard}>
          <Text style={styles.bodyTitle}>Gửi thư từ hành trình</Text>
          <Text style={styles.body}>
            TravellingApp giúp bạn khám phá các điểm đến ở Việt Nam. Mỗi địa điểm là một tấm bưu thiếp,
            bạn có thể xem chi tiết và lưu lại những nơi muốn đi.
          </Text>
          <Text style={styles.body}>
            Ứng dụng có ba tab chính: Trang chủ, Yêu thích và Cá nhân. Menu bên trái mở các mục Giới
            thiệu, Cài đặt và Liên hệ.
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

function SettingsScreen({ navigation }) {
  const [notify, setNotify] = useState(true);
  const [saveData, setSaveData] = useState(false);

  return (
    <View style={styles.screen}>
      <TravelHeader title="Cài đặt" subtitle="Tùy chỉnh ứng dụng" onMenu={() => openMenu(navigation)} />
      <ScrollView contentContainerStyle={styles.pad}>
        <SettingRow label="Nhận thông báo ưu đãi" value={notify} onChange={setNotify} />
        <SettingRow label="Tiết kiệm dữ liệu khi xem ảnh" value={saveData} onChange={setSaveData} />
      </ScrollView>
    </View>
  );
}

function ContactScreen({ navigation }) {
  return (
    <View style={styles.screen}>
      <TravelHeader title="Liên hệ" subtitle="Gửi thư cho chúng tôi" onMenu={() => openMenu(navigation)} />
      <ScrollView contentContainerStyle={styles.pad}>
        <ContactLine icon="✉️" label="Email" value="hotro@travellingapp.vn" />
        <ContactLine icon="📞" label="Hotline" value="1900 0000" />
        <ContactLine icon="📮" label="Địa chỉ" value="Hà Nội, Việt Nam" />
      </ScrollView>
    </View>
  );
}

// ================= NAVIGATION =================
const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();
const Drawer = createDrawerNavigator();

// Tab Navigation: Trang chủ, Yêu thích, Cá nhân
function TabsScreen() {
  const { favIds } = useFavorites();

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: C.coral,
        tabBarInactiveTintColor: C.muted,
        tabBarStyle: { backgroundColor: C.paper, borderTopColor: C.line },
        tabBarBadgeStyle: { backgroundColor: C.sun, color: C.ink },
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{ tabBarLabel: 'Trang chủ', tabBarIcon: () => <Text>🏠</Text> }}
      />
      <Tab.Screen
        name="Favorites"
        component={FavoritesScreen}
        options={{
          tabBarLabel: 'Yêu thích',
          tabBarIcon: () => <Text>♥</Text>,
          tabBarBadge: favIds.length > 0 ? favIds.length : undefined,
        }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{ tabBarLabel: 'Cá nhân', tabBarIcon: () => <Text>👤</Text> }}
      />
    </Tab.Navigator>
  );
}

// Drawer Navigation: Trang chính (chứa Tab), Giới thiệu, Cài đặt, Liên hệ
function MainDrawer() {
  return (
    <Drawer.Navigator
      screenOptions={{
        headerShown: false,
        drawerActiveTintColor: C.sea,
        drawerInactiveTintColor: C.ink,
        drawerStyle: { backgroundColor: C.paper, width: 260 },
      }}
    >
      <Drawer.Screen name="Tabs" component={TabsScreen} options={{ drawerLabel: 'Trang chính' }} />
      <Drawer.Screen name="About" component={AboutScreen} options={{ drawerLabel: 'Giới thiệu' }} />
      <Drawer.Screen name="Settings" component={SettingsScreen} options={{ drawerLabel: 'Cài đặt' }} />
      <Drawer.Screen name="Contact" component={ContactScreen} options={{ drawerLabel: 'Liên hệ' }} />
    </Drawer.Navigator>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <FavoritesProvider>
          <StatusBar barStyle="light-content" backgroundColor={C.seaDark} />
          <NavigationContainer>
            {/* Stack Navigation: màn hình Main (Drawer + Tab) và màn hình Detail */}
            <Stack.Navigator
              screenOptions={{
                headerStyle: { backgroundColor: C.sea },
                headerTintColor: C.paper,
                headerTitleStyle: { fontFamily: SERIF, fontWeight: 'bold' },
                contentStyle: { backgroundColor: C.mist },
              }}
            >
              <Stack.Screen name="Main" component={MainDrawer} options={{ headerShown: false }} />
              <Stack.Screen
                name="Detail"
                component={DetailScreen}
                options={({ route }) => ({
                  title: DESTINATIONS.find((d) => d.id === route.params.id)?.name ?? 'Chi tiết',
                })}
              />
            </Stack.Navigator>
          </NavigationContainer>
        </FavoritesProvider>
      </GestureHandlerRootView>
    </SafeAreaProvider>
  );
}

// ================= STYLES =================
const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: C.mist },
  pad: { padding: 20, paddingBottom: 40 },
  list: { paddingHorizontal: 20, paddingBottom: 32 },
  pressed: { opacity: 0.85 },
  onDark: { color: C.paper },

  // thanh tiêu đề
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: C.sea,
    paddingHorizontal: 20,
    paddingBottom: 18,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  menuBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: C.sun,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  menuIcon: { color: C.paper, fontSize: 18 },
  headerText: { flex: 1 },
  headerTitle: { fontFamily: SERIF, fontSize: 22, fontWeight: 'bold', color: C.paper },
  headerSub: { fontSize: 13, color: '#CFE8E6', marginTop: 2 },
  headerStamp: {
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: C.sun,
    paddingHorizontal: 6,
    paddingVertical: 3,
    marginLeft: 8,
    transform: [{ rotate: '6deg' }],
  },
  headerStampText: { color: C.sun, fontWeight: 'bold', fontSize: 12, letterSpacing: 1 },

  // banner
  banner: {
    height: 190,
    borderRadius: 14,
    overflow: 'hidden',
    marginTop: 20,
    backgroundColor: C.seaDark,
  },
  bannerImg: { position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' },
  bannerOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    backgroundColor: 'rgba(10,79,86,0.6)',
    padding: 18,
    justifyContent: 'flex-end',
  },
  bannerKicker: { fontSize: 11, fontWeight: 'bold', color: C.sun, letterSpacing: 1.5 },
  bannerTitle: { fontFamily: SERIF, fontSize: 28, fontWeight: 'bold', color: C.paper, marginTop: 6, lineHeight: 34 },
  bannerSub: { fontSize: 14, color: '#E3F4F2', marginTop: 6 },
  bannerStamp: {
    position: 'absolute',
    top: 14,
    right: 14,
    backgroundColor: C.coral,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 4,
    transform: [{ rotate: '8deg' }],
  },
  bannerStampText: { color: C.paper, fontWeight: 'bold', fontSize: 12, textAlign: 'center' },

  sectionTitle: { fontSize: 13, fontWeight: 'bold', color: C.seaDark, letterSpacing: 1, marginTop: 22, marginBottom: 10 },

  // danh mục
  catList: { flexGrow: 0, marginTop: 4 },
  catRow: { paddingVertical: 2 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: C.sea,
    backgroundColor: C.paper,
    marginRight: 8,
  },
  chipActive: { backgroundColor: C.sea },
  chipText: { fontSize: 13, fontWeight: '600', color: C.seaDark },

  // bưu thiếp
  postcard: {
    backgroundColor: C.paper,
    borderRadius: 4,
    padding: 10,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: C.edge,
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  photoFrame: { height: 170, borderRadius: 2, overflow: 'hidden', backgroundColor: C.line },
  photo: { width: '100%', height: '100%' },
  stamp: {
    position: 'absolute',
    top: 10,
    right: 10,
    backgroundColor: C.paper,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: C.coral,
    paddingHorizontal: 8,
    paddingVertical: 4,
    alignItems: 'center',
    transform: [{ rotate: '4deg' }],
  },
  stampEmoji: { fontSize: 18 },
  stampText: { fontSize: 10, fontWeight: 'bold', color: C.coral, letterSpacing: 1 },
  cardBody: { paddingTop: 12, paddingLeft: 6, paddingRight: 92, paddingBottom: 4 },
  cardTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  placeName: { fontFamily: SERIF, fontSize: 22, fontWeight: 'bold', color: C.ink },
  heart: { fontSize: 24, color: C.muted },
  heartOn: { color: C.coral },
  tagline: { fontFamily: SERIF, fontStyle: 'italic', fontSize: 14, color: C.seaDark, marginTop: 4 },
  meta: { fontSize: 12, color: C.muted, marginTop: 6 },
  postmark: {
    position: 'absolute',
    right: 14,
    top: 118,
    width: 86,
    height: 86,
    borderRadius: 43,
    borderWidth: 2,
    borderColor: 'rgba(27,42,65,0.45)',
    backgroundColor: 'rgba(255,251,242,0.85)',
    alignItems: 'center',
    justifyContent: 'center',
    transform: [{ rotate: '-14deg' }],
  },
  postmarkText: { fontSize: 9, fontWeight: 'bold', color: C.ink, textAlign: 'center', letterSpacing: 0.5 },

  // yêu thích
  favCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: C.paper,
    borderRadius: 6,
    padding: 10,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: C.edge,
  },
  favThumb: { width: 84, height: 84, borderRadius: 4 },
  favBody: { flex: 1, marginLeft: 12 },
  favPlace: { fontFamily: SERIF, fontSize: 18, fontWeight: 'bold', color: C.ink },
  favMeta: { fontSize: 12, color: C.muted, marginTop: 2 },
  favCost: { fontSize: 13, fontWeight: 'bold', color: C.coral, marginTop: 6 },
  removeBtn: {
    borderWidth: 1,
    borderColor: C.coral,
    borderRadius: 14,
    paddingHorizontal: 10,
    paddingVertical: 5,
    marginLeft: 8,
  },
  removeText: { fontSize: 11, fontWeight: 'bold', color: C.coral },
  empty: { alignItems: 'center', marginTop: 60 },
  emptyIcon: { fontSize: 48 },
  emptyTitle: { fontFamily: SERIF, fontSize: 18, fontWeight: 'bold', color: C.ink, marginTop: 8 },
  emptyText: { fontSize: 13, color: C.muted, marginTop: 4, textAlign: 'center' },

  // cá nhân
  profileCard: {
    alignItems: 'center',
    backgroundColor: C.paper,
    borderRadius: 14,
    padding: 22,
    marginTop: 20,
    borderWidth: 1,
    borderColor: C.edge,
  },
  avatar: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: C.sea,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: C.sun,
  },
  avatarText: { fontFamily: SERIF, fontSize: 28, fontWeight: 'bold', color: C.paper },
  profileName: { fontFamily: SERIF, fontSize: 20, fontWeight: 'bold', color: C.ink, marginTop: 12, textAlign: 'center' },
  profileEmail: { fontSize: 13, color: C.muted, marginTop: 2 },
  statRow: { flexDirection: 'row', marginTop: 18, alignSelf: 'stretch' },
  stat: {
    flex: 1,
    alignItems: 'center',
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: C.line,
    borderRadius: 10,
    paddingVertical: 10,
    marginHorizontal: 4,
  },
  statValue: { fontSize: 20, fontWeight: 'bold', color: C.seaDark },
  statLabel: { fontSize: 10, color: C.muted, letterSpacing: 1, marginTop: 2 },

  // chi tiết
  detailImg: { width: '100%', height: 220, borderRadius: 6 },
  detailCard: {
    backgroundColor: C.paper,
    borderRadius: 6,
    padding: 18,
    marginTop: 16,
    borderWidth: 1,
    borderColor: C.edge,
  },
  detailName: { fontFamily: SERIF, fontSize: 28, fontWeight: 'bold', color: C.ink },
  detailRegion: { fontSize: 13, color: C.muted, marginTop: 2 },
  detailTagline: { fontFamily: SERIF, fontStyle: 'italic', fontSize: 16, color: C.seaDark, marginTop: 10 },
  infoRow: { flexDirection: 'row', gap: 10, marginTop: 14 },
  infoBox: {
    flex: 1,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: C.sea,
    borderRadius: 8,
    padding: 10,
  },
  infoLabel: { fontSize: 10, color: C.muted, letterSpacing: 1 },
  infoValue: { fontSize: 16, fontWeight: 'bold', color: C.seaDark, marginTop: 4 },
  desc: { fontSize: 15, color: C.ink, lineHeight: 22, marginTop: 14 },
  primaryBtn: {
    backgroundColor: C.coral,
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 20,
  },
  primaryText: { color: C.paper, fontWeight: 'bold', fontSize: 15, letterSpacing: 0.5 },

  // giới thiệu, cài đặt, liên hệ
  paperCard: {
    backgroundColor: C.paper,
    borderRadius: 14,
    padding: 20,
    marginTop: 20,
    borderWidth: 1,
    borderColor: C.edge,
  },
  bodyTitle: { fontFamily: SERIF, fontSize: 22, fontWeight: 'bold', color: C.ink, marginBottom: 6 },
  body: { fontSize: 15, color: C.ink, lineHeight: 23, marginTop: 8 },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: C.paper,
    borderRadius: 10,
    padding: 16,
    marginTop: 12,
    borderWidth: 1,
    borderColor: C.edge,
  },
  settingLabel: { flex: 1, fontSize: 15, color: C.ink, marginRight: 12 },
  contactRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: C.paper,
    borderRadius: 10,
    padding: 16,
    marginTop: 12,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: C.sea,
  },
  contactIcon: { fontSize: 22, marginRight: 12 },
  contactLabel: { fontSize: 12, color: C.muted },
  contactValue: { fontSize: 15, fontWeight: 'bold', color: C.ink, marginTop: 2 },
});