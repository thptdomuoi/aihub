"use client";

import { useFormState, useFormStatus } from "react-dom";
import { sendMessage } from "./actions";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { AlertCircle, Bot } from "lucide-react";
import { useEffect, useRef } from "react";

const initialState = {
  response: null,
  error: null,
};

function SubmitButton() {
  const { pending } = useFormStatus();

  return (
    <Button type="submit" disabled={pending} className="w-full sm:w-auto">
      {pending ? (
        <>
          <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-primary-foreground mr-2"></div>
          Đang gửi...
        </>
      ) : (
        "Gửi yêu cầu tới Gemini"
      )}
    </Button>
  );
}

export default function ChatbotClient() {
  const [state, formAction] = useFormState(sendMessage, initialState);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if(!state.error && !state.response) {
       formRef.current?.reset();
    }
  }, [state]);


  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="p-6">
          <form ref={formRef} action={formAction} className="space-y-4">
            <Textarea
              name="prompt"
              placeholder="Nhập lời nhắc của bạn ở đây... ví dụ: Kể một câu chuyện ngắn về một con rồng thân thiện."
              rows={4}
              required
              className="text-base"
            />
            <div className="flex flex-col sm:flex-row sm:justify-end">
              <SubmitButton />
            </div>
          </form>
        </CardContent>
      </Card>

      <div>
        <h2 className="text-2xl font-semibold mb-4 text-center font-headline">
          Phản hồi từ Gemini
        </h2>
        <Card className="min-h-[150px]">
          <CardContent className="p-6">
            {state.response ? (
              <p className="whitespace-pre-wrap">{state.response}</p>
            ) : state.error ? (
              <div className="text-destructive flex items-center gap-4">
                <AlertCircle className="h-6 w-6" />
                <div>
                    <p className="font-semibold">Đã xảy ra lỗi</p>
                    <p>{state.error}</p>
                </div>
              </div>
            ) : (
               <div className="text-muted-foreground flex items-center justify-center h-full gap-2">
                 <Bot className="h-5 w-5" />
                <span>Chưa có phản hồi...</span>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}