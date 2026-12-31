# Pricechecker

GrabFood, ShopeeFood và beFood. Danh mục tĩnh src/lib/locations.json lấy từ vietnam-address-data 1.0.0 (npm), mã tỉnh chuẩn hóa riêng. ID phường nội bộ là chuỗi. Không dùng ID quận cũ làm mã phường.

Chạy npm ci, node --test, npm run build. Cấu hình DATABASE_URL và Upstash REST theo .env.example. Chỉ hiển thị quán có địa chỉ xác định được phường và tỉnh. Giá chưa gồm phí giao hàng.

## Nạp nguồn giá đã xác minh

Khi một nền tảng chưa có API public, có thể nạp menu đã xác minh bằng JSON:

```json
{
  "source": "iloka",
  "restaurant": {
    "name": "Tên quán",
    "address": "Địa chỉ có phường/xã",
    "url": "https://nguon-goc.example/menu"
  },
  "items": [{ "name": "Món A", "price": 45000, "originalPrice": 50000 }]
}
```

Chạy `node scraper/import-menu.cjs menu.json` với `DATABASE_URL`. Source, link gốc, giá và thời điểm cập nhật được lưu cùng dữ liệu để phục vụ so sánh minh bạch.
