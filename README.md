# Pricechecker

GrabFood, ShopeeFood và beFood. Danh mục tĩnh src/lib/locations.json lấy từ vietnam-address-data 1.0.0 (npm), mã tỉnh chuẩn hóa riêng. ID phường nội bộ là chuỗi. Không dùng ID quận cũ làm mã phường.

Chạy npm ci, node --test, npm run build. Cấu hình DATABASE_URL và Upstash REST theo .env.example. Chỉ hiển thị quán có địa chỉ xác định được phường và tỉnh. Giá chưa gồm phí giao hàng.
