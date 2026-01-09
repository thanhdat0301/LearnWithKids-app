# Âm thanh cho ứng dụng Learn With Kids

## 📁 Cấu trúc thư mục

```
/public/sounds/
├── success.mp3      - Âm thanh khi trả lời đúng (ting ting, chúc mừng)
├── oops.mp3         - Âm thanh nhẹ nhàng khi trả lời sai (oops)
└── reminder.mp3     - Âm thanh nhắc nhở khi idle (tiếng chuông nhẹ)
```

## 🎵 Hướng dẫn tải âm thanh

### Các nguồn âm thanh miễn phí:

1. **Freesound.org** - https://freesound.org

   - Tìm kiếm: "success chime", "kid oops", "gentle bell"
   - License: CC0 hoặc CC-BY

2. **Mixkit.co** - https://mixkit.co/free-sound-effects/

   - Category: Game Sounds, Kids, UI
   - License: Miễn phí thương mại

3. **ZapSplat.com** - https://www.zapsplat.com
   - Tìm kiếm: "success", "oops", "notification"
   - License: Free tier available

### Yêu cầu âm thanh:

#### success.mp3

- Độ dài: 0.5-1s
- Âm thanh: Ting ting, chúc mừng, vui vẻ
- Volume: Trung bình (code đã set 0.3)
- Keywords: "success chime", "correct answer", "ding"

#### oops.mp3

- Độ dài: 0.3-0.7s
- Âm thanh: Nhẹ nhàng, không tiêu cực
- Volume: Thấp (code đã set 0.2)
- Keywords: "oops", "wrong gentle", "try again soft"

#### reminder.mp3

- Độ dài: 0.5-1s
- Âm thanh: Chuông nhẹ, thân thiện
- Volume: Thấp (code đã set 0.2)
- Keywords: "notification bell", "gentle chime", "kids reminder"

## 🔧 Cài đặt

1. Tải các file âm thanh từ nguồn trên
2. Đổi tên theo đúng format (success.mp3, oops.mp3, reminder.mp3)
3. Copy vào thư mục `/public/sounds/`
4. Restart development server (nếu đang chạy)

## 🎯 Fallback

Nếu không có file âm thanh, app vẫn hoạt động bình thường:

- Success: Không có âm thanh nhưng vẫn có hiệu ứng visual
- Oops: Không có âm thanh
- Reminder: Sử dụng Text-to-Speech API của browser (tiếng Việt)

## 🧪 Test

Sau khi thêm file âm thanh, test bằng cách:

1. Làm bài tập và chọn đáp án đúng → Nghe success.mp3
2. Chọn đáp án sai → Nghe oops.mp3
3. Không tương tác trong 12s → Nghe reminder.mp3 + mascot hiện

## 📝 Notes

- File âm thanh nên có dung lượng nhỏ (<100KB) để load nhanh
- Format: MP3 (browser support tốt nhất)
- Có thể thay bằng format khác: .wav, .ogg, .m4a
