"use client";

import { useState } from "react";
import { DASHBOARD_CARDS, Role } from "@/lib/data";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";

export default function Dashboard() {
  const [role, setRole] = useState<Role>("student");

  const filteredCards = DASHBOARD_CARDS.filter(
    (card) => card.roles.includes(role) || card.roles.includes("all")
  );

  return (
    <div className="space-y-8">
      <div className="text-center">
        <h1 className="text-3xl font-bold font-headline tracking-tight sm:text-4xl">
          Chào mừng đến với Đỗ Mười Hub
        </h1>
        <p className="mt-2 text-lg text-muted-foreground">
          Cổng thông tin dành cho bạn. Hãy chọn vai trò của mình để xem thông tin cá nhân hóa.
        </p>
      </div>

      <div className="flex justify-center">
        <Tabs
          defaultValue="student"
          onValueChange={(value) => setRole(value as Role)}
          className="w-auto"
        >
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="student">Học sinh</TabsTrigger>
            <TabsTrigger value="teacher">Giáo viên</TabsTrigger>
            <TabsTrigger value="parent">Phụ huynh</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence>
          {filteredCards.map((card, index) => (
            <motion.div
              key={`${role}-${card.title}`}
              layout
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.3, delay: index * 0.05 }}
              className="h-full"
            >
              <Link href={card.href} className="h-full block">
                <Card className="h-full transform transition-all duration-300 hover:shadow-xl hover:-translate-y-1">
                  <CardHeader className="flex flex-row items-center gap-4">
                    <div className="bg-primary/10 p-3 rounded-lg">
                      <card.icon className="h-8 w-8 text-primary" />
                    </div>
                    <div>
                      <CardTitle className="font-headline text-lg">{card.title}</CardTitle>
                      <CardDescription>{card.description}</CardDescription>
                    </div>
                  </CardHeader>
                </Card>
              </Link>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
