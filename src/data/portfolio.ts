export interface ProjectItem {
  id: string;
  name: string;
  repoName: string;
  tagline: string;
  description: string;
  highlights: string[];
  tags: string[];
  githubUrl: string;
  liveUrl?: string;
  ogImage: string;
  accentFrom: string;
  accentTo: string;
  year: string;
  category: string;
  featured?: boolean;
}

export interface PortraitPhoto {
  id: string;
  src: string;
  alt: string;
  rotate: number;
  offsetY: number;
}

export interface TimelineEntry {
  index: string;
  org: string;
  role: string;
  period: string;
  meta: string;
  badge: string;
  accent: string;
}

export interface SkillGroup {
  label: string;
  items: {
    name: string;
    color: string;
    iconSlug?: string;
    customIcon?: "react" | "css" | "ai" | "animejs" | "webgl";
  }[];
}

export interface SpotifyTrackItem {
  id: string;
  title: string;
  artist: string;
  tag: string;
  accent: string;
  cover: string;
  spotifyUrl: string;
}

export interface TrackItem {
  title: string;
  artist: string;
  videoId: string;
  spine: string;
}

export const PROFILE = {
  fullName: "Đỗ Tiến Đạt",
  shortName: "Tiến Đạt",
  alias: "IsT1Lm1kSh3R",
  handle: "@Bynta123",
  birthYear: "2005",
  gender: "Nam",
  roleTitle: "Sinh viên năm cuối · Web Developer",
  university: "Đại học Nguyễn Tất Thành",
  location: "Bến Tre, Việt Nam",
  email: "dotiendat08122005@gmail.com",
  discordId: "883583825639247932",
  githubUrl: "https://github.com/Bynta123",
  spotifyUrl:
    "https://open.spotify.com/user/31lrdp3h5dqn5bf5vdlad76u55wm?si=268dce55e4624bf8",
  spotifyPlaylistId: "5radKgHkaBjIMDgqSYwnoD",
  spotifyPlaylistName: "chill chill",
  spotifyPlaylistUrl:
    "https://open.spotify.com/playlist/5radKgHkaBjIMDgqSYwnoD",
  tiktokUrl: "https://www.tiktok.com/@_hellomnnhen_?_r=1&_t=ZS-98w5eUXU5XZ",
  manualBannerUrl:
    "https://i.pinimg.com/originals/ae/52/d9/ae52d968e7d8117170d2eeff6245ca5c.gif",
  bio: "Sinh viên năm cuối Đại học Nguyễn Tất Thành yêu thích lập trình web, chuyển động giao diện hiện đại và đang khám phá cách phối hợp cùng AI để xây dựng sản phẩm nhanh, tinh gọn và giàu trải nghiệm tương tác.",
  roles: [
    "Full-Stack Web Developer",
    "Creative UI & Motion Builder",
    "AI Vibe Coder",
    "TypeScript & Next.js Enthusiast",
  ],
};

export const PORTRAITS: PortraitPhoto[] = [
  {
    id: "chair",
    src: "/images/portrait-chair.webp",
    alt: "Đỗ Tiến Đạt — Ảnh chân dung 01",
    rotate: -6,
    offsetY: 10,
  },
  {
    id: "spotlight",
    src: "/images/portrait-spotlight.webp",
    alt: "Đỗ Tiến Đạt — Ảnh chân dung 02",
    rotate: 4,
    offsetY: -18,
  },
  {
    id: "bouquet",
    src: "/images/portrait-bouquet.webp",
    alt: "Đỗ Tiến Đạt — Ảnh chân dung 03",
    rotate: -3.5,
    offsetY: 16,
  },
  {
    id: "river",
    src: "/images/portrait-river.webp",
    alt: "Đỗ Tiến Đạt — Ảnh chân dung 04",
    rotate: 5.5,
    offsetY: -10,
  },
];

export const EDUCATION_TIMELINE: TimelineEntry[] = [
  {
    index: "01",
    org: "Đại học Nguyễn Tất Thành (NTTU)",
    role: "Công nghệ Thông tin · Lập trình Web",
    period: "2023 — Hiện tại",
    meta: "Sinh viên năm cuối · Đồ án tốt nghiệp Full-stack",
    badge: "Đại học",
    accent: "#7c6cff",
  },
  {
    index: "02",
    org: "Tự học & AI Vibe Engineering",
    role: "Modern Frontend, Motion & Cloud Architecture",
    period: "2024 — 2026",
    meta: "Next.js, TypeScript, Framer Motion, Supabase & Vercel",
    badge: "Chuyên sâu",
    accent: "#2be6c8",
  },
  {
    index: "03",
    org: "Bến Tre → TP. Hồ Chí Minh",
    role: "Hành trình từ dòng code đầu tiên đến sản phẩm thực tế",
    period: "2005 — Nay",
    meta: "Đam mê xây dựng giao diện mượt, có chiều sâu & câu chuyện",
    badge: "Nguồn cảm hứng",
    accent: "#ff5d8f",
  },
];

export const EXPERIENCE_TIMELINE: TimelineEntry[] = [
  {
    index: "01",
    org: "Đồ Án Tốt Nghiệp · Hương Quê",
    role: "Lead Full-Stack Developer (Monorepo + Realtime KDS)",
    period: "2026",
    meta: "Hệ thống đặt món & vận hành bếp realtime cho chuỗi ẩm thực miền Tây",
    badge: "Capstone",
    accent: "#2be6c8",
  },
  {
    index: "02",
    org: "Chương Trình Thực Tập Doanh Nghiệp",
    role: "Frontend Developer · React + TypeScript",
    period: "2026",
    meta: "Xây dựng ứng dụng quản lý sản phẩm Nested Routing, Axios & Docker",
    badge: "Thực tập",
    accent: "#7c6cff",
  },
  {
    index: "03",
    org: "Bách Hóa Bin Bin · MERN E-Commerce",
    role: "Full-Stack Web Developer",
    period: "2026",
    meta: "Giỏ hàng, thanh toán trực tuyến & trang quản trị Admin hoàn chỉnh",
    badge: "Dự án cá nhân",
    accent: "#f0b232",
  },
  {
    index: "04",
    org: "eng-space & Hotel Manager",
    role: "Backend / Full-Stack Builder",
    period: "2025 — 2026",
    meta: "Node.js/Express tách tầng Frontend-Backend & hệ thống Laravel PHP",
    badge: "Học thuật",
    accent: "#ff5d8f",
  },
];

export const PROJECTS: ProjectItem[] = [
  {
    id: "huong-que",
    name: "Hương Quê — Ẩm Thực Miền Tây",
    repoName: "DoAnTotNghiep",
    tagline: "Đồ án tốt nghiệp · Monorepo + Realtime KDS",
    description:
      "Nền tảng quản lý và đặt món chuyên biệt cho chuỗi ẩm thực miền Tây Nam Bộ, kết hợp trải nghiệm đặt món trực tuyến đậm nét sông nước Cửu Long cùng hệ thống vận hành bếp KDS realtime và quản trị toàn diện.",
    highlights: [
      "Kiến trúc TypeScript Monorepo tách bạch Client, Kitchen KDS và Admin",
      "Cập nhật trạng thái đơn hàng & màn hình bếp theo thời gian thực",
      "Triển khai production mượt mà trên Vercel kết hợp Supabase",
    ],
    tags: ["TypeScript", "Next.js", "Supabase", "Realtime KDS", "Monorepo"],
    githubUrl: "https://github.com/Bynta123/DoAnTotNghiep",
    liveUrl: "https://do-an-tot-nghiep-pearl.vercel.app",
    ogImage: "https://opengraph.githubassets.com/1/Bynta123/DoAnTotNghiep",
    accentFrom: "#2be6c8",
    accentTo: "#7c6cff",
    year: "2026",
    category: "Full-Stack",
    featured: true,
  },
  {
    id: "bach-hoa-bin-bin",
    name: "Bách Hóa Bin Bin",
    repoName: "BachHoaBinBin",
    tagline: "Thương mại điện tử tạp hóa · MERN Stack",
    description:
      "Ứng dụng mua sắm tạp hóa trực tuyến full-stack cho phép khách hàng duyệt danh mục, lọc sản phẩm, giỏ hàng, đặt giao tận nơi và thanh toán — đi kèm bảng điều khiển quản trị cho chủ cửa hàng.",
    highlights: [
      "Xây dựng trọn gói theo kiến trúc MongoDB, Express, React, Node.js",
      "Luồng đặt hàng, quản lý giỏ hàng & theo dõi đơn phía khách hàng",
      "Dashboard Admin quản lý kho hàng, danh mục và doanh thu",
    ],
    tags: ["React", "Node.js", "Express", "MongoDB", "MERN"],
    githubUrl: "https://github.com/Bynta123/BachHoaBinBin",
    ogImage: "https://opengraph.githubassets.com/1/Bynta123/BachHoaBinBin",
    accentFrom: "#f59e0b",
    accentTo: "#ff5d8f",
    year: "2026",
    category: "E-Commerce",
    featured: true,
  },
  {
    id: "thuc-tap-tuan-7",
    name: "Product Manager Pro",
    repoName: "thuc-tap-tuan-7",
    tagline: "Quản lý sản phẩm chuẩn doanh nghiệp · React + TS",
    description:
      "Ứng dụng quản lý sản phẩm hoàn chỉnh theo kiến trúc chuẩn doanh nghiệp với Nested Routing đa tầng, Breadcrumb động, tối ưu hiệu năng render và đóng gói Dockerfile sẵn sàng deploy.",
    highlights: [
      "Nested Routes nhiều cấp với react-router-dom & Breadcrumb tự động",
      "Quản lý API chặt chẽ bằng Axios & TypeScript strict typing",
      "Tối ưu hiệu năng & triển khai live demo trực tiếp trên Vercel",
    ],
    tags: ["React", "TypeScript", "Axios", "Router", "Docker"],
    githubUrl: "https://github.com/Bynta123/thuc-tap-tuan-7",
    liveUrl: "https://thuc-tap-tuan-7.vercel.app/products",
    ogImage: "https://opengraph.githubassets.com/1/Bynta123/thuc-tap-tuan-7",
    accentFrom: "#38bdf8",
    accentTo: "#6366f1",
    year: "2026",
    category: "Frontend",
    featured: true,
  },
  {
    id: "eng-space",
    name: "eng-space",
    repoName: "eng-space",
    tagline: "Ứng dụng học tập & tương tác · Full-stack",
    description:
      "Dự án web full-stack tách biệt hoàn toàn lớp Frontend và Backend — nơi rèn luyện thiết kế REST API, luồng xác thực và trải nghiệm giao diện liền mạch từ trình duyệt đến máy chủ.",
    highlights: [
      "Cấu trúc dự án tách rõ tầng Frontend & Backend dễ mở rộng",
      "Thiết kế API gọn gàng và xử lý trạng thái giao diện mượt mà",
      "Tối ưu responsive trên cả máy tính và thiết bị di động",
    ],
    tags: ["JavaScript", "Frontend", "Backend", "REST API"],
    githubUrl: "https://github.com/Bynta123/eng-space",
    ogImage:
      "https://opengraph.githubassets.com/58a598b6073c27ed92a31ad9c797070865368804897c55908c3be84f60db5e4b/Bynta123/eng-space",
    accentFrom: "#a855f7",
    accentTo: "#ec4899",
    year: "2026",
    category: "Full-Stack",
  },
  {
    id: "hotel-manager",
    name: "Hotel Manager",
    repoName: "Hoter_manager",
    tagline: "Hệ thống quản lý khách sạn · Laravel PHP",
    description:
      "Hệ thống quản lý đặt phòng, khách lưu trú và vận hành khách sạn được xây dựng trên nền tảng Laravel MVC với Blade template và cơ sở dữ liệu quan hệ chặt chẽ.",
    highlights: [
      "Áp dụng kiến trúc MVC chuẩn mực của Laravel & Blade template",
      "Quản lý danh sách phòng, lịch đặt và trạng thái check-in/out",
      "Phân tách rõ luồng quản trị và giao diện cho khách hàng",
    ],
    tags: ["Laravel", "PHP", "Blade", "MVC", "SQL"],
    githubUrl: "https://github.com/Bynta123/Hoter_manager",
    ogImage: "https://opengraph.githubassets.com/1/Bynta123/Hoter_manager",
    accentFrom: "#fb7185",
    accentTo: "#f97316",
    year: "2026",
    category: "Backend",
  },
  {
    id: "da-lap-trinh-web-2",
    name: "Đồ Án Lập Trình Web 2",
    repoName: "DALapTrinhWeb2",
    tagline: "Đồ án học phần NTTU · Bootstrap 5 & Express",
    description:
      "Đồ án học phần Lập Trình Web 2 tại Đại học Nguyễn Tất Thành, kết hợp giao diện hiện đại với Bootstrap 5, JavaScript thuần cùng máy chủ Node.js + Express.",
    highlights: [
      "Hoàn thiện trọn vẹn các yêu cầu học phần Lập Trình Web 2 tại NTTU",
      "Kết hợp giao diện Bootstrap 5 responsive và backend Express",
      "Nền tảng vững chắc cho các dự án full-stack quy mô lớn hơn",
    ],
    tags: ["HTML/CSS", "JavaScript", "Bootstrap 5", "Node.js", "Express"],
    githubUrl: "https://github.com/Bynta123/DALapTrinhWeb2",
    ogImage:
      "https://opengraph.githubassets.com/a46b64e57ce9ac0a13c711d715a7f698c0517921e91b3c2b4ab08a45641d49fd/Bynta123/DALapTrinhWeb2",
    accentFrom: "#34d399",
    accentTo: "#0ea5e9",
    year: "2025",
    category: "Academic",
  },
];

export const SKILL_GROUPS: SkillGroup[] = [
  {
    label: "Ngôn ngữ & Giao diện",
    items: [
      { name: "HTML5", color: "#E44D26", iconSlug: "html5" },
      { name: "CSS3", color: "#2965F1", customIcon: "css" },
      { name: "JavaScript", color: "#F0DB4F", iconSlug: "javascript" },
      { name: "TypeScript", color: "#3178C6", iconSlug: "typescript" },
      { name: "React", color: "#61DAFB", customIcon: "react" },
      { name: "Next.js", color: "#FFFFFF", iconSlug: "nextdotjs" },
      { name: "Tailwind CSS", color: "#38BDF8", iconSlug: "tailwindcss" },
    ],
  },
  {
    label: "Backend, Dữ liệu & Cloud",
    items: [
      { name: "Node.js", color: "#68A063", iconSlug: "nodedotjs" },
      { name: "Express", color: "#A1A1AA", iconSlug: "express" },
      { name: "Laravel", color: "#FF2D20", iconSlug: "laravel" },
      { name: "MongoDB", color: "#47A248", iconSlug: "mongodb" },
      { name: "PostgreSQL", color: "#4169E1", iconSlug: "postgresql" },
      { name: "Supabase", color: "#3ECF8E", iconSlug: "supabase" },
      { name: "Vercel", color: "#FFFFFF", iconSlug: "vercel" },
    ],
  },
  {
    label: "Chuyển động & Phong cách làm việc",
    items: [
      { name: "Framer Motion", color: "#FF5D8F", iconSlug: "framer" },
      { name: "Anime.js v5", color: "#FF4B4B", customIcon: "animejs" },
      { name: "WebGL GLSL", color: "#F97316", customIcon: "webgl" },
      { name: "GSAP Motion", color: "#88CE02", iconSlug: "greensock" },
      { name: "AI Vibe Code", color: "#7c6cff", customIcon: "ai" },
    ],
  },
];

// Real tracks pulled directly from Tiến Đạt's public Spotify playlist "chill chill" (133 tracks)
export const SPOTIFY_TOP_TRACKS: SpotifyTrackItem[] = [
  {
    id: "0XQCWMgEXKW3RrSTkRRchX",
    title: "Truyện Tranh",
    artist: "B Ray",
    tag: "On Repeat",
    accent: "#1ED760",
    cover: "/images/tracks/0XQCWMgEXKW3RrSTkRRchX.webp",
    spotifyUrl: "https://open.spotify.com/track/0XQCWMgEXKW3RrSTkRRchX",
  },
  {
    id: "7bFFUPBiF15n8m8RziqS4o",
    title: "dự báo thời tiết hôm nay mưa",
    artist: "GREY D",
    tag: "Chill Vibe",
    accent: "#38bdf8",
    cover: "/images/tracks/7bFFUPBiF15n8m8RziqS4o.webp",
    spotifyUrl: "https://open.spotify.com/track/7bFFUPBiF15n8m8RziqS4o",
  },
  {
    id: "6J7yTkpFy3pz6y4zEewJ5I",
    title: "3 Lần Phải Khóc",
    artist: "B Ray",
    tag: "Favorite",
    accent: "#a78bfa",
    cover: "/images/tracks/6J7yTkpFy3pz6y4zEewJ5I.webp",
    spotifyUrl: "https://open.spotify.com/track/6J7yTkpFy3pz6y4zEewJ5I",
  },
  {
    id: "6ELX356o21U28T73ZxruUj",
    title: "Tìm Em (feat. Bảo Anh)",
    artist: "Hngle, Bảo Anh",
    tag: "Late Night",
    accent: "#fb7185",
    cover: "/images/tracks/6ELX356o21U28T73ZxruUj.webp",
    spotifyUrl: "https://open.spotify.com/track/6ELX356o21U28T73ZxruUj",
  },
  {
    id: "3CyGK8BeJ5iCunpzvHyINs",
    title: "Anh Luôn Như Vậy",
    artist: "B Ray",
    tag: "Top Pick",
    accent: "#2be6c8",
    cover: "/images/tracks/3CyGK8BeJ5iCunpzvHyINs.webp",
    spotifyUrl: "https://open.spotify.com/track/3CyGK8BeJ5iCunpzvHyINs",
  },
  {
    id: "3XRvVlOBvClOq1KpI50uKC",
    title: "giữ lấy làm gì",
    artist: "MONSTAR",
    tag: "Acoustic",
    accent: "#f59e0b",
    cover: "/images/tracks/3XRvVlOBvClOq1KpI50uKC.webp",
    spotifyUrl: "https://open.spotify.com/track/3XRvVlOBvClOq1KpI50uKC",
  },
  {
    id: "3KR1JFRwYzha78aE9SpX3a",
    title: "Im Doing Fine",
    artist: "Marino, Promoting Sounds",
    tag: "Coding Flow",
    accent: "#60a5fa",
    cover: "/images/tracks/3KR1JFRwYzha78aE9SpX3a.webp",
    spotifyUrl: "https://open.spotify.com/track/3KR1JFRwYzha78aE9SpX3a",
  },
  {
    id: "3GB4HXnN9unbC4SqxSF3dW",
    title: "' NHỨC TIỀM THỨC |",
    artist: "Hà An Huy",
    tag: "Mood",
    accent: "#c084fc",
    cover: "/images/tracks/3GB4HXnN9unbC4SqxSF3dW.webp",
    spotifyUrl: "https://open.spotify.com/track/3GB4HXnN9unbC4SqxSF3dW",
  },
];

export const SPOTIFY_RECENT_ARTISTS = [
  "B Ray",
  "GREY D",
  "Thịnh Suy",
  "Obito",
  "Đạt G",
  "Marino",
  "MONO",
  "buitruonglinh",
  "RPT MCK",
  "Hngle",
  "MONSTAR",
  "Hà An Huy",
  "The Weeknd",
  "Vũ.",
  "T.R.I",
  "Dangrangto",
  "Hà Anh Tuấn",
];

export const PLAYLIST: TrackItem[] = [
  {
    title: "Ta Có Nên",
    artist: "Bray (B Ray) · Prod. Jurrivh",
    videoId: "v_gttlXZTVI",
    spine: "linear-gradient(180deg, #7c6cff, #5842e0)",
  },
  {
    title: "Ngồi Nghe Em Khóc",
    artist: "DatG",
    videoId: "xJ1uMrL9Rwo",
    spine: "linear-gradient(180deg, #2be6c8, #159e8a)",
  },
  {
    title: "Vì Điều Gì?",
    artist: "Thịnh Suy",
    videoId: "BedCo7KEjWU",
    spine: "linear-gradient(180deg, #ff5d8f, #d13a68)",
  },
  {
    title: "Im Doing Fine",
    artist: "Marino",
    videoId: "MoU2rJ29CzY",
    spine: "linear-gradient(180deg, #f0b232, #c98a12)",
  },
];

export const HOBBIES = [
  {
    label: "Chơi bóng chuyền",
    desc: "Đập bóng, bật nhảy & phối hợp ăn ý cùng đồng đội mỗi chiều.",
    tag: "THỂ THAO",
    color: "#f59e0b",
    gradient: "from-amber-500/20 via-orange-500/10 to-transparent",
    borderHover: "hover:border-amber-400/50",
    iconImage: "/images/hobbies/volleyball.webp",
  },
  {
    label: "Coi phim",
    desc: "Mê góc quay điện ảnh, màu phim sâu & những cú chuyển cảnh mượt.",
    tag: "ĐIỆN ẢNH",
    color: "#ff5d8f",
    gradient: "from-rose-500/20 via-pink-500/10 to-transparent",
    borderHover: "hover:border-rose-400/50",
    iconImage: "/images/hobbies/film.webp",
  },
  {
    label: "Đọc sách",
    desc: "Nạp thêm góc nhìn mới, tư duy sản phẩm & sự tĩnh lặng giữa ngày.",
    tag: "TƯ DUY",
    color: "#2be6c8",
    gradient: "from-teal-400/20 via-cyan-500/10 to-transparent",
    borderHover: "hover:border-teal-400/50",
    iconImage: "/images/hobbies/book.webp",
  },
  {
    label: "Nghe nhạc",
    desc: "Luôn đồng hành trong mọi phiên code đêm với playlist chill chill.",
    tag: "SPOTIFY",
    color: "#1ED760",
    gradient: "from-emerald-500/20 via-green-500/10 to-transparent",
    borderHover: "hover:border-emerald-400/50",
    iconImage: "/images/hobbies/music.webp",
  },
];
