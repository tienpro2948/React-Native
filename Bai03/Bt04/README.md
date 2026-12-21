
# Bài thực hành 04 – ProfileApp 📼

## Link Expo
https://snack.expo.dev/@tienprosieucap/profileapp

## Component và sự thay đổi giao diện

### App.js – kiểm tra, lưu, đọc, xóa
```js
const data = await AsyncStorage.getItem(KEY);
await AsyncStorage.setItem(KEY, JSON.stringify(form));
await AsyncStorage.removeItem(KEY);
```
![Trống](images/trong.png)
![Lỗi](images/loi.png)
![Đã lưu](images/daluu.png)
![Mở lại](images/molai.png)
![Cập nhật](images/capnhat.png)
![Xóa](images/xoa.png)

### Field.js – ô nhập, viền đỏ khi lỗi
```js
<TextInput style={[styles.input, error && styles.bad]} {...props} />
```

### Cassette.js – hiển thị hồ sơ đã lưu
```js
<Text style={styles.name}>{profile.name}</Text>
```
