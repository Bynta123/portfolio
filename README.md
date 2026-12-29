# Đỗ Tiến Đạt (`@Bynta123`) — Interactive Portfolio v2

Portfolio cá nhân phiên bản mới của **Đỗ Tiến Đạt (IsT1Lm1kSh3R)**, được xây dựng lại hoàn toàn với **Next.js 16 (App Router)**, **TypeScript**, **Tailwind CSS v4**, **Framer Motion**, **Lenis Smooth Scroll** và **Supabase Realtime**.

## Tính năng & Hiệu ứng nổi bật

- **Cinematic Preloader & Multi-Strip Scene Transition**: Chuyển cảnh giữa các khu vực bằng màn rèm đa tầng hiện đại kèm tên chương động.
- **Parallax Depth Hero Stage**: Hiệu ứng chiều sâu phân tầng (núi mờ, chữ lớn phía sau chân dung, khung viền mở rộng khi cuộn).
- **Floating Pill Navbar + Mascot theo dõi con trỏ**: Thanh điều hướng nổi tự động thích nghi tương phản sáng/tối đi kèm linh vật nhỏ nhìn theo chuột.
- **Interactive Dual-Layer Spotlight Portrait**: Rê chuột lên ảnh giới thiệu để mở thấu kính ánh sáng hé lộ lớp chân dung thứ hai, kèm bộ chọn nhanh 4 ảnh cá nhân.
- **3D Interactive Frosted-Glass Folders**: 3 thư mục kính mờ 3D mở nắp & xòe thẻ xem trước khi rê chuột.
- **Scroll-Driven Dark → Light Editorial Wipe**: Chữ `PORTFOLIO` trượt ngang theo thao tác cuộn và chuyển mượt sang không gian trắng kiến trúc kèm carousel dự án GitHub & modal chi tiết.
- **Scattered Polaroid Photo Collage & Lightbox**: Bộ 4 ảnh cá nhân nổi xoay 3D theo cuộn trang kèm Lightbox toàn màn hình.
- **Realtime Live Viewers & 7-Day Visitor Analytics**: Hiển thị số người đang xem trực tuyến tức thì (**Supabase Realtime Presence**) và thống kê lượt tham quan duy nhất trong 7 ngày gần nhất kèm biểu đồ cột (**Supabase Postgres**).
- **Live Discord Rich Presence + Vinyl YouTube Player + Guestbook**: Kết nối Lanyard/Grux realtime, trình phát đĩa than YouTube với playlist xếp chồng sách, và sổ lưu bút lưu trực tiếp lên Supabase.

## Chạy ở máy cá nhân

```bash
pnpm install
cp .env.example .env.local
pnpm dev
```

Phiên bản tĩnh cũ được sao lưu nguyên vẹn tại nhánh `legacy-v1`.
