
# Bài thực hành 07 – GPSApp 🐜

## Link Expo
https://snack.expo.dev/@tienprosieucap/gpsapp

## Component và sự thay đổi giao diện

### App.js – quyền vị trí, theo dõi, lưu, sao chép
```js
await Location.requestForegroundPermissionsAsync();
await Location.watchPositionAsync(options, callback);
AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(history));
await Clipboard.setStringAsync(describe(item));
```
![Xin quyền](images/xinquyen.png)
![Từ chối](images/tuchoi.png)

### LocationPanel.js – tọa độ, độ chính xác, thời gian
![Vị trí](images/vitri.png)
![Đang đi](images/dangdi.png)

### TripCard.js – một hành trình đã lưu
![Lịch sử](images/lichsu.png)
![Sao chép](images/saochep.png)

### geo.js – tính quãng đường
```js
return 2 * 6371000 * Math.asin(Math.sqrt(h));
```
