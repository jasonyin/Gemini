import { GoogleGenAI, Type, Schema } from "@google/genai";
import { MathProblem, Difficulty } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const problemSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    question: {
      type: Type.STRING,
      description: "The text of the AMC 8 math problem. Be concise and clear.",
    },
    options: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "An array of exactly 5 multiple choice answers.",
    },
    correctIndex: {
      type: Type.INTEGER,
      description: "The zero-based index (0-4) of the correct answer in the options array.",
    },
    topic: {
      type: Type.STRING,
      description: "The specific mathematical concept (e.g., 'Geometry', 'Probability'). match the requested topic if provided.",
    },
    difficulty: {
      type: Type.STRING,
      description: "The estimated difficulty level: Easy, Medium, or Hard.",
    },
  },
  required: ["question", "options", "correctIndex", "topic", "difficulty"],
};

export const generateProblem = async (
  mode: 'RANDOM' | 'DRILL' | 'REMEDIAL',
  targetTopic?: string | null,
  previousQuestion?: string
): Promise<MathProblem> => {
  
  const modelId = "gemini-3-flash-preview";
  let prompt = "";

  if (mode === 'REMEDIAL') {
    // Remedial mode: Generate a SIMILAR problem
    prompt = `The student struggled with a problem about "${targetTopic}". 
    The previous question was: "${previousQuestion}".
    
    Generate a NEW problem that tests the EXACT SAME concept ("${targetTopic}") but with different numbers or a slightly different context.
    The goal is to practice this specific type of problem until they master it. 
    Ensure the difficulty is similar to the original.`;
  } else if (mode === 'DRILL' && targetTopic) {
    // Drill mode: Specific topic
    prompt = `Generate a unique, engaging AMC 8 level math problem specifically about ${targetTopic}.
    The problem should be challenging but solvable with logic suitable for grades 6-8.`;
  } else {
    // Random mode
    prompt = `Generate a unique, engaging AMC 8 level math problem for a middle school student. 
    Topics should vary between Number Theory, Algebra, Geometry, Counting, and Probability.
    The problem should be challenging but solvable with logic.`;
  }

  try {
    const response = await ai.models.generateContent({
      model: modelId,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: problemSchema,
        systemInstruction: "You are an expert math tutor for the AMC 8 competition. You create high-quality, error-free math problems suitable for grades 6-8."
      },
    });

    const data = JSON.parse(response.text || "{}");
    
    // Normalize difficulty to enum
    let difficulty = Difficulty.MEDIUM;
    if (data.difficulty?.toLowerCase().includes('easy')) difficulty = Difficulty.EASY;
    if (data.difficulty?.toLowerCase().includes('hard')) difficulty = Difficulty.HARD;

    return {
      id: Date.now().toString(),
      question: data.question,
      options: data.options,
      correctIndex: data.correctIndex,
      topic: data.topic, // Use the returned topic, which should match requested
      difficulty: difficulty
    };

  } catch (error) {
    console.error("Error generating problem:", error);
    // Fallback in case of error
    return {
      id: "fallback",
      question: "What is the value of 2 + 2 * 2?",
      options: ["4", "6", "8", "5", "10"],
      correctIndex: 1,
      topic: "Order of Operations",
      difficulty: Difficulty.EASY
    };
  }
};

export const getExplanation = async (problem: MathProblem): Promise<string> => {
  const modelId = "gemini-3-flash-preview";
  const prompt = `
  Explain the solution to this AMC 8 math problem step-by-step for a middle school student.
  Be encouraging and clear. Use simple formatting (bolding key numbers).
  
  Question: ${problem.question}
  Options: ${problem.options.join(", ")}
  Correct Answer: ${problem.options[problem.correctIndex]}
  `;

  try {
    const response = await ai.models.generateContent({
      model: modelId,
      contents: prompt,
      config: {
        systemInstruction: "You are a friendly, encouraging math tutor. Explain clearly without being condescending."
      }
    });

    return response.text || "Here is the solution...";
  } catch (error) {
    return "Sorry, I couldn't generate an explanation at this moment. Try to solve it again!";
  }
};