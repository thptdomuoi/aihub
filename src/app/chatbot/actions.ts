"use server";

import { initializeApp } from "firebase/app";
import { getAI, getGenerativeModel, GoogleAIBackend } from "firebase/ai";

const firebaseConfig = {
    apiKey: "AIzaSyCP5NyhsqDRIHOMU_GJy7whhg4Yasu2Zpk",
    authDomain: "aicard-bba97.firebaseapp.com",
    projectId: "aicard-bba97",
    storageBucket: "aicard-bba97.firebasestorage.app",
    messagingSenderId: "1038163475384",
    appId: "1:1038163475384:web:90809d490543914d546d4d"
  };

const app = initializeApp(firebaseConfig);
const ai = getAI(app, { backend: new GoogleAIBackend() });
const model = getGenerativeModel(ai, { model: "gemini-1.5-flash-latest" });


export async function sendMessage(prevState: any, formData: FormData) {
  const prompt = formData.get("prompt") as string;

  if (!prompt) {
    return {
      response: null,
      error: "Vui lòng nhập lời nhắc.",
    };
  }

  try {
    const result = await model.generateContent(prompt);
    const response = result.response;
    const text = response.text();
    return {
      response: text,
      error: null,
    };
  } catch (e: any) {
    console.error(e);
    return {
      response: null,
      error: e.message || "Không thể nhận phản hồi từ AI. Vui lòng thử lại.",
    };
  }
}
