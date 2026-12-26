# NotebookApp - Bài thực hành 04 / Bt02

## 1. Link ứng dụng Expo

https://snack.expo.dev/@tienprosieucap/notebookapp?platform=web

## 2. Mô tả ứng dụng

NotebookApp là sổ ghi chú cho phép thêm, sửa, xóa và tìm kiếm ghi chú. Mỗi ghi chú có mã, tiêu đề, nội dung, danh mục và ngày cập nhật.

- Danh sách ghi chú được lưu vào tệp `notes.json` bằng `expo-file-system` và đọc lại khi mở app.
- Nếu môi trường không dùng được `expo-file-system` (ví dụ khung Snack), app tự chuyển sang `AsyncStorage`. Dòng dưới tiêu đề màn hình luôn cho biết đang lưu ở đâu.
- Bản sao lưu nằm trong thư mục `backups/`. Khôi phục bằng cách chọn một bản sao lưu.
- Màn hình hiển thị số lượng ghi chú theo từng danh mục. Bấm vào danh mục để lọc.
- Khi tệp không tồn tại hoặc dữ liệu sai định dạng, app không làm mất dữ liệu gốc. Tệp lỗi được chuyển vào thư mục `backups/` và app tiếp tục chạy.

## 3. Yêu cầu đã thực hiện

- [x] Thêm, sửa, xóa và tìm kiếm ghi chú.
- [x] Mỗi ghi chú gồm mã, tiêu đề, nội dung, danh mục và ngày cập nhật.
- [x] Dùng `FlatList` để hiển thị danh sách ghi chú.
- [x] Lưu danh sách ghi chú vào tệp `notes.json`.
- [x] Đọc dữ liệu từ tệp khi khởi động ứng dụng.
- [x] Sao lưu và khôi phục dữ liệu.
- [x] Hiển thị số lượng ghi chú theo từng danh mục.
- [x] Xử lý trường hợp tệp không tồn tại hoặc dữ liệu không hợp lệ.
- [x] Thư viện `expo-file-system` (có dự phòng bằng AsyncStorage).
- [x] Kiểm thử tự động (20 test) và kiểm thử trên điện thoại (mục 8).

## 4. Thư viện sử dụng

| Thư viện | Phiên bản | Vai trò |
| --- | --- | --- |
| expo | ~58.1.5 | Nền tảng phát triển và chạy ứng dụng |
| expo-file-system | ~58.0.18 | Đọc, ghi `notes.json` và các tệp sao lưu |
| @react-native-async-storage/async-storage | 2.2.0 | Nơi lưu dự phòng khi không dùng được expo-file-system |

## 5. Cấu trúc thư mục

```
Bt02/
├── App.js              # Toàn bộ ứng dụng, chia theo từng component
├── index.js            # Đăng ký component gốc
├── package.json
├── tests/
│   └── run-tests.mjs   # Kiểm thử tự động, chạy với 3 cách lưu
└── images/             # Ảnh chụp giao diện cho README
```

Toàn bộ code nằm trong `App.js` để có thể dán nguyên file vào Expo Snack. Mỗi component có phần code riêng trong mục 7.

## 6. Cách chạy

```bash
npm install
npx expo start      # quét mã QR bằng ứng dụng Expo Go
npm test            # chạy kiểm thử tự động
```

## 7. Mã nguồn và giao diện của từng thành phần

> Ảnh chụp màn hình đặt trong thư mục `images/`, đúng tên file được tham chiếu bên dưới.

### 7.1 Import

```js
import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
```

### 7.2 Hằng số và danh mục

```js
const NOTES_KEY = 'notes.json';
const BACKUP_FOLDER = 'backups';
const CATEGORIES = ['Công việc', 'Cá nhân', 'Học tập', 'Ý tưởng', 'Khác'];
const DEFAULT_CATEGORY = 'Khác';
```

### 7.3 Xử lý dữ liệu

Các hàm thuần này không phụ thuộc giao diện nên có thể kiểm thử độc lập. Gồm tạo mã ghi chú, thêm và sửa, kiểm tra dữ liệu đọc từ file, tìm kiếm không phân biệt dấu, đếm theo danh mục và định dạng ngày giờ.

```js
// Chuẩn hóa chuỗi để tìm kiếm: chữ thường, bỏ dấu tiếng Việt
function normalizeText(text) {
  const lower = text.toLowerCase();
  const plain = typeof lower.normalize === 'function' ? lower.normalize('NFD') : lower;
  return plain.replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
}

// Mã ghi chú tăng dần: N001, N002, ...
function makeNoteId(notes) {
  const maxNumber = notes.reduce((max, note) => {
    const match = /^N(\d+)$/.exec(note.id);
    return match ? Math.max(max, Number(match[1])) : max;
  }, 0);
  return `N${String(maxNumber + 1).padStart(3, '0')}`;
}

function pickFields(data) {
  return { title: data.title, content: data.content, category: data.category };
}

// Thêm ghi chú mới lên đầu danh sách
function addNote(notes, data, now) {
  return [{ id: makeNoteId(notes), ...pickFields(data), updatedAt: now }, ...notes];
}

// Sửa ghi chú có mã id, cập nhật ngày giờ, giữ nguyên mã
function editNote(notes, id, data, now) {
  return notes.map((note) =>
    note.id === id ? { ...note, ...pickFields(data), updatedAt: now } : note,
  );
}

// Kiểm tra và chuẩn hóa dữ liệu đọc từ bộ nhớ. Mục sai sẽ bị bỏ qua và được đếm
function normalizeNotes(data, now) {
  if (!Array.isArray(data)) {
    throw new Error('dữ liệu phải là một danh sách ghi chú');
  }

  const seenIds = new Set();
  const notes = [];
  let skipped = 0;

  data.forEach((item) => {
    const valid =
      item !== null &&
      typeof item === 'object' &&
      typeof item.id === 'string' &&
      item.id.trim() !== '' &&
      typeof item.title === 'string' &&
      !seenIds.has(item.id);

    if (!valid) {
      skipped += 1;
      return;
    }

    seenIds.add(item.id);
    const time = typeof item.updatedAt === 'string' ? Date.parse(item.updatedAt) : NaN;
    notes.push({
      id: item.id.trim(),
      title: item.title,
      content: typeof item.content === 'string' ? item.content : '',
      category: CATEGORIES.includes(item.category) ? item.category : DEFAULT_CATEGORY,
      updatedAt: Number.isNaN(time) ? now : new Date(time).toISOString(),
    });
  });

  return { notes, skipped };
}

// Đọc chuỗi JSON rồi chuẩn hóa. Ném lỗi nếu chuỗi không hợp lệ
function parseNotesText(text, now) {
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error('tệp không phải JSON hợp lệ');
  }
  return normalizeNotes(data, now);
}

function serializeNotes(notes) {
  return JSON.stringify(notes, null, 2);
}

// Tên bản sao lưu theo ngày giờ, ví dụ notes-backup-20261226-140509.json
function backupFileName(date) {
  const pad = (n) => String(n).padStart(2, '0');
  const stamp =
    `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}` +
    `-${pad(date.getHours())}${pad(date.getMinutes())}${pad(date.getSeconds())}`;
  return `notes-backup-${stamp}.json`;
}

// Lọc theo danh mục (all = tất cả) và theo từ khóa tìm kiếm
function filterNotes(notes, query, category) {
  const q = normalizeText(query.trim());
  return notes.filter((note) => {
    if (category !== 'all' && note.category !== category) return false;
    if (!q) return true;
    return normalizeText(`${note.id} ${note.title} ${note.content} ${note.category}`).includes(q);
  });
}

// Mới cập nhật lên đầu
function sortByUpdated(notes) {
  return [...notes].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

// Đếm số ghi chú theo từng danh mục, kể cả danh mục có 0 ghi chú
function countByCategory(notes) {
  const counts = {};
  CATEGORIES.forEach((category) => {
    counts[category] = 0;
  });
  notes.forEach((note) => {
    counts[note.category] = (counts[note.category] ?? 0) + 1;
  });
  return counts;
}

// Định dạng ngày giờ: 26/12/2026 14:05
function formatDateTime(iso) {
  const d = new Date(iso);
  const pad = (n) => String(n).padStart(2, '0');
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
```

### 7.4 Lưu trữ bằng expo-file-system

Đây là phần làm việc với bộ nhớ. Khi mở app, `initStorage` thử lần lượt `expo-file-system`, `AsyncStorage`, rồi bộ nhớ tạm, và chọn nơi đầu tiên đọc được. Ba nơi này dùng chung một giao diện `read`, `write`, `remove`, `list`. `loadNotes` không bao giờ ném lỗi ra ngoài: nếu chưa có dữ liệu thì trả về danh sách trống, nếu dữ liệu lỗi thì giữ bản gốc trong `backups/` rồi tiếp tục chạy.

```js
// Các nơi lưu có chung một giao diện: read, write, remove, list theo đường dẫn tương đối.
// read trả về null nếu chưa có dữ liệu.

// Backend 1: expo-file-system (đúng yêu cầu của đề bài)
function createFileBackend(FileSystem) {
  const { File, Directory, Paths } = FileSystem;

  const splitPath = (path) => {
    const parts = path.split('/');
    const name = parts.pop();
    return { name, folders: parts };
  };

  const folderAt = (folders) =>
    folders.length > 0 ? new Directory(Paths.document, ...folders) : Paths.document;

  return {
    name: 'expo-file-system',
    async read(path) {
      const { name, folders } = splitPath(path);
      const file = new File(folderAt(folders), name);
      return file.exists ? file.text() : null;
    },
    async write(path, text) {
      const { name, folders } = splitPath(path);
      const folder = folderAt(folders);
      if (!folder.exists) folder.create({ intermediates: true });
      const file = new File(folder, name);
      file.create({ overwrite: true });
      await file.write(text);
    },
    async remove(path) {
      const { name, folders } = splitPath(path);
      const file = new File(folderAt(folders), name);
      if (file.exists) file.delete();
    },
    async list(folder) {
      const dir = new Directory(Paths.document, folder);
      if (!dir.exists) return [];
      return dir
        .list()
        .filter((item) => item instanceof File)
        .map((item) => item.name);
    },
  };
}

// Backend 2: AsyncStorage (dùng khi không tải được expo-file-system, ví dụ trên Snack)
function createAsyncBackend(AsyncStorage) {
  const keyOf = (path) => `notebook:${path}`;

  return {
    name: 'AsyncStorage',
    async read(path) {
      return AsyncStorage.getItem(keyOf(path));
    },
    async write(path, text) {
      await AsyncStorage.setItem(keyOf(path), text);
    },
    async remove(path) {
      await AsyncStorage.removeItem(keyOf(path));
    },
    async list(folder) {
      const prefix = keyOf(`${folder}/`);
      const keys = await AsyncStorage.getAllKeys();
      return keys.filter((key) => key.startsWith(prefix)).map((key) => key.slice(prefix.length));
    },
  };
}

// Backend 3: bộ nhớ tạm, chỉ dùng khi cả hai nơi trên đều không có
function createMemoryBackend() {
  const data = new Map();
  return {
    name: 'bộ nhớ tạm (mất khi tắt app)',
    async read(path) {
      return data.has(path) ? data.get(path) : null;
    },
    async write(path, text) {
      data.set(path, text);
    },
    async remove(path) {
      data.delete(path);
    },
    async list(folder) {
      const prefix = `${folder}/`;
      return [...data.keys()]
        .filter((key) => key.startsWith(prefix))
        .map((key) => key.slice(prefix.length));
    },
  };
}

// Nơi lưu đang dùng. Được chọn một lần khi mở app
let storage = null;

// Thử lần lượt expo-file-system, AsyncStorage. Lựa chọn nào đọc được thì dùng
async function initStorage() {
  const candidates = [
    () => createFileBackend(require('expo-file-system')),
    () => createAsyncBackend(require('@react-native-async-storage/async-storage').default),
  ];

  for (const make of candidates) {
    try {
      const backend = make();
      await backend.read(NOTES_KEY);
      storage = backend;
      return storage;
    } catch {
      // Không dùng được, thử lựa chọn tiếp theo
    }
  }

  storage = createMemoryBackend();
  return storage;
}

// Đọc dữ liệu khi mở app. Hàm này không ném lỗi ra ngoài
async function loadNotes(now = new Date().toISOString()) {
  let text;
  try {
    text = await storage.read(NOTES_KEY);
  } catch (error) {
    return {
      notes: [],
      status: 'error',
      canSave: false,
      message: `Không đọc được ${NOTES_KEY} (${error.message}).`,
    };
  }

  if (text === null) {
    return {
      notes: [],
      status: 'missing',
      canSave: true,
      message: `Chưa có ${NOTES_KEY}, bắt đầu với danh sách trống.`,
    };
  }

  let parsed;
  try {
    parsed = parseNotesText(text, now);
  } catch (error) {
    return moveBrokenData(text, [], `Dữ liệu không hợp lệ (${error.message})`);
  }

  if (parsed.skipped === 0) {
    return {
      notes: parsed.notes,
      status: 'loaded',
      canSave: true,
      message: `Đã tải ${parsed.notes.length} ghi chú.`,
    };
  }

  return moveBrokenData(text, parsed.notes, `Bỏ qua ${parsed.skipped} mục lỗi`);
}

// Giữ bản gốc của dữ liệu lỗi trong thư mục sao lưu, rồi xóa dữ liệu lỗi khỏi NOTES_KEY
async function moveBrokenData(text, notes, reason) {
  const name = `notes-invalid-${Date.now()}.json`;
  try {
    await storage.write(`${BACKUP_FOLDER}/${name}`, text);
    await storage.remove(NOTES_KEY);
    return {
      notes,
      status: 'invalid',
      canSave: true,
      message: `${reason}. Bản gốc đã lưu vào sao lưu với tên ${name}.`,
    };
  } catch (error) {
    // Không giữ được bản gốc: không cho ghi đè để tránh mất dữ liệu
    return {
      notes,
      status: 'error',
      canSave: false,
      message: `${reason}, nhưng không lưu được bản gốc (${error.message}).`,
    };
  }
}

// Ghi toàn bộ danh sách
async function saveNotes(notes) {
  await storage.write(NOTES_KEY, serializeNotes(notes));
}

// Tạo bản sao lưu từ danh sách hiện tại, trả về tên bản sao lưu
async function createBackup(notes) {
  const name = backupFileName(new Date());
  await storage.write(`${BACKUP_FOLDER}/${name}`, serializeNotes(notes));
  return name;
}

// Liệt kê các bản sao lưu, mới nhất lên đầu
async function listBackups() {
  const names = await storage.list(BACKUP_FOLDER);
  return names.filter((name) => name.endsWith('.json')).sort().reverse();
}

// Đọc một bản sao lưu. Nếu lỗi thì ném lỗi, dữ liệu hiện tại không bị thay đổi
async function restoreBackup(name, now = new Date().toISOString()) {
  const text = await storage.read(`${BACKUP_FOLDER}/${name}`);
  if (text === null) throw new Error('không tìm thấy bản sao lưu này');
  return parseNotesText(text, now);
}
```

### 7.5 Màu sắc và style chung

```js
// Khoảng cách phía trên để không bị thanh trạng thái che
const TOP_PADDING = Platform.OS === 'android' ? (StatusBar.currentHeight ?? 24) + 8 : 60;

const COLORS = {
  background: '#F2F4F7',
  card: '#FFFFFF',
  text: '#101828',
  subText: '#667085',
  primary: '#2563EB',
  border: '#D0D5DD',
  chip: '#EAECF0',
  chipText: '#344054',
  danger: '#D92D20',
};

const common = StyleSheet.create({
  button: {
    borderWidth: 1,
    borderRadius: 10,
    paddingVertical: 12,
    paddingHorizontal: 12,
    alignItems: 'center',
    marginTop: 8,
  },
  buttonText: {
    fontWeight: '700',
    fontSize: 15,
  },
  input: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    backgroundColor: COLORS.card,
    color: COLORS.text,
  },
  label: {
    fontWeight: '600',
    color: COLORS.text,
    marginTop: 12,
    marginBottom: 6,
  },
  error: {
    color: COLORS.danger,
    marginTop: 4,
  },
  empty: {
    textAlign: 'center',
    color: COLORS.subText,
    marginTop: 32,
  },
});
```

### 7.6 ActionButton

Nút dùng chung cho toàn app, có 3 kiểu: chính (`primary`), phụ (`secondary`) và nguy hiểm (`danger`).

```js
const BUTTON_VARIANTS = {
  primary: { background: COLORS.primary, border: COLORS.primary, text: '#FFFFFF' },
  secondary: { background: COLORS.card, border: COLORS.border, text: COLORS.text },
  danger: { background: COLORS.card, border: COLORS.danger, text: COLORS.danger },
};

function ActionButton({ title, onPress, variant = 'primary', style, disabled = false }) {
  const palette = BUTTON_VARIANTS[variant];

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        common.button,
        {
          backgroundColor: palette.background,
          borderColor: palette.border,
          opacity: disabled ? 0.5 : pressed ? 0.8 : 1,
        },
        style,
      ]}
    >
      <Text style={[common.buttonText, { color: palette.text }]}>{title}</Text>
    </Pressable>
  );
}
```

### 7.7 SearchBar

Ô tìm kiếm. Kết quả lọc cập nhật ngay khi gõ.

```js
function SearchBar({ value, onChangeText }) {
  return (
    <TextInput
      value={value}
      onChangeText={onChangeText}
      placeholder="Tìm theo mã, tiêu đề, nội dung hoặc danh mục"
      placeholderTextColor={COLORS.subText}
      clearButtonMode="while-editing"
      style={[common.input, searchStyles.input]}
    />
  );
}

const searchStyles = StyleSheet.create({
  input: {
    marginBottom: 12,
  },
});
```

Giao diện:

![SearchBar trên màn hình chính](images/screen-main.png)

### 7.8 CategoryStats

Hiển thị số lượng ghi chú theo từng danh mục. Nút đang chọn có màu nổi bật.

```js
function CategoryStats({ counts, total, selected, onSelect }) {
  const items = [
    { key: 'all', label: 'Tất cả', count: total },
    ...CATEGORIES.map((category) => ({
      key: category,
      label: category,
      count: counts[category] ?? 0,
    })),
  ];

  return (
    <View style={statsStyles.wrap}>
      {items.map((item) => {
        const active = selected === item.key;
        return (
          <Pressable
            key={item.key}
            onPress={() => onSelect(item.key)}
            style={[statsStyles.chip, active && statsStyles.chipActive]}
          >
            <Text style={[statsStyles.text, active && statsStyles.textActive]}>
              {item.label} ({item.count})
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const statsStyles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 12,
  },
  chip: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: COLORS.chip,
  },
  chipActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  text: {
    color: COLORS.chipText,
    fontWeight: '600',
    fontSize: 13,
  },
  textActive: {
    color: '#FFFFFF',
  },
});
```

Giao diện:

![CategoryStats trên màn hình chính](images/screen-main.png)

### 7.9 NoteItem

Một thẻ ghi chú: mã, danh mục, tiêu đề, nội dung rút gọn, ngày cập nhật và hai nút Sửa, Xóa. Xóa luôn hỏi xác nhận.

```js
function NoteItem({ note, onEdit, onDelete }) {
  return (
    <View style={itemStyles.card}>
      <View style={itemStyles.header}>
        <Text style={itemStyles.code}>{note.id}</Text>
        <View style={itemStyles.badge}>
          <Text style={itemStyles.badgeText}>{note.category}</Text>
        </View>
      </View>
      <Text style={itemStyles.title} numberOfLines={1}>
        {note.title}
      </Text>
      <Text style={itemStyles.content} numberOfLines={2}>
        {note.content || '(Không có nội dung)'}
      </Text>
      <Text style={itemStyles.date}>Cập nhật: {formatDateTime(note.updatedAt)}</Text>
      <View style={itemStyles.actions}>
        <ActionButton
          title="Sửa"
          variant="secondary"
          style={itemStyles.actionButton}
          onPress={() => onEdit(note)}
        />
        <ActionButton
          title="Xóa"
          variant="danger"
          style={itemStyles.actionButton}
          onPress={() => onDelete(note)}
        />
      </View>
    </View>
  );
}

const itemStyles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  code: {
    color: COLORS.subText,
    fontWeight: '700',
    fontSize: 13,
  },
  badge: {
    backgroundColor: COLORS.chip,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  badgeText: {
    color: COLORS.chipText,
    fontSize: 12,
    fontWeight: '600',
  },
  title: {
    color: COLORS.text,
    fontSize: 17,
    fontWeight: '700',
    marginTop: 8,
  },
  content: {
    color: COLORS.chipText,
    fontSize: 14,
    marginTop: 4,
  },
  date: {
    color: COLORS.subText,
    fontSize: 12,
    marginTop: 8,
  },
  actions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    flex: 1,
    marginTop: 10,
  },
});
```

Giao diện:

![NoteItem trên màn hình chính](images/screen-main.png)

### 7.10 NoteList

Danh sách hiển thị bằng `FlatList`. Khi không có ghi chú nào thì hiện dòng thông báo trống.

```js
function NoteList({ notes, onEdit, onDelete }) {
  return (
    <FlatList
      data={notes}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => <NoteItem note={item} onEdit={onEdit} onDelete={onDelete} />}
      ListEmptyComponent={<Text style={common.empty}>Chưa có ghi chú nào.</Text>}
      contentContainerStyle={listStyles.content}
      keyboardShouldPersistTaps="handled"
    />
  );
}

const listStyles = StyleSheet.create({
  content: {
    paddingBottom: 16,
  },
});
```

Giao diện: xem ảnh màn hình chính ở mục 7.14.

### 7.11 NoteFormModal

Form thêm và sửa ghi chú, mở dạng cửa sổ. Tiêu đề bắt buộc. Danh mục chọn bằng nút.

```js
function NoteFormModal({ visible, note, onClose, onSave }) {
  const [title, setTitle] = useState(note?.title ?? '');
  const [content, setContent] = useState(note?.content ?? '');
  const [category, setCategory] = useState(note?.category ?? DEFAULT_CATEGORY);
  const [error, setError] = useState('');

  const handleSave = () => {
    if (!title.trim()) {
      setError('Tiêu đề không được để trống');
      return;
    }
    onSave({ title: title.trim(), content: content.trim(), category });
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <ScrollView
        style={formStyles.screen}
        contentContainerStyle={formStyles.content}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={formStyles.heading}>{note ? `Sửa ${note.id}` : 'Ghi chú mới'}</Text>

        <Text style={common.label}>Tiêu đề</Text>
        <TextInput
          value={title}
          onChangeText={(text) => {
            setTitle(text);
            setError('');
          }}
          style={common.input}
        />
        {error ? <Text style={common.error}>{error}</Text> : null}

        <Text style={common.label}>Danh mục</Text>
        <View style={statsStyles.wrap}>
          {CATEGORIES.map((item) => {
            const active = category === item;
            return (
              <Pressable
                key={item}
                onPress={() => setCategory(item)}
                style={[statsStyles.chip, active && statsStyles.chipActive]}
              >
                <Text style={[statsStyles.text, active && statsStyles.textActive]}>{item}</Text>
              </Pressable>
            );
          })}
        </View>

        <Text style={common.label}>Nội dung</Text>
        <TextInput
          value={content}
          onChangeText={setContent}
          multiline
          textAlignVertical="top"
          style={[common.input, formStyles.textArea]}
        />

        <ActionButton title="Lưu" onPress={handleSave} />
        <ActionButton title="Hủy" variant="secondary" onPress={onClose} />
      </ScrollView>
    </Modal>
  );
}

const formStyles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    padding: 16,
    paddingTop: TOP_PADDING + 8,
    paddingBottom: 32,
  },
  heading: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.text,
  },
  textArea: {
    minHeight: 140,
  },
});
```

Giao diện:

![Form thêm ghi chú](images/screen-form.png)

### 7.12 BackupPanel

Khu vực sao lưu, khôi phục và xóa toàn bộ dữ liệu.

```js
function BackupPanel({ onBackup, onRestore, onClearAll }) {
  return (
    <View style={backupStyles.wrap}>
      <Text style={backupStyles.title}>Sao lưu và khôi phục</Text>
      <View style={backupStyles.row}>
        <ActionButton title="Sao lưu" variant="secondary" style={backupStyles.button} onPress={onBackup} />
        <ActionButton title="Khôi phục" variant="secondary" style={backupStyles.button} onPress={onRestore} />
        <ActionButton title="Xóa hết" variant="danger" style={backupStyles.button} onPress={onClearAll} />
      </View>
    </View>
  );
}

const backupStyles = StyleSheet.create({
  wrap: {
    borderTopWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.card,
    paddingTop: 12,
    paddingHorizontal: 16,
    paddingBottom: 20,
  },
  title: {
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 4,
  },
  row: {
    flexDirection: 'row',
    gap: 8,
  },
  button: {
    flex: 1,
    marginTop: 8,
  },
});
```

Giao diện:

![BackupPanel trên màn hình chính](images/screen-main.png)

### 7.13 BackupListModal

Danh sách các bản sao lưu, mới nhất đứng đầu. Chọn một bản để khôi phục.

```js
function BackupListModal({ visible, backups, onClose, onPick }) {
  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={backupListStyles.screen}>
        <Text style={backupListStyles.heading}>Chọn bản sao lưu</Text>
        <FlatList
          data={backups}
          keyExtractor={(name) => name}
          renderItem={({ item }) => (
            <Pressable onPress={() => onPick(item)} style={backupListStyles.item}>
              <Text style={backupListStyles.name}>{item}</Text>
            </Pressable>
          )}
          ListEmptyComponent={<Text style={common.empty}>Chưa có bản sao lưu nào.</Text>}
          contentContainerStyle={backupListStyles.content}
        />
        <View style={backupListStyles.footer}>
          <ActionButton title="Đóng" variant="secondary" onPress={onClose} />
        </View>
      </View>
    </Modal>
  );
}

const backupListStyles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.background,
    paddingTop: TOP_PADDING,
  },
  heading: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.text,
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  content: {
    padding: 16,
  },
  item: {
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    padding: 14,
    marginBottom: 10,
  },
  name: {
    color: COLORS.text,
    fontWeight: '600',
  },
  footer: {
    padding: 16,
    paddingBottom: 32,
  },
});
```

Giao diện:

![Chọn bản sao lưu](images/screen-backup-list.png)

### 7.14 NotebookApp (màn hình chính)

Màn hình ghép các component trên, quản lý trạng thái và các hành động: đọc khi mở app, tự ghi mỗi khi có thay đổi, sao lưu, khôi phục và xóa.

```js
export default function NotebookApp() {
  const [notes, setNotes] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [canSave, setCanSave] = useState(true);
  const [notice, setNotice] = useState('');
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  // null: đóng form. { note: null }: thêm mới. { note }: sửa ghi chú
  const [editor, setEditor] = useState(null);
  const [editorKey, setEditorKey] = useState(0);
  const [backupsOpen, setBackupsOpen] = useState(false);
  const [backups, setBackups] = useState([]);

  // 1. Khi mở app: chọn nơi lưu rồi đọc dữ liệu
  useEffect(() => {
    let active = true;
    (async () => {
      await initStorage();
      const result = await loadNotes();
      if (!active) return;
      setNotes(result.notes);
      setNotice(result.message);
      setCanSave(result.canSave);
      if (result.status === 'invalid' || result.status === 'error') {
        Alert.alert('Cảnh báo dữ liệu', result.message);
      }
      setLoaded(true);
    })();
    return () => {
      active = false;
    };
  }, []);

  // 2. Mỗi khi danh sách thay đổi: ghi lại dữ liệu
  useEffect(() => {
    if (!loaded || !canSave) return;
    saveNotes(notes).catch((error) => {
      setNotice(`Không ghi được dữ liệu: ${error.message}`);
    });
  }, [notes, loaded, canSave]);

  const counts = useMemo(() => countByCategory(notes), [notes]);
  const visibleNotes = useMemo(
    () => sortByUpdated(filterNotes(notes, query, category)),
    [notes, query, category],
  );

  if (!loaded) {
    return (
      <View style={screenStyles.center}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={common.empty}>Đang mở dữ liệu...</Text>
      </View>
    );
  }

  const openEditor = (note) => {
    setEditorKey((key) => key + 1);
    setEditor({ note });
  };

  const handleSaveNote = (data) => {
    const now = new Date().toISOString();
    if (editor.note) {
      setNotes((prev) => editNote(prev, editor.note.id, data, now));
    } else {
      setNotes((prev) => addNote(prev, data, now));
    }
    setEditor(null);
  };

  const confirmDelete = (note) => {
    Alert.alert('Xóa ghi chú', `Bạn chắc chắn muốn xóa "${note.title}"?`, [
      { text: 'Hủy', style: 'cancel' },
      {
        text: 'Xóa',
        style: 'destructive',
        onPress: () => setNotes((prev) => prev.filter((n) => n.id !== note.id)),
      },
    ]);
  };

  const confirmClearAll = () => {
    Alert.alert('Xóa tất cả', 'Toàn bộ ghi chú sẽ bị xóa. Bạn đã sao lưu chưa?', [
      { text: 'Hủy', style: 'cancel' },
      { text: 'Xóa hết', style: 'destructive', onPress: () => setNotes([]) },
    ]);
  };

  const handleBackup = async () => {
    try {
      const name = await createBackup(notes);
      Alert.alert('Sao lưu thành công', `Đã lưu bản sao: ${name}`);
    } catch (error) {
      Alert.alert('Sao lưu thất bại', error.message);
    }
  };

  const restoreFrom = async (name) => {
    try {
      const { notes: restored, skipped } = await restoreBackup(name);
      setNotes(restored);
      const extra = skipped > 0 ? ` Đã bỏ qua ${skipped} mục lỗi.` : '';
      Alert.alert('Khôi phục thành công', `Đã khôi phục ${restored.length} ghi chú.${extra}`);
    } catch (error) {
      Alert.alert('Khôi phục thất bại', error.message);
    }
  };

  const handleOpenRestore = async () => {
    try {
      setBackups(await listBackups());
      setBackupsOpen(true);
    } catch (error) {
      Alert.alert('Không đọc được thư mục sao lưu', error.message);
    }
  };

  const handlePickBackup = (name) => {
    setBackupsOpen(false);
    Alert.alert('Khôi phục dữ liệu', `Thay toàn bộ ghi chú hiện tại bằng bản "${name}"?`, [
      { text: 'Hủy', style: 'cancel' },
      { text: 'Khôi phục', style: 'destructive', onPress: () => restoreFrom(name) },
    ]);
  };

  return (
    <View style={screenStyles.screen}>
      <StatusBar barStyle="dark-content" />

      <View style={screenStyles.header}>
        <Text style={screenStyles.heading}>Sổ ghi chú</Text>
        <Text style={screenStyles.subHeading}>
          {`Tổng cộng ${notes.length} ghi chú · Lưu bằng ${storage.name}`}
        </Text>
        {notice ? <Text style={screenStyles.notice}>{notice}</Text> : null}
      </View>

      <View style={screenStyles.body}>
        <SearchBar value={query} onChangeText={setQuery} />
        <CategoryStats
          counts={counts}
          total={notes.length}
          selected={category}
          onSelect={setCategory}
        />
        <ActionButton title="+ Thêm ghi chú" onPress={() => openEditor(null)} />
        <View style={screenStyles.list}>
          <NoteList notes={visibleNotes} onEdit={openEditor} onDelete={confirmDelete} />
        </View>
      </View>

      <BackupPanel
        onBackup={handleBackup}
        onRestore={handleOpenRestore}
        onClearAll={confirmClearAll}
      />

      <NoteFormModal
        key={editorKey}
        visible={editor !== null}
        note={editor?.note ?? null}
        onClose={() => setEditor(null)}
        onSave={handleSaveNote}
      />

      <BackupListModal
        visible={backupsOpen}
        backups={backups}
        onClose={() => setBackupsOpen(false)}
        onPick={handlePickBackup}
      />
    </View>
  );
}

const screenStyles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.background,
    paddingTop: TOP_PADDING,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.background,
  },
  header: {
    paddingHorizontal: 16,
  },
  heading: {
    fontSize: 26,
    fontWeight: '800',
    color: COLORS.text,
  },
  subHeading: {
    color: COLORS.subText,
    marginTop: 2,
    marginBottom: 8,
  },
  notice: {
    color: COLORS.chipText,
    backgroundColor: COLORS.chip,
    borderRadius: 8,
    padding: 8,
    marginBottom: 8,
    fontSize: 13,
  },
  body: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 8,
  },
  list: {
    flex: 1,
    marginTop: 8,
  },
});
```

Giao diện màn hình chính:

![Màn hình chính](images/screen-main.png)

### 7.15 Ảnh cần có trong thư mục images/ (chỉ 3 ảnh)

| Tên file | Nội dung |
| --- | --- |
| `screen-main.png` | Màn hình chính có nhiều ghi chú (dùng cho nhiều component) |
| `screen-form.png` | Form thêm hoặc sửa ghi chú |
| `screen-backup-list.png` | Danh sách bản sao lưu khi bấm Khôi phục |

## 8. Kiểm thử

### 8.1 Kiểm thử tự động

Chạy `npm test`. Bộ test lấy code thật trong `App.js` và chạy lại toàn bộ với ba cách lưu: `expo-file-system` (giả lập trên ổ đĩa tạm), `AsyncStorage` (giả lập bằng bộ nhớ), và bộ nhớ tạm. Kết quả:

```

Chế độ lưu trữ: file
  ✔ Chọn đúng nơi lưu theo môi trường
  ✔ Chưa có dữ liệu thì mở ra danh sách trống
  ✔ Lưu 10 ghi chú rồi mở lại đúng toàn bộ dữ liệu
  ✔ JSON sai cú pháp: giữ bản gốc trong sao lưu, không mất dữ liệu
  ✔ Dữ liệu không phải danh sách bị coi là lỗi
  ✔ Có mục lỗi: giữ mục đúng, bỏ mục sai và mã trùng
  ✔ Ghi chú thiếu ngày cập nhật được gán ngày hiện tại
  ✔ Sao lưu 10 ghi chú, liệt kê được bản sao lưu
  ✔ Sao lưu → xóa hết → khôi phục: lấy lại đủ 10 ghi chú
  ✔ Khôi phục từ bản sao lưu hỏng thì báo lỗi
  ✔ Khôi phục bản không tồn tại thì báo lỗi
  ✔ Danh sách sao lưu: mới nhất đứng đầu
  ✔ Tìm không phân biệt dấu và chữ hoa
  ✔ Tìm theo mã ghi chú
  ✔ Lọc danh mục kết hợp với từ khóa
  ✔ Đếm theo danh mục đủ mọi danh mục và tổng khớp
  ✔ Mã ghi chú tăng dần, không trùng
  ✔ Sửa ghi chú giữ nguyên mã và cập nhật ngày
  ✔ Sắp xếp: ghi chú mới cập nhật đứng đầu
  ✔ Tên bản sao lưu theo ngày giờ
  ✔ Hiển thị ngày giờ dạng dd/mm/yyyy hh:mm
  → 21 passed, 0 failed

Chế độ lưu trữ: async
  ✔ Chọn đúng nơi lưu theo môi trường
  ✔ Chưa có dữ liệu thì mở ra danh sách trống
  ✔ Lưu 10 ghi chú rồi mở lại đúng toàn bộ dữ liệu
  ✔ JSON sai cú pháp: giữ bản gốc trong sao lưu, không mất dữ liệu
  ✔ Dữ liệu không phải danh sách bị coi là lỗi
  ✔ Có mục lỗi: giữ mục đúng, bỏ mục sai và mã trùng
  ✔ Ghi chú thiếu ngày cập nhật được gán ngày hiện tại
  ✔ Sao lưu 10 ghi chú, liệt kê được bản sao lưu
  ✔ Sao lưu → xóa hết → khôi phục: lấy lại đủ 10 ghi chú
  ✔ Khôi phục từ bản sao lưu hỏng thì báo lỗi
  ✔ Khôi phục bản không tồn tại thì báo lỗi
  ✔ Danh sách sao lưu: mới nhất đứng đầu
  ✔ Tìm không phân biệt dấu và chữ hoa
  ✔ Tìm theo mã ghi chú
  ✔ Lọc danh mục kết hợp với từ khóa
  ✔ Đếm theo danh mục đủ mọi danh mục và tổng khớp
  ✔ Mã ghi chú tăng dần, không trùng
  ✔ Sửa ghi chú giữ nguyên mã và cập nhật ngày
  ✔ Sắp xếp: ghi chú mới cập nhật đứng đầu
  ✔ Tên bản sao lưu theo ngày giờ
  ✔ Hiển thị ngày giờ dạng dd/mm/yyyy hh:mm
  → 21 passed, 0 failed

Chế độ lưu trữ: memory
  ✔ Chọn đúng nơi lưu theo môi trường
  ✔ Chưa có dữ liệu thì mở ra danh sách trống
  ✔ Lưu 10 ghi chú rồi mở lại đúng toàn bộ dữ liệu
  ✔ JSON sai cú pháp: giữ bản gốc trong sao lưu, không mất dữ liệu
  ✔ Dữ liệu không phải danh sách bị coi là lỗi
  ✔ Có mục lỗi: giữ mục đúng, bỏ mục sai và mã trùng
  ✔ Ghi chú thiếu ngày cập nhật được gán ngày hiện tại
  ✔ Sao lưu 10 ghi chú, liệt kê được bản sao lưu
  ✔ Sao lưu → xóa hết → khôi phục: lấy lại đủ 10 ghi chú
  ✔ Khôi phục từ bản sao lưu hỏng thì báo lỗi
  ✔ Khôi phục bản không tồn tại thì báo lỗi
  ✔ Danh sách sao lưu: mới nhất đứng đầu
  ✔ Tìm không phân biệt dấu và chữ hoa
  ✔ Tìm theo mã ghi chú
  ✔ Lọc danh mục kết hợp với từ khóa
  ✔ Đếm theo danh mục đủ mọi danh mục và tổng khớp
  ✔ Mã ghi chú tăng dần, không trùng
  ✔ Sửa ghi chú giữ nguyên mã và cập nhật ngày
  ✔ Sắp xếp: ghi chú mới cập nhật đứng đầu
  ✔ Tên bản sao lưu theo ngày giờ
  ✔ Hiển thị ngày giờ dạng dd/mm/yyyy hh:mm
  → 21 passed, 0 failed

Tổng: 63 passed, 0 failed
```

Các nhóm test:
- Lưu và đọc `notes.json`, trường hợp tệp không tồn tại.
- Dữ liệu lỗi: JSON sai cú pháp, không phải danh sách, mục thiếu trường, mã trùng.
- Sao lưu, liệt kê, khôi phục, khôi phục từ bản lỗi hoặc không tồn tại.
- Tìm kiếm, lọc, đếm theo danh mục, mã ghi chú, sắp xếp, định dạng ngày.

### 8.2 Kiểm thử trên điện thoại

Chạy bằng Expo Go trên điện thoại:

| # | Thao tác | Kết quả mong đợi |
| --- | --- | --- |
| 1 | Thêm 10 ghi chú, chọn đủ 5 danh mục. | Tổng cộng 10 ghi chú, số đếm từng danh mục đúng. |
| 2 | Bấm **Sao lưu**. | Hiện thông báo có tên bản sao lưu. |
| 3 | Bấm **Xóa hết** rồi xác nhận. | Danh sách trống, tổng cộng 0 ghi chú. |
| 4 | Đóng hẳn app rồi mở lại. | Vẫn trống, vì dữ liệu rỗng đã được ghi. |
| 5 | Bấm **Khôi phục**, chọn bản sao lưu, rồi bấm **Khôi phục** trong hộp thoại. | Hiện lại đủ 10 ghi chú. |
| 6 | Đóng hẳn app rồi mở lại. | Vẫn đủ 10 ghi chú. |
| 7 | Tìm `cong viec` hoặc mã `N003`. | Hiện đúng các ghi chú tương ứng. |
| 8 | Sửa một ghi chú. | Ngày cập nhật đổi, ghi chú chuyển lên đầu danh sách. |
| 9 | Để trống tiêu đề rồi bấm **Lưu**. | Hiện dòng "Tiêu đề không được để trống". |

**Lưu ý:** Khung preview trên web của Expo Snack có thể không hỗ trợ đầy đủ `expo-file-system`. Hãy kiểm tra trên điện thoại bằng Expo Go. Trên Snack, nếu dòng dưới tiêu đề hiện `Lưu bằng AsyncStorage` thì app đang dùng nơi lưu dự phòng, và vẫn đạt đủ các chức năng trong bảng trên.
