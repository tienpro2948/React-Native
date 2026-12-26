# SettingsApp - Bài thực hành 04 / Bt01

## 1. Link ứng dụng Expo

**Link:** https://snack.expo.dev/@tienprosieucap/settingsapp?platform=android

## 2. Mô tả ứng dụng

SettingsApp là màn hình cài đặt gồm:

- Thông tin cá nhân: họ tên, email (có kiểm tra định dạng).
- Tùy chọn: ngôn ngữ (Tiếng Việt / English), cỡ chữ (Nhỏ / Vừa / Lớn).
- Giao diện sáng/tối và bật/tắt thông báo bằng Switch.
- Toàn bộ cấu hình được lưu bằng AsyncStorage và tự khôi phục khi mở lại ứng dụng.
- Khôi phục cài đặt mặc định, có hộp thoại xác nhận trước khi đặt lại.

## 3. Yêu cầu đã thực hiện

- [x] Giao diện cài đặt thông tin cá nhân: họ tên, email, ngôn ngữ, cỡ chữ.
- [x] Chuyển đổi giao diện sáng/tối.
- [x] Bật/tắt thông báo bằng Switch.
- [x] Lưu toàn bộ cấu hình bằng AsyncStorage.
- [x] Tự động khôi phục cấu hình khi mở lại ứng dụng.
- [x] Khôi phục cài đặt mặc định.
- [x] Hộp thoại xác nhận trước khi đặt lại cấu hình.

## 4. Thư viện sử dụng

| Thư viện | Phiên bản | Vai trò |
| --- | --- | --- |
| expo | ~58.1.5 | Nền tảng phát triển và chạy ứng dụng |
| @react-native-async-storage/async-storage | 2.2.0 | Lưu và đọc cấu hình |
| react-native-safe-area-context | ~5.11.1 | Tránh bị che bởi thanh trạng thái |
| expo-status-bar | ~58.0.6 | Đổi màu thanh trạng thái theo chế độ sáng/tối |

## 5. Cấu trúc thư mục

```
Bt01/
├── App.js                          # Điểm vào: bọc Provider và màn hình
├── index.js                        # Đăng ký component gốc
├── images/                         # Ảnh chụp giao diện cho README
└── src/
    ├── constants/
    │   ├── defaults.js             # Cấu hình mặc định, khóa lưu trữ, tùy chọn
    │   └── translations.js         # Chữ Việt / Anh
    ├── theme/
    │   └── theme.js                # Bảng màu sáng và tối
    ├── storage/
    │   └── settingsStorage.js      # Đọc/ghi AsyncStorage
    ├── context/
    │   └── SettingsContext.js      # Quản lý cấu hình toàn ứng dụng
    ├── components/
    │   ├── SectionCard.js          # Khung nhóm mục cài đặt
    │   ├── ProfileForm.js          # Form họ tên và email
    │   ├── OptionSelector.js       # Nhóm nút chọn (ngôn ngữ, cỡ chữ)
    │   ├── SwitchRow.js            # Dòng nhãn + Switch
    │   └── ResetSettingsButton.js  # Nút khôi phục mặc định + hộp thoại xác nhận
    └── screens/
        └── SettingsScreen.js       # Màn hình ghép các component
```

## 6. Cách chạy

```bash
npm install
npx expo start
```

Quét mã QR bằng ứng dụng **Expo Go** trên điện thoại để xem ứng dụng.

## 7. Mã nguồn và giao diện của từng thành phần

> Ảnh chụp màn hình đặt trong thư mục `images/`, đúng tên file được tham chiếu bên dưới.

### 7.1 Điểm vào: App.js

`App.js`

```js
import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { SettingsProvider } from './src/context/SettingsContext';
import SettingsScreen from './src/screens/SettingsScreen';

export default function App() {
  return (
    <SafeAreaProvider>
      <SettingsProvider>
        <SettingsScreen />
      </SettingsProvider>
    </SafeAreaProvider>
  );
}
```

### 7.2 Cấu hình, hằng số và theme

Cấu hình mặc định và các tùy chọn:

`src/constants/defaults.js`

```js
// Khóa lưu trữ trong AsyncStorage
export const STORAGE_KEY = '@SettingsApp:settings';

// Cấu hình mặc định: dùng khi mở app lần đầu và khi khôi phục mặc định
export const DEFAULT_SETTINGS = {
  fullName: 'Nguyễn Văn A',
  email: 'nguyenvana@gmail.com',
  language: 'vi', // 'vi' | 'en'
  fontSize: 'medium', // 'small' | 'medium' | 'large'
  darkMode: false,
  notifications: true,
};

export const LANGUAGE_OPTIONS = [
  { value: 'vi', label: 'Tiếng Việt' },
  { value: 'en', label: 'English' },
];

// scale là hệ số nhân với cỡ chữ gốc của từng thành phần
export const FONT_SIZE_OPTIONS = [
  { value: 'small', scale: 0.85 },
  { value: 'medium', scale: 1 },
  { value: 'large', scale: 1.25 },
];
```

Bộ chữ Việt / Anh:

`src/constants/translations.js`

```js
// Bộ chữ hiển thị theo ngôn ngữ đã chọn
export const translations = {
  vi: {
    title: 'Cài đặt',
    loading: 'Đang tải cấu hình...',
    personalInfo: 'Thông tin cá nhân',
    fullName: 'Họ và tên',
    email: 'Email',
    save: 'Lưu thông tin',
    saved: 'Đã lưu thông tin cá nhân.',
    errEmptyName: 'Họ và tên không được để trống',
    errInvalidEmail: 'Email không hợp lệ',
    preferences: 'Tùy chọn',
    language: 'Ngôn ngữ',
    fontSize: 'Cỡ chữ',
    fontSizes: { small: 'Nhỏ', medium: 'Vừa', large: 'Lớn' },
    preview: 'Xem trước: Đây là đoạn chữ mẫu để kiểm tra cỡ chữ.',
    darkMode: 'Giao diện tối',
    notifications: 'Bật thông báo',
    resetButton: 'Khôi phục mặc định',
    resetTitle: 'Xác nhận đặt lại',
    resetMessage: 'Toàn bộ cấu hình sẽ được đưa về mặc định. Bạn có chắc chắn không?',
    cancel: 'Hủy',
    confirm: 'Đặt lại',
  },
  en: {
    title: 'Settings',
    loading: 'Loading settings...',
    personalInfo: 'Personal information',
    fullName: 'Full name',
    email: 'Email',
    save: 'Save information',
    saved: 'Personal information saved.',
    errEmptyName: 'Full name cannot be empty',
    errInvalidEmail: 'Invalid email address',
    preferences: 'Preferences',
    language: 'Language',
    fontSize: 'Font size',
    fontSizes: { small: 'Small', medium: 'Medium', large: 'Large' },
    preview: 'Preview: This is a sample text to check the font size.',
    darkMode: 'Dark mode',
    notifications: 'Enable notifications',
    resetButton: 'Reset to defaults',
    resetTitle: 'Confirm reset',
    resetMessage: 'All settings will be restored to their defaults. Are you sure?',
    cancel: 'Cancel',
    confirm: 'Reset',
  },
};
```

Bảng màu sáng và tối:

`src/theme/theme.js`

```js
// Bảng màu chế độ sáng
export const lightTheme = {
  background: '#F2F4F7',
  card: '#FFFFFF',
  text: '#101828',
  subText: '#667085',
  primary: '#2563EB',
  onPrimary: '#FFFFFF',
  border: '#D0D5DD',
  inputBackground: '#FFFFFF',
  chipBackground: '#EAECF0',
  chipText: '#344054',
  danger: '#D92D20',
};

// Bảng màu chế độ tối
export const darkTheme = {
  background: '#0B1220',
  card: '#1D2939',
  text: '#F2F4F7',
  subText: '#98A2B3',
  primary: '#60A5FA',
  onPrimary: '#0B1220',
  border: '#475467',
  inputBackground: '#101828',
  chipBackground: '#344054',
  chipText: '#EAECF0',
  danger: '#F97066',
};
```

### 7.3 Lưu trữ AsyncStorage

`src/storage/settingsStorage.js`

```js
import AsyncStorage from '@react-native-async-storage/async-storage';
import { DEFAULT_SETTINGS, STORAGE_KEY } from '../constants/defaults';

// Đọc cấu hình đã lưu. Chưa có thì trả về cấu hình mặc định
export async function loadSettings() {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (raw === null) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch (error) {
    console.warn('Không đọc được cấu hình:', error);
    return DEFAULT_SETTINGS;
  }
}

// Lưu toàn bộ cấu hình dưới dạng chuỗi JSON
export async function saveSettings(settings) {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch (error) {
    console.warn('Không lưu được cấu hình:', error);
  }
}
```

### 7.4 Context quản lý cấu hình

Context đọc cấu hình khi mở app, tự lưu lại mỗi khi có thay đổi, và cung cấp theme, bộ chữ, hệ số cỡ chữ cho toàn bộ component.

`src/context/SettingsContext.js`

```js
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { DEFAULT_SETTINGS, FONT_SIZE_OPTIONS } from '../constants/defaults';
import { translations } from '../constants/translations';
import { darkTheme, lightTheme } from '../theme/theme';
import { loadSettings, saveSettings } from '../storage/settingsStorage';

const SettingsContext = createContext(null);

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [isLoaded, setIsLoaded] = useState(false);
  // Tăng giá trị này mỗi lần khôi phục mặc định để form nhập liệu được tạo lại
  const [resetCount, setResetCount] = useState(0);

  // 1. Khi mở ứng dụng: khôi phục cấu hình đã lưu
  useEffect(() => {
    let active = true;
    loadSettings().then((saved) => {
      if (!active) return;
      setSettings(saved);
      setIsLoaded(true);
    });
    return () => {
      active = false;
    };
  }, []);

  // 2. Mỗi khi cấu hình thay đổi (sau khi đã tải xong): lưu toàn bộ vào AsyncStorage
  useEffect(() => {
    if (isLoaded) saveSettings(settings);
  }, [settings, isLoaded]);

  // Cập nhật một phần cấu hình, ví dụ: updateSettings({ darkMode: true })
  const updateSettings = useCallback((patch) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  // Đưa toàn bộ cấu hình về mặc định. Effect ở trên sẽ lưu lại
  const resetSettings = useCallback(() => {
    setSettings(DEFAULT_SETTINGS);
    setResetCount((count) => count + 1);
  }, []);

  const value = useMemo(() => {
    const fontScale = FONT_SIZE_OPTIONS.find((o) => o.value === settings.fontSize)?.scale ?? 1;
    return {
      settings,
      isLoaded,
      resetCount,
      updateSettings,
      resetSettings,
      theme: settings.darkMode ? darkTheme : lightTheme,
      t: translations[settings.language] ?? translations.vi,
      fontScale,
    };
  }, [settings, isLoaded, resetCount, updateSettings, resetSettings]);

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings() {
  const context = useContext(SettingsContext);
  if (!context) {
    throw new Error('useSettings phải được dùng bên trong SettingsProvider');
  }
  return context;
}
```

### 7.5 Các component giao diện

#### SectionCard

Khung có tiêu đề, dùng để nhóm các mục cài đặt. Đổi màu nền và viền theo chế độ sáng/tối.

`src/components/SectionCard.js`

```js
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useSettings } from '../context/SettingsContext';

// Khung có tiêu đề dùng để nhóm các mục cài đặt
export default function SectionCard({ title, children }) {
  const { theme, fontScale } = useSettings();

  return (
    <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
      <Text style={[styles.title, { color: theme.text, fontSize: 18 * fontScale }]}>{title}</Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  title: {
    fontWeight: '700',
    marginBottom: 12,
  },
});
```

Giao diện:

![SectionCard](images/section-card.png)

#### ProfileForm

Form họ tên và email. Giá trị chỉ được lưu khi bấm **Lưu thông tin**. Nếu dữ liệu sai thì hiện thông báo lỗi màu đỏ ngay dưới ô nhập.

`src/components/ProfileForm.js`

```js
import React, { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSettings } from '../context/SettingsContext';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Form nhập họ tên và email. Dữ liệu chỉ được lưu khi bấm nút "Lưu"
export default function ProfileForm() {
  const { settings, updateSettings, theme, fontScale, t } = useSettings();

  // Giá trị đang nhập (chưa lưu), khởi tạo từ cấu hình đã lưu
  const [fullName, setFullName] = useState(settings.fullName);
  const [email, setEmail] = useState(settings.email);
  const [errors, setErrors] = useState({});

  const handleSave = () => {
    const newErrors = {};
    if (!fullName.trim()) newErrors.fullName = t.errEmptyName;
    if (!EMAIL_PATTERN.test(email.trim())) newErrors.email = t.errInvalidEmail;
    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) return;

    updateSettings({ fullName: fullName.trim(), email: email.trim() });
    Alert.alert(t.saved);
  };

  return (
    <View>
      <Field
        label={t.fullName}
        value={fullName}
        onChangeText={setFullName}
        error={errors.fullName}
        autoCapitalize="words"
      />
      <Field
        label={t.email}
        value={email}
        onChangeText={setEmail}
        error={errors.email}
        keyboardType="email-address"
        autoCapitalize="none"
      />

      <Pressable
        onPress={handleSave}
        style={({ pressed }) => [
          styles.button,
          { backgroundColor: theme.primary, opacity: pressed ? 0.8 : 1 },
        ]}
      >
        <Text style={[styles.buttonText, { color: theme.onPrimary, fontSize: 16 * fontScale }]}>
          {t.save}
        </Text>
      </Pressable>
    </View>
  );
}

// Ô nhập có nhãn và dòng báo lỗi bên dưới
function Field({ label, error, ...inputProps }) {
  const { theme, fontScale } = useSettings();

  return (
    <View style={styles.field}>
      <Text style={[styles.label, { color: theme.text, fontSize: 14 * fontScale }]}>{label}</Text>
      <TextInput
        {...inputProps}
        placeholderTextColor={theme.subText}
        style={[
          styles.input,
          {
            color: theme.text,
            backgroundColor: theme.inputBackground,
            borderColor: error ? theme.danger : theme.border,
            fontSize: 16 * fontScale,
          },
        ]}
      />
      {error ? (
        <Text style={[styles.error, { color: theme.danger, fontSize: 13 * fontScale }]}>{error}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    marginBottom: 12,
  },
  label: {
    fontWeight: '600',
    marginBottom: 6,
  },
  input: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  error: {
    marginTop: 4,
  },
  button: {
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 4,
  },
  buttonText: {
    fontWeight: '700',
  },
});
```

Giao diện bình thường và khi nhập sai email:

![ProfileForm](images/profile-form.png)
![ProfileForm lỗi](images/profile-form-error.png)

#### OptionSelector

Nhóm nút chọn một trong nhiều lựa chọn. Dùng cho ngôn ngữ và cỡ chữ. Nút đang chọn có màu nền nổi bật.

`src/components/OptionSelector.js`

```js
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSettings } from '../context/SettingsContext';

// Nhóm nút chọn một trong nhiều lựa chọn (dùng cho ngôn ngữ và cỡ chữ)
export default function OptionSelector({ options, value, onChange }) {
  const { theme, fontScale } = useSettings();

  return (
    <View style={styles.wrap}>
      {options.map((option) => {
        const selected = option.value === value;

        return (
          <Pressable
            key={option.value}
            onPress={() => onChange(option.value)}
            style={[
              styles.chip,
              {
                backgroundColor: selected ? theme.primary : theme.chipBackground,
                borderColor: selected ? theme.primary : theme.border,
              },
            ]}
          >
            <Text
              style={{
                color: selected ? theme.onPrimary : theme.chipText,
                fontSize: 14 * fontScale,
                fontWeight: '600',
              }}
            >
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
});
```

Giao diện:

![OptionSelector](images/option-selector.png)

#### SwitchRow

Một dòng gồm nhãn và Switch bật/tắt. Dùng cho giao diện tối và thông báo.

`src/components/SwitchRow.js`

```js
import React from 'react';
import { StyleSheet, Switch, Text, View } from 'react-native';
import { useSettings } from '../context/SettingsContext';

// Một dòng gồm nhãn và công tắc bật/tắt
export default function SwitchRow({ label, value, onValueChange }) {
  const { theme, fontScale } = useSettings();

  return (
    <View style={styles.row}>
      <Text style={[styles.label, { color: theme.text, fontSize: 16 * fontScale }]}>{label}</Text>
      <Switch
        value={value}
        onValueChange={onValueChange}
        trackColor={{ false: theme.border, true: theme.primary }}
        thumbColor="#FFFFFF"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
  },
  label: {
    flex: 1,
    marginRight: 12,
  },
});
```

Giao diện:

![SwitchRow](images/switch-row.png)

#### ResetSettingsButton

Nút khôi phục mặc định. Bấm nút sẽ mở hộp thoại xác nhận với hai lựa chọn Hủy và Đặt lại. Chỉ khi chọn Đặt lại thì cấu hình mới được đưa về mặc định.

`src/components/ResetSettingsButton.js`

```js
import React from 'react';
import { Alert, Pressable, StyleSheet, Text } from 'react-native';
import { useSettings } from '../context/SettingsContext';

// Nút khôi phục mặc định. Luôn hiện hộp thoại xác nhận trước khi thực hiện
export default function ResetSettingsButton() {
  const { resetSettings, theme, fontScale, t } = useSettings();

  const handlePress = () => {
    Alert.alert(t.resetTitle, t.resetMessage, [
      { text: t.cancel, style: 'cancel' },
      { text: t.confirm, style: 'destructive', onPress: () => resetSettings() },
    ]);
  };

  return (
    <Pressable
      onPress={handlePress}
      style={({ pressed }) => [
        styles.button,
        { borderColor: theme.danger, opacity: pressed ? 0.7 : 1 },
      ]}
    >
      <Text style={[styles.text, { color: theme.danger, fontSize: 16 * fontScale }]}>
        {t.resetButton}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    borderWidth: 1,
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
    marginBottom: 24,
  },
  text: {
    fontWeight: '700',
  },
});
```

Giao diện:

![ResetSettingsButton](images/reset-button.png)
![Hộp thoại xác nhận](images/reset-dialog.png)

#### SettingsScreen

Màn hình ghép các component trên. Khi đang đọc AsyncStorage thì hiển thị vòng quay tải.

`src/screens/SettingsScreen.js`

```js
import React from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import OptionSelector from '../components/OptionSelector';
import ProfileForm from '../components/ProfileForm';
import ResetSettingsButton from '../components/ResetSettingsButton';
import SectionCard from '../components/SectionCard';
import SwitchRow from '../components/SwitchRow';
import { FONT_SIZE_OPTIONS, LANGUAGE_OPTIONS } from '../constants/defaults';
import { useSettings } from '../context/SettingsContext';

export default function SettingsScreen() {
  const { settings, isLoaded, resetCount, updateSettings, theme, fontScale, t } = useSettings();

  // Trong lúc đọc AsyncStorage thì hiển thị vòng quay
  if (!isLoaded) {
    return (
      <View style={[styles.center, { backgroundColor: theme.background }]}>
        <ActivityIndicator size="large" color={theme.primary} />
        <Text style={[styles.loadingText, { color: theme.subText }]}>{t.loading}</Text>
      </View>
    );
  }

  const fontSizeOptions = FONT_SIZE_OPTIONS.map((option) => ({
    value: option.value,
    label: t.fontSizes[option.value],
  }));

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.background }]}>
      <StatusBar style={settings.darkMode ? 'light' : 'dark'} />

      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text style={[styles.title, { color: theme.text, fontSize: 28 * fontScale }]}>{t.title}</Text>

        <SectionCard title={t.personalInfo}>
          {/* key đổi khi khôi phục mặc định để form hiển thị lại dữ liệu mặc định */}
          <ProfileForm key={resetCount} />
        </SectionCard>

        <SectionCard title={t.preferences}>
          <Text style={[styles.label, { color: theme.text, fontSize: 14 * fontScale }]}>{t.language}</Text>
          <OptionSelector
            options={LANGUAGE_OPTIONS}
            value={settings.language}
            onChange={(language) => updateSettings({ language })}
          />

          <Text style={[styles.label, styles.labelSpaced, { color: theme.text, fontSize: 14 * fontScale }]}>
            {t.fontSize}
          </Text>
          <OptionSelector
            options={fontSizeOptions}
            value={settings.fontSize}
            onChange={(fontSize) => updateSettings({ fontSize })}
          />
          <Text style={[styles.preview, { color: theme.subText, fontSize: 14 * fontScale }]}>
            {t.preview}
          </Text>

          <View style={[styles.divider, { backgroundColor: theme.border }]} />

          <SwitchRow
            label={t.darkMode}
            value={settings.darkMode}
            onValueChange={(darkMode) => updateSettings({ darkMode })}
          />
          <SwitchRow
            label={t.notifications}
            value={settings.notifications}
            onValueChange={(notifications) => updateSettings({ notifications })}
          />
        </SectionCard>

        <ResetSettingsButton />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  content: {
    padding: 16,
    paddingBottom: 32,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    marginTop: 12,
  },
  title: {
    fontWeight: '800',
    marginBottom: 16,
  },
  label: {
    fontWeight: '600',
    marginBottom: 8,
  },
  labelSpaced: {
    marginTop: 16,
  },
  preview: {
    marginTop: 8,
    fontStyle: 'italic',
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    marginVertical: 12,
  },
});
```

### 7.6 Ảnh giao diện toàn màn hình

| Chế độ sáng | Chế độ tối |
| --- | --- |
| ![Sáng](images/screen-light.png) | ![Tối](images/screen-dark.png) |

| Cỡ chữ lớn, ngôn ngữ English | Hộp thoại xác nhận khôi phục |
| --- | --- |
| ![Chữ lớn](images/screen-font-large.png) | ![Xác nhận](images/reset-dialog.png) |

## 8. Kiểm thử

| # | Thao tác | Kết quả mong đợi |
| --- | --- | --- |
| 1 | Nhập họ tên, email mới, chọn English, cỡ chữ Lớn, bật giao diện tối, tắt thông báo. Bấm **Lưu thông tin**. | Giao diện đổi ngay theo từng lựa chọn. |
| 2 | Đóng hẳn ứng dụng (vuốt khỏi danh sách ứng dụng đang chạy), rồi mở lại. | Toàn bộ thông tin và tùy chọn vẫn giữ nguyên. |
| 3 | Nhập email sai (ví dụ `abc@`), bấm **Lưu thông tin**. | Hiện dòng báo lỗi, dữ liệu không được lưu. |
| 4 | Bấm **Khôi phục mặc định**, chọn **Hủy**. | Cấu hình không thay đổi. |
| 5 | Bấm **Khôi phục mặc định**, chọn **Đặt lại**. | Tất cả trở về mặc định, form hiển thị lại dữ liệu mặc định. |

**Lưu ý:** Họ tên và email cần bấm **Lưu thông tin** mới được lưu. Ngôn ngữ, cỡ chữ, giao diện tối và thông báo được lưu ngay khi thay đổi.

**Ghi chú:** Switch thông báo hiện chỉ lưu trạng thái bật/tắt. Ứng dụng chưa gửi thông báo thật. Có thể mở rộng bằng `expo-notifications` nếu cần.
