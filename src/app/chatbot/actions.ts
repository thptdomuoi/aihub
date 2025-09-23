"use server";

import { initializeApp, getApps, type FirebaseApp } from 'firebase/app';
import { getAI, getGenerativeModel, GoogleAIBackend, type FunctionDeclaration } from 'firebase/ai';

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID
};

let app: FirebaseApp;
if (!getApps().length) {
  app = initializeApp(firebaseConfig);
} else {
  app = getApps()[0];
}

const ai = getAI(app, { backend: new GoogleAIBackend() });
const generativeModel = getGenerativeModel(ai, { 
    model: 'gemini-1.5-flash',
});

// Type definitions
export type Difficulty = 'Dễ' | 'Trung bình' | 'Khó';
export type ExerciseType = 'multiple_choice' | 'essay' | 'fill_in_the_blank' | 'true_false' | 'matching' | 'sorting';

export interface QuizQuestion {
  question: string;
  options: string[];
  answer: string;
  explanation: string;
}

export interface EssayQuestion {
  question: string;
  answer: string;
}

export interface FillInTheBlankQuestion {
    question: string;
    correctAnswer: string;
    explanation: string;
}

export interface TrueFalseQuestion {
    statement: string;
    isCorrect: boolean;
    explanation: string;
}

export interface MatchingQuestion {
    title: string;
    columnA: string[];
    columnB: string[];
}

export interface SortingQuestion {
    title: string;
    items: string[];
}


export type AnyQuiz = QuizQuestion | EssayQuestion | FillInTheBlankQuestion | TrueFalseQuestion | MatchingQuestion | SortingQuestion;

export interface Quiz {
    questions: AnyQuiz[];
}

export interface CreateExerciseOptions {
    topic: string;
    type: ExerciseType;
    difficulty: Difficulty;
    numQuestions: number;
    chatHistory?: string;
}


// Function Declarations for Gemini
const createMultipleChoiceQuiz: FunctionDeclaration = {
    name: 'createMultipleChoiceQuiz',
    description: 'Tạo một bài kiểm tra trắc nghiệm với số lượng câu hỏi, chủ đề và độ khó cho trước.',
    parameters: {
        type: 'OBJECT',
        properties: {
            questions: {
                type: 'ARRAY',
                description: 'Một mảng các câu hỏi trắc nghiệm.',
                items: {
                    type: 'OBJECT',
                    properties: {
                        question: { type: 'STRING', description: 'Nội dung câu hỏi.' },
                        options: { type: 'ARRAY', description: 'Mảng chứa 4 phương án trả lời dạng chuỗi.', items: { type: 'STRING' } },
                        answer: { type: 'STRING', description: 'Đáp án đúng (phải là một trong các phương án).' },
                        explanation: { type: 'STRING', description: 'Giải thích chi tiết tại sao đáp án lại đúng.' }
                    },
                    required: ['question', 'options', 'answer', 'explanation']
                }
            }
        },
        required: ['questions']
    }
};

const createEssayQuiz: FunctionDeclaration = {
    name: 'createEssayQuiz',
    description: 'Tạo một hoặc nhiều đề bài tự luận về một chủ đề và độ khó cho trước.',
    parameters: {
        type: 'OBJECT',
        properties: {
             questions: {
                type: 'ARRAY',
                description: 'Một mảng các đề bài tự luận.',
                items: {
                    type: 'OBJECT',
                    properties: {
                        question: { type: 'STRING', description: 'Nội dung đề bài tự luận.' },
                        answer: { type: 'STRING', description: 'Đáp án gợi ý chi tiết cho đề bài.' }
                    },
                     required: ['question', 'answer']
                }
            }
        },
        required: ['questions']
    }
};

const createFillInTheBlankQuiz: FunctionDeclaration = {
    name: 'createFillInTheBlankQuiz',
    description: 'Tạo một bài tập điền vào chỗ trống.',
    parameters: {
        type: 'OBJECT',
        properties: {
            questions: {
                type: 'ARRAY',
                description: 'Một mảng các câu hỏi điền vào chỗ trống.',
                items: {
                    type: 'OBJECT',
                    properties: {
                        question: { type: 'STRING', description: "Nội dung câu hỏi, sử dụng '___' để biểu thị chỗ trống." },
                        correctAnswer: { type: 'STRING', description: 'Đáp án đúng cho chỗ trống.' },
                        explanation: { type: 'STRING', description: 'Giải thích tại sao đáp án lại đúng.' }
                    },
                    required: ['question', 'correctAnswer', 'explanation']
                }
            }
        },
        required: ['questions']
    }
};

const createTrueFalseQuiz: FunctionDeclaration = {
    name: 'createTrueFalseQuiz',
    description: 'Tạo một bài tập Đúng/Sai.',
    parameters: {
        type: 'OBJECT',
        properties: {
            questions: {
                type: 'ARRAY',
                description: 'Một mảng các câu hỏi Đúng/Sai.',
                items: {
                    type: 'OBJECT',
                    properties: {
                        statement: { type: 'STRING', description: 'Mệnh đề cần xác định đúng hay sai.' },
                        isCorrect: { type: 'BOOLEAN', description: 'Mệnh đề này là đúng (true) hay sai (false).' },
                        explanation: { type: 'STRING', description: 'Giải thích tại sao mệnh đề lại đúng hoặc sai.' }
                    },
                    required: ['statement', 'isCorrect', 'explanation']
                }
            }
        },
        required: ['questions']
    }
};

const createMatchingQuiz: FunctionDeclaration = {
    name: 'createMatchingQuiz',
    description: 'Tạo một hoặc nhiều bài tập nối cột.',
    parameters: {
        type: 'OBJECT',
        properties: {
             questions: {
                type: 'ARRAY',
                description: 'Một mảng các bài tập nối cột.',
                items: {
                     type: 'OBJECT',
                    properties: {
                        title: { type: 'STRING', description: 'Tiêu đề của bài tập nối cột.' },
                        columnA: { type: 'ARRAY', description: 'Mảng chứa từ 4 đến 6 mục ở cột A.', items: { type: 'STRING' } },
                        columnB: { type: 'ARRAY', description: 'Mảng chứa từ 4 đến 6 mục ở cột B, theo đúng thứ tự tương ứng với cột A.', items: { type: 'STRING' } }
                    },
                    required: ['title', 'columnA', 'columnB']
                }
            }
        },
        required: ['questions']
    }
};

const createSortingQuiz: FunctionDeclaration = {
    name: 'createSortingQuiz',
    description: 'Tạo một hoặc nhiều bài tập sắp xếp.',
    parameters: {
        type: 'OBJECT',
        properties: {
             questions: {
                type: 'ARRAY',
                description: 'Một mảng các bài tập sắp xếp.',
                items: {
                     type: 'OBJECT',
                    properties: {
                        title: { type: 'STRING', description: 'Tiêu đề của bài tập sắp xếp.' },
                        items: { type: 'ARRAY', description: 'Một mảng chứa từ 4 đến 6 mục đã được sắp xếp theo đúng thứ tự.', items: { type: 'STRING' } }
                    },
                    required: ['title', 'items']
                }
            }
        },
        required: ['questions']
    }
};


export async function createExercise(options: CreateExerciseOptions) {
    const { topic, type, difficulty, numQuestions, chatHistory } = options;

    const promptParts = [
      `Bạn là một AI chuyên tạo ra các bài tập giáo dục. Nhiệm vụ của bạn là gọi một trong các công cụ có sẵn để tạo bài tập dựa trên các thông tin sau. Không được trả lời bằng văn bản thông thường.`,
      `Tạo một bài tập loại '${type}' gồm ${numQuestions} câu hỏi.`,
      `Độ khó của bài tập là: "${difficulty}".`
    ];

    if (chatHistory) {
        promptParts.push(`Hãy xem xét lịch sử trò chuyện này để có thêm ngữ cảnh: ${chatHistory}`);
    } else {
        promptParts.push(`Chủ đề chính là: "${topic}".`);
    }

    const fullPrompt = promptParts.join(' ');


    try {
        const result = await generativeModel.generateContent({
            contents: [{ role: 'user', parts: [{ text: fullPrompt }] }],
            tools: [{
                functionDeclarations: [
                    createMultipleChoiceQuiz, 
                    createEssayQuiz,
                    createFillInTheBlankQuiz,
                    createTrueFalseQuiz,
                    createMatchingQuiz,
                    createSortingQuiz
                ]
            }]
        });

        const call = result.response.functionCalls()?.[0];

        if (!call) {
            const textResponse = result.response.text();
            return { error: `AI đã trả về văn bản thay vì tạo bài tập: "${textResponse.substring(0, 100)}..."` };
        }
        
        const quizData = call.args;

        if (!quizData) {
            return { error: "Không nhận được dữ liệu bài tập từ AI." };
        }

        // Standardize the response to always be in the { questions: [...] } format.
        // Handles cases where AI returns a single object for numQuestions=1, or an array for numQuestions>1.
        if (call.name === 'createMatchingQuiz' || call.name === 'createSortingQuiz') {
             if (Array.isArray(quizData)) {
                // AI returned an array of questions directly.
                return { type: call.name, quiz: { questions: quizData } };
            } else if (quizData.questions && Array.isArray(quizData.questions)) {
                // AI returned the standard { questions: [...] } object.
                return { type: call.name, quiz: quizData };
            } else {
                 // AI returned a single question object.
                return { type: call.name, quiz: { questions: [quizData] } };
            }
        }
        
        return { type: call.name, quiz: quizData };

    } catch (e: any) {
        console.error("Error in createExercise server action:", e);
        return { error: e.message || 'An unknown error occurred' };
    }
}
