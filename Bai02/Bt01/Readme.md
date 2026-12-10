
# Bài 02 - Bt01: MyApp_V2 (Vườn cây mini)

## Link ứng dụng Expo
https://snack.expo.dev/@tenban/myapp_v2

## Giới thiệu
MyApp_V2 là ứng dụng chăm cây ảo viết bằng React Native. Khi mở app, vườn có sẵn 3 cây:
Xương rồng, Trầu bà và Hướng dương, mỗi cây có lượng nước khác nhau.

## Mô tả tính năng

### 1. Tiêu đề và số cây
Nằm trên cùng màn hình, gồm dòng chữ "Vườn của tôi" và câu "Bạn đang chăm ... cây".
Số cây tự tăng khi trồng thêm và tự giảm khi bỏ cây.

### 2. Thẻ cây
Mỗi cây được hiển thị trong một thẻ, gồm biểu tượng cây ở bên trái, tên cây,
phần trăm nước và một thanh nước nằm ngang. Thanh nước dài hay ngắn tùy lượng nước:
- Dưới 30%: thanh màu nâu, cây chuyển thành biểu tượng 🥀 (héo), hiện chữ "Đang khát nước"
  và viền trái của thẻ chuyển sang màu nâu.
- Từ 30% đến dưới 70%: thanh màu vàng.
- Từ 70% trở lên: thanh màu xanh dương.

### 3. Tưới nước
Là nút màu xanh dương nằm trong mỗi thẻ cây. Mỗi lần bấm, lượng nước của cây đó tăng 25%,
tối đa 100%, và thanh nước dài ra. Nếu cây đang héo, tưới đủ nước thì cây trở lại
biểu tượng bình thường và viền thẻ đổi lại màu xanh lá.

### 4. Bỏ cây
Là chữ "Bỏ cây" nằm cạnh nút Tưới nước. Bấm vào thì cây đó bị xóa khỏi vườn.
Nếu bỏ hết cây, màn hình hiện thông báo "Vườn đang trống. Nhập tên cây rồi bấm Trồng."

### 5. Trồng cây mới
Nằm phía trên danh sách cây, gồm một ô nhập "Tên cây mới" và nút "Trồng" màu nâu.
Gõ tên cây rồi bấm Trồng, cây mới sẽ được thêm vào cuối danh sách với một biểu tượng
ngẫu nhiên (🌱, 🌿, 🌷 hoặc 🍀). Cây mới chỉ có 10% nước nên ban đầu sẽ ở trạng thái héo,
cần tưới để cây xanh lại. Nếu ô nhập bị để trống thì bấm Trồng sẽ không có tác dụng.

### 6. Phóng to, thu nhỏ biểu tượng cây
Nằm trong khung cài đặt, ở mục "Cỡ biểu tượng", gồm 3 nút Nhỏ, Vừa, To.
Bấm vào nút nào thì biểu tượng của tất cả các cây đổi theo cỡ đó.
Mặc định là cỡ Vừa. Nút đang được chọn có nền xanh lá và chữ trắng.

### 7. Chế độ ngày/đêm
Là công tắc nằm trong khung cài đặt, cạnh dòng chữ "Vườn ban ngày ☀️".
Bật công tắc thì app chuyển sang ban đêm: nền xanh rêu đậm, chữ sáng màu,
dòng chữ đổi thành "Vườn ban đêm 🌙". Tắt công tắc thì trở lại ban ngày với nền xanh trời nhạt.

## Hình ảnh

### Giao diện ban ngày
![Giao diện ban ngày](hinh1.png)

### Giao diện ban đêm
![Giao diện ban đêm](hinh2.png)
