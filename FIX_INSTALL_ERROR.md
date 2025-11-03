# Sửa lỗi "File cài đặt bị hỏng" trên macOS

## Nguyên nhân

Lỗi này xảy ra vì macOS Gatekeeper chặn các ứng dụng chưa được ký số (unsigned apps). Ứng dụng này không có chữ ký số nên macOS sẽ cảnh báo.

## Cách khắc phục

### Phương pháp 1: Bỏ qua Gatekeeper (Khuyên dùng)

1. **Mở DMG**: Double-click `UPZVideoAi-1.0.0-arm64.dmg`
2. **Kéo ứng dụng vào thư mục khác** (không phải Applications): Ví dụ kéo ra Desktop
3. **Nhấn chuột phải** vào file `UPZVideoAi.app` → Chọn **"Open"** (Mở)
4. **Nhấn "Open"** trong hộp thoại cảnh báo
5. Sau đó bạn có thể kéo vào Applications bình thường

### Phương pháp 2: Dùng Terminal

Mở Terminal và chạy lệnh sau:

```bash
# Nếu đã mount DMG, chạy lệnh này:
sudo xattr -cr /Volumes/UPZVideoAi/UPZVideoAi.app

# Hoặc nếu đã kéo vào Applications:
sudo xattr -cr /Applications/UPZVideoAi.app
```

Sau đó thử mở ứng dụng lại.

### Phương pháp 3: Tắt Gatekeeper tạm thời (Không khuyên dùng)

**CHỈ DÙNG NẾU CÁC PHƯƠNG PHÁP TRÊN KHÔNG HOẠT ĐỘNG:**

```bash
sudo spctl --master-disable
```

Sau khi cài đặt xong, bật lại để bảo mật:
```bash
sudo spctl --master-enable
```

## Video hướng dẫn

1. Mount DMG
2. Nhấn chuột phải vào app → Open
3. Nhấn "Open" trong hộp thoại
4. App sẽ mở được và được thêm vào danh sách cho phép

## Lưu ý bảo mật

- Ứng dụng này không có mã độc, chỉ là chưa được Apple ký số
- Gatekeeper là tính năng bảo mật của macOS
- Sau lần mở đầu tiên, bạn sẽ không cần làm lại

## Vẫn gặp vấn đề?

1. Kiểm tra phiên bản macOS: Cần macOS 10.12 trở lên
2. Kiểm tra kiến trúc: Ứng dụng chỉ chạy trên Apple Silicon (M1/M2/M3)
3. Xem log: Mở Console.app và tìm "UPZVideoAi" để xem lỗi chi tiết

---

# Fix "File is Damaged" Error on macOS

## Cause

This error occurs because macOS Gatekeeper blocks unsigned applications. This app doesn't have a code signature, so macOS will warn you.

## Solutions

### Method 1: Bypass Gatekeeper (Recommended)

1. **Open DMG**: Double-click `UPZVideoAi-1.0.0-arm64.dmg`
2. **Drag app to Desktop** (not Applications yet)
3. **Right-click** on `UPZVideoAi.app` → Select **"Open"**
4. Click **"Open"** in the warning dialog
5. Then you can drag it to Applications normally

### Method 2: Use Terminal

Open Terminal and run:

```bash
# If DMG is mounted:
sudo xattr -cr /Volumes/UPZVideoAi/UPZVideoAi.app

# Or if already in Applications:
sudo xattr -cr /Applications/UPZVideoAi.app
```

Then try opening the app again.

### Method 3: Temporarily Disable Gatekeeper (Not Recommended)

**ONLY IF OTHER METHODS DON'T WORK:**

```bash
sudo spctl --master-disable
```

After installation, re-enable for security:
```bash
sudo spctl --master-enable
```

## Notes

- This app is safe, just unsigned
- Gatekeeper is a macOS security feature
- You only need to do this once

