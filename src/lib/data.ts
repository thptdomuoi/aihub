import type { LucideIcon } from "lucide-react";

export type Role = "student" | "teacher" | "parent" | "all";

export interface DashboardCard {
  title: string;
  description: string;
  iconName: string; // Changed from icon: LucideIcon
  roles: Role[];
  href: string;
}

export const DASHBOARD_CARDS: DashboardCard[] = [
  {
    title: "Trợ lý AI",
    description: "Đặt câu hỏi và nhận câu trả lời về trường học.",
    iconName: "Bot",
    roles: ["all"],
    href: "/chatbot",
  },
  {
    title: "Lịch học",
    description: "Xem lịch học và thời khóa biểu của bạn.",
    iconName: "Calendar",
    roles: ["student"],
    href: "#",
  },
  {
    title: "Bảng điểm",
    description: "Kiểm tra điểm số và kết quả học tập.",
    iconName: "GraduationCap",
    roles: ["student", "parent"],
    href: "/grades",
  },
  {
    title: "Lịch giảng dạy",
    description: "Xem lịch dạy và các lớp phụ trách.",
    iconName: "Calendar",
    roles: ["teacher"],
    href: "/teaching-schedule",
  },
  {
    title: "Quản lý lớp học",
    description: "Công cụ quản lý thông tin học sinh và điểm số.",
    iconName: "List",
    roles: ["teacher"],
    href: "/class-management",
  },
  {
    title: "Thông báo từ nhà trường",
    description: "Cập nhật các thông báo quan trọng cho phụ huynh.",
    iconName: "Newspaper",
    roles: ["parent"],
    href: "/news",
  },
  {
    title: "Liên lạc với giáo viên",
    description: "Thông tin liên hệ của giáo viên chủ nhiệm và bộ môn.",
    iconName: "Users",
    roles: ["parent"],
    href: "/staff-directory",
  },
  {
    title: "Tin tức & Sự kiện",
    description: "Cập nhật các tin tức và sự kiện mới nhất từ nhà trường.",
    iconName: "Newspaper",
    roles: ["all"],
    href: "/news",
  },
  {
    title: "Danh bạ giáo viên",
    description: "Tìm kiếm thông tin liên lạc của giáo viên và nhân viên.",
    iconName: "Users",
    roles: ["all"],
    href: "/staff-directory",
  },
  {
    title: "Giới thiệu về trường",
    description: "Tìm hiểu thêm về lịch sử và cơ sở vật chất của THPT Đỗ Mười.",
    iconName: "Landmark",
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
  iconName: string; // Changed from icon: LucideIcon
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
    iconName: "User",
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
    iconName: "Briefcase",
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
    iconName: "User",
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
    iconName: "User",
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
    iconName: "Briefcase",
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
    iconName: "User",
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
    iconName: "BookOpenCheck",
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

export interface StudentInClass {
  id: string;
  name: string;
  gender: 'Nam' | 'Nữ';
  dob: string;
  averageScore: number;
  conduct: 'Tốt' | 'Khá' | 'Trung bình';
}

export interface ClassData {
  id: string;
  name: string;
  teacher: string;
  totalStudents: number;
  students: StudentInClass[];
}

export const CLASSES_DATA: ClassData[] = [
  {
    id: 'class-12a1',
    name: '12A1',
    teacher: 'Nguyễn Thị Mai',
    totalStudents: 35,
    students: [
      { id: 'hs-1', name: 'Nguyễn Văn A', gender: 'Nam', dob: '2007-01-15', averageScore: 8.8, conduct: 'Tốt' },
      { id: 'hs-2', name: 'Trần Thị B', gender: 'Nữ', dob: '2007-03-22', averageScore: 9.1, conduct: 'Tốt' },
      { id: 'hs-3', name: 'Lê Văn C', gender: 'Nam', dob: '2007-05-10', averageScore: 7.5, conduct: 'Khá' },
      { id: 'hs-4', name: 'Phạm Thị D', gender: 'Nữ', dob: '2007-02-18', averageScore: 8.2, conduct: 'Tốt' },
      { id: 'hs-5', name: 'Hoàng Văn E', gender: 'Nam', dob: '2007-08-30', averageScore: 6.9, conduct: 'Trung bình' },
    ]
  },
  {
    id: 'class-11b2',
    name: '11B2',
    teacher: 'Lê Thị Thu Hà',
    totalStudents: 40,
    students: [
      { id: 'hs-6', name: 'Đỗ Thị F', gender: 'Nữ', dob: '2008-04-11', averageScore: 8.5, conduct: 'Tốt' },
      { id: 'hs-7', name: 'Vũ Văn G', gender: 'Nam', dob: '2008-06-25', averageScore: 7.8, conduct: 'Khá' },
    ]
  },
  {
    id: 'class-10c3',
    name: '10C3',
    teacher: 'Phạm Minh Đức',
    totalStudents: 38,
    students: [
       { id: 'hs-8', name: 'Ngô Văn H', gender: 'Nam', dob: '2009-10-01', averageScore: 9.0, conduct: 'Tốt' },
    ]
  }
];

export interface ScheduleItem {
  time: string;
  class: string;
  subject: string;
  room: string;
}

export interface TeachingSchedule {
  [day: string]: ScheduleItem[];
}

export const TEACHING_SCHEDULE: TeachingSchedule = {
  "Thứ 2": [
    { time: "7:15 - 8:00", class: "12A1", subject: "Toán", room: "A101" },
    { time: "8:05 - 8:50", class: "12A1", subject: "Toán", room: "A101" },
    { time: "10:00 - 10:45", class: "11B2", subject: "Văn", room: "B203" },
  ],
  "Thứ 3": [
    { time: "9:05 - 9:50", class: "10C3", subject: "Lý", room: "C301" },
    { time: "10:00 - 10:45", class: "10C3", subject: "Lý", room: "C301" },
  ],
  "Thứ 4": [
    { time: "7:15 - 8:00", class: "12A1", subject: "Toán", room: "A101" },
    { time: "10:00 - 10:45", class: "11B2", subject: "Văn", room: "B203" },
  ],
  "Thứ 5": [
    { time: "8:05 - 8:50", class: "10C3", subject: "Lý", room: "C301" },
  ],
  "Thứ 6": [
    { time: "7:15 - 8:00", class: "12A1", subject: "Toán", room: "A101" },
    { time: "8:05 - 8:50", class: "11B2", subject: "Văn", room: "B203" },
    { time: "9:05 - 9:50", class: "11B2", subject: "Văn", room: "B203" },
  ],
  "Thứ 7": [],
};
