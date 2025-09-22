"use client";

import { useState } from "react";
import { DASHBOARD_CARDS, Role } from "@/lib/data";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { ArrowRight, Bot, Calendar, GraduationCap, List, Newspaper, Users, Landmark, BookOpenCheck, type LucideIcon } from "lucide-react";

// Map icon names (strings) to actual components
const iconComponents: { [key: string]: LucideIcon } = {
  Bot,
  Calendar,
  GraduationCap,
  List,
  Newspaper,
  Users,
  Landmark,
  BookOpenCheck
};

export default function Dashboard() {
  const [role, setRole] = useState<Role>("student");

  const filteredCards = DASHBOARD_CARDS.filter(
    (card) => card.roles.includes(role) || card.roles.includes("all")
  );

  return (
    <div className="space-y-8">
      <div className="text-center space-y-6">
        <h1 className="text-3xl font-bold font-headline tracking-tight sm:text-4xl md:text-5xl">
          Chào mừng đến với Đỗ Mười Hub
        </h1>
        <div className="flex justify-center">
            <Tabs
            defaultValue="student"
            onValueChange={(value) => setRole(value as Role)}
            className="w-auto"
            >
            <TabsList className="grid w-full grid-cols-3 bg-primary/10 p-1.5 h-12 rounded-full">
                <TabsTrigger value="student" className="rounded-full !text-base data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">Học sinh</TabsTrigger>
                <TabsTrigger value="teacher" className="rounded-full !text-base data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">Giáo viên</TabsTrigger>
                <TabsTrigger value="parent" className="rounded-full !text-base data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">Phụ huynh</TabsTrigger>
            </TabsList>
            </Tabs>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence>
          {filteredCards.map((card, index) => {
            const Icon = iconComponents[card.iconName];
            return (
              <motion.div
                key={`${role}-${card.title}`}
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.3, delay: index * 0.05 }}
                className="h-full"
              >
                <Link href={card.href} className="h-full block group">
                  <Card className="h-full flex flex-col justify-between overflow-hidden transform transition-all duration-300 hover:shadow-xl hover:-translate-y-1">
                    <CardHeader>
                      <div className="mb-4 bg-primary/10 text-primary p-3 rounded-lg w-fit">
                        {Icon && <Icon className="h-8 w-8" />}
                      </div>
                      <CardTitle className="font-headline text-xl">{card.title}</CardTitle>
                      <CardDescription>{card.description}</CardDescription>
                    </CardHeader>
                     <div className="p-6 pt-0 flex justify-end">
                        <ArrowRight className="h-6 w-6 text-muted-foreground transition-transform duration-300 group-hover:text-primary group-hover:translate-x-1" />
                    </div>
                  </Card>
                </Link>
              </motion.div>
            )
          })}
        </AnimatePresence>
      </div>
    </div>
  );
}
