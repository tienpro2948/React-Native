
# Bài 02 - Bt02: LearningApp (Trang Home)

## Link ứng dụng Expo
https://snack.expo.dev/@tenban/learningapp

## Giới thiệu
LearningApp là trang Home của ứng dụng học tập, viết bằng React Native.
Trang gồm 4 component chính: Header, StatCard, CourseCard và BottomMenu.

## Mô tả các component và tính năng

### 1. Header - Lời chào và thông tin sinh viên
Nằm trên cùng, là khung màu xanh đậm. Bên trái là lời chào, họ tên, MSSV và lớp.
Bên phải là ảnh đại diện hình tròn nền vàng.
Lời chào tự thay đổi theo giờ trong ngày: trước 12 giờ hiện "Chào buổi sáng",
từ 12 đến 18 giờ hiện "Chào buổi chiều", sau 18 giờ hiện "Chào buổi tối".

### 2. StatCard - Thống kê khóa học
Gồm 4 ô thống kê nằm ngang ngay dưới Header:
- Tổng môn: tổng số môn đang đăng ký.
- Đang học: số môn chưa học xong (số màu đỏ).
- Hoàn thành: số môn đã học đủ buổi (số màu xanh ngọc).
- Yêu thích: số môn được đánh dấu sao. Con số này tự tăng hoặc giảm khi bấm sao ở thẻ môn học.

StatCard được viết một lần và dùng lại 4 lần, mỗi lần truyền vào con số, tên và màu khác nhau.

### 3. CourseCard - Danh sách môn học
Mỗi môn học là một thẻ trắng, có một vạch màu riêng bên trái để phân biệt môn,
tên môn và tên giảng viên.
- Mở chi tiết: bấm vào thẻ thì thẻ mở rộng ra, viền đổi sang màu của môn,
  hiện thanh tiến độ và dòng "Đã học x/y buổi". Môn đã học đủ buổi sẽ hiện
  "Đã hoàn thành môn học". Bấm lại thì thẻ thu gọn. Mỗi lúc chỉ mở được một thẻ.
- Đánh dấu yêu thích: bấm ngôi sao ở góc phải thẻ, sao rỗng ☆ chuyển thành sao đặc ★.
  Bấm lần nữa để bỏ đánh dấu.

### 4. BottomMenu - Thanh menu giả lập
Nằm cố định ở cuối màn hình, gồm 4 mục: Trang chủ, Môn học, Lịch học, Cá nhân.
Bấm vào mục nào thì biểu tượng của mục đó có nền vàng và chữ in đậm, các mục khác
trở về màu xám. Đây là menu giả lập nên chỉ đổi giao diện, chưa chuyển trang.

## Hình ảnh

### Giao diện ban đầu
![Giao diện ban đầu](hinh1.png)

### Giao diện sau khi thao tác
Đã mở chi tiết môn Cấu trúc dữ liệu, đánh dấu thêm môn yêu thích và chọn mục Lịch học.

![Giao diện sau khi thao tác](hinh2.png)
