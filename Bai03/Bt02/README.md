
# Bài thực hành 02 – ClipboardApp 💌

## Link Expo
https://snack.expo.dev/@tienprosieucap/clipboardapp

## Component và sự thay đổi giao diện

### App.js – đếm ký tự, sao chép, dán, xóa
```js
const count = [...text].length;
await Clipboard.setStringAsync(text);
Keyboard.dismiss();
```
![Sao chép](images/saochep.png)

```js
const content = await Clipboard.getStringAsync();
setPasted(content);
```
![Dán](images/dan.png)

```js
setText('');
setPasted('');
```
![Xóa](images/xoa.png)

```js
if (!text.trim()) setNotice('⚠️ Bạn chưa nhập nội dung.');
```
![Chưa nhập](images/trong.png)

### StampButton.js – con dấu xoay khi nhấn
```js
pressed && styles.pressed
```

### Postcard.js – hiện nội dung đã dán và dấu "ĐÃ NHẬN"
```js
<Text style={styles.body}>{content || 'Chưa có thư nào được dán.'}</Text>
```
![Bưu thiếp](images/buuthiep.png)
