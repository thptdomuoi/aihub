"use client";

import { useState, useRef, useEffect, useTransition } from "react";
import { useRouter } from "next/navigation";
import { aiChatbotNavigation } from "@/ai/flows/ai-chatbot-navigation";
import { answerSchoolQuestion } from "@/ai/flows/ai-chatbot-school-questions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetFooter,
  SheetDescription,
} from "@/components/ui/sheet";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useToast } from "@/hooks/use-toast";
import { MessageSquare, Send, User, Bot, Loader2 } from "lucide-react";
import { Logo } from "./icons";

type Message = {
  role: "user" | "ai" | "loading";
  content: string;
};

export default function Chatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isPending, startTransition] = useTransition();
  const router = useRouter();
  const { toast } = useToast();
  const scrollAreaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTo({
        top: scrollAreaRef.current.scrollHeight,
        behavior: "smooth",
      });
    }
  }, [messages]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!input.trim() || isPending) return;

    const userMessage: Message = { role: "user", content: input };
    setMessages((prev) => [...prev, userMessage, { role: "loading", content: "" }]);
    setInput("");

    startTransition(async () => {
      try {
        const navResult = await aiChatbotNavigation({ query: userMessage.content });

        if (navResult.navigationResult && navResult.navigationResult !== "unknown") {
          const path = navResult.navigationResult;
          setMessages((prev) => prev.slice(0, -1)); // Remove loading
          toast({
            title: "Đang điều hướng...",
            description: `Chuyển bạn đến trang ${path}`,
          });
          router.push(path);
          setIsOpen(false);
          setMessages([]);
        } else {
          const qaResult = await answerSchoolQuestion({ question: userMessage.content });
          const aiMessage: Message = { role: "ai", content: qaResult.answer };
          setMessages((prev) => [...prev.slice(0, -1), aiMessage]);
        }
      } catch (error) {
        console.error("AI Chatbot Error:", error);
        toast({
          variant: "destructive",
          title: "Lỗi! Đã có sự cố xảy ra.",
          description: "Không thể nhận phản hồi từ AI. Vui lòng thử lại.",
        });
        setMessages((prev) => prev.slice(0, -1)); // Remove loading
      }
    });
  };

  return (
    <>
      <Button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 h-16 w-16 rounded-full shadow-lg"
        aria-label="Open AI Chatbot"
      >
        <MessageSquare size={32} />
      </Button>

      <Sheet open={isOpen} onOpenChange={setIsOpen}>
        <SheetContent className="flex flex-col">
          <SheetHeader>
            <SheetTitle className="font-headline flex items-center gap-2 text-xl">
              <Bot />
              Trợ lý AI Đỗ Mười Hub
            </SheetTitle>
            <SheetDescription>
              Tôi có thể giúp bạn tìm thông tin hoặc điều hướng trang web.
            </SheetDescription>
          </SheetHeader>
          <ScrollArea className="flex-1 my-4 pr-4" ref={scrollAreaRef}>
            <div className="space-y-4">
              {messages.map((message, index) => (
                <div
                  key={index}
                  className={`flex items-start gap-3 ${
                    message.role === "user" ? "justify-end" : ""
                  }`}
                >
                  {message.role === "ai" && (
                    <Avatar className="h-8 w-8 border-2 border-primary">
                      <AvatarFallback>
                        <Logo className="h-5 w-5" />
                      </AvatarFallback>
                    </Avatar>
                  )}
                  {message.role === 'loading' && (
                     <Avatar className="h-8 w-8 border-2 border-primary">
                     <AvatarFallback>
                       <Loader2 className="h-5 w-5 animate-spin" />
                     </AvatarFallback>
                   </Avatar>
                  )}
                  {message.content && <div
                    className={`rounded-lg px-4 py-2 max-w-[80%] break-words ${
                      message.role === "user"
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted"
                    }`}
                  >
                    {message.content}
                  </div>}

                  {message.role === "user" && (
                    <Avatar className="h-8 w-8">
                      <AvatarFallback>
                        <User className="h-5 w-5" />
                      </AvatarFallback>
                    </Avatar>
                  )}
                </div>
              ))}
            </div>
          </ScrollArea>
          <SheetFooter>
            <form onSubmit={handleSubmit} className="flex w-full space-x-2">
              <Input
                type="text"
                placeholder="Hỏi tôi bất cứ điều gì..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                disabled={isPending}
                className="flex-1"
              />
              <Button type="submit" size="icon" disabled={isPending || !input.trim()}>
                {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                <span className="sr-only">Gửi</span>
              </Button>
            </form>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </>
  );
}
