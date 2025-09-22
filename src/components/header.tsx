'use client';

import Link from 'next/link';
import { Logo } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { Home, Newspaper, Calendar, Users, GraduationCap, List, BookCopy, Bot, Menu, ArrowLeft } from 'lucide-react';
import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from "@/components/ui/sheet"
import { useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';

export default function Header() {
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const isHomePage = pathname === '/';

  const navLinks = [
    { href: "/", icon: Home, label: "Trang chủ" },
    { href: "/chatbot", icon: Bot, label: "Trợ lý AI" },
    { href: "/grades", icon: GraduationCap, label: "Bảng điểm" },
    { href: "/teaching-schedule", icon: BookCopy, label: "Lịch giảng dạy" },
    { href: "/class-management", icon: List, label: "Quản lý lớp" },
    { href: "/news", icon: Newspaper, label: "Tin tức" },
    { href: "/events", icon: Calendar, label: "Sự kiện" },
    { href: "/staff-directory", icon: Users, label: "Danh bạ" },
  ];

  const HeaderLogo = () => (
    <Link href="/" className="flex items-center space-x-2 transition-transform hover:scale-105">
      <Logo className="h-8 w-8 text-primary" />
      <span className="font-bold text-xl font-headline tracking-tight">
        Đỗ Mười Hub
      </span>
    </Link>
  );
  
  const BackButton = () => (
     <Button variant="ghost" onClick={() => router.back()} className="mr-2 -ml-2">
      <ArrowLeft className="mr-2 h-5 w-5" />
      <span className="hidden sm:inline">Quay lại</span>
    </Button>
  );


  return (
    <header className="sticky top-0 z-40 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between">
        <div className="flex items-center">
          {!isHomePage && <div className='hidden md:block'><BackButton /></div> }
          <HeaderLogo/>
        </div>
        
        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center space-x-1 lg:space-x-2">
          {navLinks.map(link => (
             <Button variant="ghost" asChild key={link.href}>
                <Link href={link.href}><link.icon className="mr-2 h-4 w-4"/>{link.label}</Link>
            </Button>
          ))}
        </nav>

        {/* Mobile Navigation */}
        <div className="md:hidden">
           <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon">
                <Menu className="h-6 w-6" />
                <span className="sr-only">Mở menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="left">
              <div className="flex flex-col space-y-2 mt-8">
                 <Link href="/" className="flex items-center space-x-2 mb-4" onClick={() => setIsSheetOpen(false)}>
                    <Logo className="h-8 w-8 text-primary" />
                    <span className="font-bold text-xl font-headline tracking-tight">
                      Đỗ Mười Hub
                    </span>
                  </Link>
                {navLinks.map(link => (
                  <Button variant="ghost" asChild key={link.href} className="justify-start text-lg py-6">
                    <Link href={link.href} onClick={() => setIsSheetOpen(false)}>
                      <link.icon className="mr-3 h-5 w-5" />
                      {link.label}
                    </Link>
                  </Button>
                ))}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
