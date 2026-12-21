
# Bài thực hành 05 – DeviceStateApp 🗼

## Link Expo
https://snack.expo.dev/@tienprosieucap/devicestateapp

## Component và sự thay đổi giao diện

### App.js – lắng nghe và hủy listener
```js
const appListener = AppState.addEventListener('change', ...);
const stopNetwork = NetInfo.addEventListener(...);
return () => { appListener.remove(); stopNetwork(); };
```

### Lighthouse.js – xanh khi có mạng, đỏ khi mất mạng
```js
const color = isConnected === null ? '#8D99AE' : isConnected ? '#2ECC71' : '#E63946';
```
![Có mạng](images/comang.png)
![Mất mạng](images/matmang.png)

### LogBook.js – 5 sự kiện gần nhất
```js
setLogs((old) => [item, ...old].slice(0, 5));
```
![Lịch sử](images/lichsu.png)
