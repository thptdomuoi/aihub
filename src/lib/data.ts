import { GraduationCap, Calendar, Users, Newspaper, Landmark, User, Mail, Phone, Building, Briefcase, BookOpenCheck } from "lucide-react";
import type { LucideIcon } from "lucide-react";

export type Role = "student" | "teacher" | "parent" | "all";

export interface DashboardCard {
  title: string;
  description: string;
  icon: LucideIcon;
  roles: Role[];
  href: string;
}

export const DASHBOARD_CARDS: DashboardCard[] = [
  {
    title: "Lịch học",
    description: "Xem lịch học và thời khóa biểu của bạn.",
    icon: Calendar,
    roles: ["student"],
    href: "#",
  },
  {
    title: "Bảng điểm",
    description: "Kiểm tra điểm số và kết quả học tập.",
    icon: GraduationCap,
    roles: ["student", "parent"],
    href: "/grades",
  },
  {
    title: "Lịch giảng dạy",
    description: "Xem lịch dạy và các lớp phụ trách.",
    icon: Calendar,
    roles: ["teacher"],
    href: "#",
  },
  {
    title: "Quản lý lớp học",
    description: "Công cụ quản lý thông tin học sinh và điểm số.",
    icon: Users,
    roles: ["teacher"],
    href: "#",
  },
  {
    title: "Thông báo từ nhà trường",
    description: "Cập nhật các thông báo quan trọng cho phụ huynh.",
    icon: Newspaper,
    roles: ["parent"],
    href: "/news",
  },
  {
    title: "Liên lạc với giáo viên",
    description: "Thông tin liên hệ của giáo viên chủ nhiệm và bộ môn.",
    icon: Users,
    roles: ["parent"],
    href: "/staff-directory",
  },
  {
    title: "Tin tức & Sự kiện",
    description: "Cập nhật các tin tức và sự kiện mới nhất từ nhà trường.",
    icon: Newspaper,
    roles: ["all"],
    href: "/news",
  },
  {
    title: "Danh bạ giáo viên",
    description: "Tìm kiếm thông tin liên lạc của giáo viên và nhân viên.",
    icon: Users,
    roles: ["all"],
    href: "/staff-directory",
  },
  {
    title: "Giới thiệu về trường",
    description: "Tìm hiểu thêm về lịch sử và cơ sở vật chất của THPT Đỗ Mười.",
    icon: Landmark,
    roles: ["all"],
    href: "#",
  },
];

export interface NewsArticle {
  id: string;
  title: string;
  date: string;
  excerpt: string;
  imageUrl: string;
  imageHint: string;
}

export const NEWS_ARTICLES: NewsArticle[] = [
  {
    id: "news-1",
    title: "Hội thi Khoa học Kỹ thuật cấp trường năm học 2024-2025",
    date: "2024-10-15",
    excerpt: "Học sinh toàn trường đã tham gia sôi nổi với nhiều dự án sáng tạo, thể hiện tinh thần học hỏi và nghiên cứu khoa học.",
    imageUrl: "https://picsum.photos/seed/101/600/400",
    imageHint: "students science",
  },
  {
    id: "news-2",
    title: "Trường THPT Đỗ Mười khang trang trước thềm năm học mới",
    date: "2024-08-20",
    excerpt: "Cơ sở vật chất được nâng cấp, sẵn sàng chào đón các em học sinh trong năm học mới với môi trường học tập tốt nhất.",
    imageUrl: "https://picsum.photos/seed/102/600/400",
    imageHint: "school building",
  },
  {
    id: "news-3",
    title: "Ngày hội đọc sách - Lan tỏa văn hóa đọc trong học sinh",
    date: "2024-09-25",
    excerpt: "Thư viện trường đã tổ chức thành công ngày hội đọc sách, thu hút hàng trăm học sinh tham gia và trao đổi sách.",
    imageUrl: "https://picsum.photos/seed/103/600/400",
    imageHint: "students library",
  },
];

export interface SchoolEvent {
  id: string;
  title: string;
  date: string;
  time: string;
  location: string;
  description: string;
  imageUrl: string;
  imageHint: string;
}

export const SCHOOL_EVENTS: SchoolEvent[] = [
  {
    id: "event-1",
    title: "Lễ Khai giảng năm học 2024-2025",
    date: "2024-09-05",
    time: "7:30 AM",
    location: "Sân trường THPT Đỗ Mười",
    description: "Buổi lễ trang trọng chào đón năm học mới với sự tham gia của toàn thể giáo viên, học sinh và quý vị đại biểu.",
    imageUrl: "https://picsum.photos/seed/201/600/400",
    imageHint: "school ceremony",
  },
  {
    id: "event-2",
    title: "Hội thao chào mừng ngày Nhà giáo Việt Nam 20/11",
    date: "2024-11-18",
    time: "8:00 AM - 5:00 PM",
    location: "Sân vận động trường",
    description: "Các hoạt động thể thao, văn nghệ sôi nổi nhằm tri ân các thầy cô giáo.",
    imageUrl: "https://picsum.photos/seed/202/600/400",
    imageHint: "school sports",
  },
  {
    id: "event-3",
    title: "Đêm nhạc hội 'Giai điệu tuổi hồng'",
    date: "2025-03-26",
    time: "7:00 PM",
    location: "Hội trường lớn",
    description: "Chương trình văn nghệ đặc sắc do các câu lạc bộ của trường biểu diễn, chào mừng ngày thành lập Đoàn.",
    imageUrl: "https://picsum.photos/seed/203/600/400",
    imageHint: "music performance",
  },
];

export interface StaffMember {
  id: string;
  name: string;
  role: string;
  department: string;
  email: string;
  phone: string;
  imageUrl: string;
  imageHint: string;
  icon: LucideIcon;
}

export const STAFF_MEMBERS: StaffMember[] = [
  {
    id: "staff-1",
    name: "Nguyễn Thị Mai",
    role: "Giáo viên",
    department: "Toán",
    email: "mai.nguyen@domuoi.edu.vn",
    phone: "090-123-4567",
    imageUrl: "https://picsum.photos/seed/301/200/200",
    imageHint: "teacher portrait",
    icon: User,
  },
  {
    id: "staff-2",
    name: "Trần Văn Hùng",
    role: "Hiệu trưởng",
    department: "Ban Giám hiệu",
    email: "hung.tran@domuoi.edu.vn",
    phone: "091-234-5678",
    imageUrl: "https://picsum.photos/seed/305/200/200",
    imageHint: "principal portrait",
    icon: Briefcase,
  },
  {
    id: "staff-3",
    name: "Lê Thị Thu Hà",
    role: "Giáo viên",
    department: "Văn",
    email: "ha.le@domuoi.edu.vn",
    phone: "092-345-6789",
    imageUrl: "https://picsum.photos/seed/307/200/200",
    imageHint: "teacher portrait",
    icon: User,
  },
  {
    id: "staff-4",
    name: "Phạm Minh Đức",
    role: "Giáo viên",
    department: "Lý",
    email: "duc.pham@domuoi.edu.vn",
    phone: "093-456-7890",
    imageUrl: "https://picsum.photos/seed/302/200/200",
    imageHint: "teacher portrait",
    icon: User,
  },
  {
    id: "staff-5",
    name: "Hoàng Thị Lan Anh",
    role: "Phó Hiệu trưởng",
    department: "Ban Giám hiệu",
    email: "lananh.hoang@domuoi.edu.vn",
    phone: "094-567-8901",
    imageUrl: "https://picsum.photos/seed/304/200/200",
    imageHint: "administrator portrait",
    icon: Briefcase,
  },
   {
    id: "staff-6",
    name: "Vũ Tiến Mạnh",
    role: "Giáo viên",
    department: "Thể dục",
    email: "manh.vu@domuoi.edu.vn",
    phone: "095-678-9012",
    imageUrl: "https://picsum.photos/seed/306/200/200",
    imageHint: "teacher portrait",
    icon: User,
  },
   {
    id: "staff-7",
    name: "Đặng Thu Thủy",
    role: "Thư ký",
    department: "Văn phòng",
    email: "thuy.dang@domuoi.edu.vn",
    phone: "096-789-0123",
    imageUrl: "https://picsum.photos/seed/303/200/200",
    imageHint: "staff portrait",
    icon: BookOpenCheck,
  },
];

export interface StudentGrade {
  subject: string;
  midterm: number;
  final: number;
  average: number;
}

export const STUDENT_GRADES: StudentGrade[] = [
  { subject: 'Toán', midterm: 8.5, final: 9.0, average: 8.8 },
  { subject: 'Ngữ văn', midterm: 7.0, final: 8.0, average: 7.5 },
  { subject: 'Tiếng Anh', midterm: 9.0, final: 9.5, average: 9.3 },
  { subject: 'Vật lý', midterm: 8.0, final: 7.5, average: 7.8 },
  { subject: 'Hóa học', midterm: 7.5, final: 8.5, average: 8.0 },
  { subject: 'Sinh học', midterm: 8.0, final: 9.0, average: 8.5 },
  { subject: 'Lịch sử', midterm: 9.0, final: 8.5, average: 8.8 },
  { subject: 'Địa lý', midterm: 8.5, final: 8.0, average: 8.3 },
  { subject: 'Giáo dục công dân', midterm: 9.5, final: 9.0, average: 9.3 },
  { subject: 'Thể dục', midterm: 8.0, final: 9.0, average: 8.5 },
];
