
# Bài thực hành 03 – ScreenApp 🛶

## Link Expo
https://snack.expo.dev/@tienprosieucap/screenapp

## Component và sự thay đổi giao diện

### App.js – lấy kích thước, chia cột
```js
const { width, height } = useWindowDimensions();
const isLandscape = width > height;
const columns = width >= 900 ? 3 : width >= 600 ? 2 : 1;
```
| Vùng hiển thị | Số cột |
|---|---|
| Dưới 600 | 1 |
| 600 – 899 | 2 |
| Từ 900 | 3 |

![Dọc](images/doc.png)
![Ngang](images/ngang.png)
![Rộng](images/rong.png)

### RiverGauge.js – hiển thị kích thước và chế độ
```js
{isLandscape ? '🌅 Đang ở chế độ ngang' : '🌴 Đang ở chế độ dọc'}
```

### BoatCard.js – một thẻ sản phẩm
```js
<View style={{ width, marginBottom: 6 }}>
```
