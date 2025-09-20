import Header from "@/components/header";
import ChatbotClient from "./chatbot-client";
import { BackButton } from "@/components/back-button";

export default function ChatbotPage() {
  return (
    <div className="flex flex-col min-h-screen bg-background">
      <Header />
      <main className="flex-1 container mx-auto py-8 px-4">
        <div className="w-full max-w-2xl mx-auto">
          <BackButton />
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold font-headline tracking-tight">
              AI Chatbot
            </h1>
            <p className="mt-2 text-lg text-muted-foreground">
              Trò chuyện với trợ lý AI thông minh.
            </p>
          </div>
          <ChatbotClient />
        </div>
      </main>
    </div>
  );
}
