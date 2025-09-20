import Link from 'next/link';
import { Logo } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { Home, Newspaper, Calendar, Users, GraduationCap, List, BookCopy, Bot } from 'lucide-react';

export default function Header() {
  return (
    <header className="sticky top-0 z-40 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between">
        <Link href="/" className="flex items-center space-x-2 transition-transform hover:scale-105">
          <Logo className="h-8 w-8 text-primary" />
          <span className="font-bold text-xl font-headline tracking-tight">
            Đỗ Mười Hub
          </span>
        </Link>
        <nav className="hidden md:flex items-center space-x-1 lg:space-x-2">
            <Button variant="ghost" asChild>
                <Link href="/"><Home/>Trang chủ</Link>
            </Button>
             <Button variant="ghost" asChild>
                <Link href="/chatbot"><Bot/>Trợ lý AI</Link>
            </Button>
             <Button variant="ghost" asChild>
                <Link href="/grades"><GraduationCap/>Bảng điểm</Link>
            </Button>
            <Button variant="ghost" asChild>
                <Link href="/teaching-schedule"><BookCopy/>Lịch giảng dạy</Link>
            </Button>
            <Button variant="ghost" asChild>
                <Link href="/class-management"><List/>Quản lý lớp</Link>
            </Button>
            <Button variant="ghost" asChild>
                <Link href="/news"><Newspaper/>Tin tức</Link>
            </Button>
            <Button variant="ghost" asChild>
                <Link href="/events"><Calendar/>Sự kiện</Link>
            </Button>
            <Button variant="ghost" asChild>
                <Link href="/staff-directory"><Users/>Danh bạ</Link>
            </Button>
        </nav>
      </div>
    </header>
  );
}
