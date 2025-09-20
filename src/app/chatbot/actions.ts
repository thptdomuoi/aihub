"use server";

import { initializeApp } from "firebase/app";
import { getAI, getGenerativeModel, GoogleAIBackend } from "firebase/ai";

const firebaseConfig = {
  apiKey: "AIzaSyAzfGsnf-1U686Vq-2X-bLgQ9a6d444",
  authDomain: "dev-project-1721503914849.firebaseapp.com",
  projectId: "dev-project-1721503914849",
  storageBucket: "dev-project-1721503914849.appspot.com",
  messagingSenderId: "542301986423",
  appId: "1:542301986423:web:0f4a8613f1589c313c4a45",
  measurementId: "G-J50Y93X1G2",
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
