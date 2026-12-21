
# Bài thực hành 06 – OfflineNoteApp 🌱

## Link Expo
https://snack.expo.dev/@tienprosieucap/offlinenoteapp

## Component và sự thay đổi giao diện

### App.js – AsyncStorage, AppState, Clipboard, Keyboard, Alert
```js
AsyncStorage.setItem(NOTES_KEY, JSON.stringify(notes));
AppState.addEventListener('change', ...);
await Clipboard.setStringAsync(text);
Keyboard.dismiss();
```
![Thêm](images/them.png)
![Sửa](images/sua.png)
![Tìm và phân loại](images/timkiem.png)
![Khôi phục](images/khoiphuc.png)

### Editor.js – soạn và dán
![Dán](images/dan.png)

### NoteCard.js – vuốt bằng PanResponder
```js
if (g.dx < -100) actions.current.onDelete();
if (g.dx > 100) actions.current.onStar();
```
![Quan trọng](images/quantrong.png)
![Xóa](images/xoa.png)

### Chips.js – chọn phân loại
![Phân loại](images/phanloai.png)
