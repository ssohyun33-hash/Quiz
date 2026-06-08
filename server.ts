import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";
import { createServer as createViteServer } from "vite";

dotenv.config();

const app = express();
const PORT = 3000;

// Set 10MB limit to easily handle base64 math problem screenshots
app.use(express.json({ limit: "10mb" }));

// Initialize the Google GenAI SDK
// Using recommended server-side initialization with custom User-Agent for tracking
const getGenAIClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY environment variable is required by the server.");
  }
  return new GoogleGenAI({
    apiKey: apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
};

// API: Generate quiz questions
app.post("/api/quiz-generate", async (req, res) => {
  try {
    const { subject, difficulty, customInstructions } = req.body;
    if (!subject) {
      return res.status(400).json({ error: "Missing required parameter: subject" });
    }

    const ai = getGenAIClient();

    let prompt = "";
    let responseSchema: any = {};

    if (subject === "math") {
      prompt = `Generate exactly 30 unique mathematical calculation or word problems.
The academic level/grade selected is: "${difficulty}".
Ensure the problems challenge the user appropriately for this grade tier and utilize realistic scenarios or variables.
Provide ONLY mathematical questions.
CRITICAL: Do NOT use LaTeX formatted mathematical notations or symbols (such as \\infty, \\sum, \\sqrt, \\int, \\pi, \\theta, ^, or _). Real, clean plain-text Unicode markers and characters must be used instead (e.g. use '∞' instead of '\\infty', '∑' instead of '\\sum', '√' instead of '\\sqrt', '∫' instead of '\\int', 'π' instead of '\\pi', 'θ' instead of '\\theta', or superscript numbers like 'x²' instead of 'x^2'). All mathematical text must be beautifully formatted in native, clean, plain Unicode characters that render perfectly without requiring any LaTeX parser.`;

      responseSchema = {
        type: Type.OBJECT,
        properties: {
          questions: {
            type: Type.ARRAY,
            description: "An array of exactly 30 math problems",
            items: {
              type: Type.OBJECT,
              properties: {
                q: { type: Type.STRING, description: "The mathematical question statement, calculation, or word problem." }
              },
              required: ["q"]
            }
          }
        },
        required: ["questions"]
      };
    } else {
      prompt = `Generate exactly 30 randomized educational questions for the subject "${subject}" with "${difficulty}" difficulty level.
${subject === "custom" && customInstructions ? `Follow these custom requirements: "${customInstructions}"` : ""}

Structure your response strictly following this distribution:
- MCQ items (indexes 1 to 10): 10 Multiple Choice questions, with a, b, c, d options and the correct letter (one of A, B, C, or D).
- Matching items (indexes 11 to 25): 15 Vocabulary or conceptual terminology matching problems. Each consists of a single 'word' or term, its 'correctDef' (correct description/definition), and three plausible but incorrect descriptions ('wrong1', 'wrong2', 'wrong3').
- Essay items (indexes 26 to 30): 5 Deep critical essay writing or reading prompts. Each contains a 'prompt' stating the analytical topic.`;

      responseSchema = {
        type: Type.OBJECT,
        properties: {
          mc: {
            type: Type.ARRAY,
            description: "Exactly 10 multiple choice questions",
            items: {
              type: Type.OBJECT,
              properties: {
                q: { type: Type.STRING, description: "The question text" },
                a: { type: Type.STRING, description: "Option A" },
                b: { type: Type.STRING, description: "Option B" },
                c: { type: Type.STRING, description: "Option C" },
                d: { type: Type.STRING, description: "Option D" },
                correct_letter: { type: Type.STRING, description: "A, B, C, or D" }
              },
              required: ["q", "a", "b", "c", "d", "correct_letter"]
            }
          },
          matching: {
            type: Type.ARRAY,
            description: "Exactly 15 vocabulary matching items",
            items: {
              type: Type.OBJECT,
              properties: {
                word: { type: Type.STRING, description: "The vocabulary term to match" },
                correctDef: { type: Type.STRING, description: "The correct dictionary definition" },
                wrong1: { type: Type.STRING, description: "Plausible wrong definition 1" },
                wrong2: { type: Type.STRING, description: "Plausible wrong definition 2" },
                wrong3: { type: Type.STRING, description: "Plausible wrong definition 3" }
              },
              required: ["word", "correctDef", "wrong1", "wrong2", "wrong3"]
            }
          },
          essay: {
            type: Type.ARRAY,
            description: "Exactly 5 analytical writing prompts",
            items: {
              type: Type.OBJECT,
              properties: {
                prompt: { type: Type.STRING, description: "The essay writing instruction" }
              },
              required: ["prompt"]
            }
          }
        },
        required: ["mc", "matching", "essay"]
      };
    }

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: responseSchema,
        systemInstruction: "You are an intelligent educational diagnostic designer. Generate unique, helpful, and challenging diagnostic assessments. CRITICAL: Do NOT use LaTeX formatted mathematical notations, markup, backslashes or symbols (such as \\infty, \\sum, \\sqrt, \\int, \\pi, \\theta, ^, or _). Real, clean plain-text Unicode markers and characters must be used instead (e.g. use '∞' instead of '\\infty', '∑' instead of '\\sum', '√' instead of '\\sqrt', '∫' instead of '\\int', 'π' instead of '\\pi', 'θ' instead of '\\theta', or superscript numbers like 'x²' instead of 'x^2'). All mathematical text must be beautifully formatted in native, clean, plain Unicode characters that render perfectly without requiring any LaTeX parser.",
      }
    });

    if (!response.text) {
      throw new Error("No response text generated by Gemini API.");
    }

    const parsedJson = JSON.parse(response.text);
    return res.json(parsedJson);

  } catch (error: any) {
    console.error("AI Quiz Generator error:", error);
    return res.status(500).json({ error: error.message || "Failed to generate quiz." });
  }
});

// API: Evaluate answers and generate report
app.post("/api/quiz-grade", async (req, res) => {
  try {
    const { structure, answers, subject, difficulty, assignee, gradingPreference } = req.body;
    if (!structure || !answers) {
      return res.status(400).json({ error: "Missing required structure or answers criteria" });
    }

    const ai = getGenAIClient();

    let answersDescription = "";
    Object.keys(answers).forEach((k) => {
      answersDescription += `${k}: "${answers[k]}"\n`;
    });

    const prompt = `Grade this 30-question educational diagnostic assessment in subject "${subject}" with "${difficulty}" difficulty of student "${assignee}".

Exam Structure Context: ${JSON.stringify(structure)}
User Given Responses:
${answersDescription}

Calculate a detailed score out of 100 based on standard correct selections across MCQs and Matching questions, plus evaluation of the short answers/essay prompts quality. Write a detailed, beautiful scorecard HTML feedback report detailing:
- Standard score percentage and right/wrong counts.
- Helpful performance summaries.
- Detailed evaluation of essay components based on preference standard: "${gradingPreference || "Lexile Alignment and Grade Level Equivalent"}".
- Actionable next steps and specific pedagogical feedback.`;

    const responseSchema = {
      type: Type.OBJECT,
      properties: {
        score: { 
          type: Type.INTEGER, 
          description: "An overall compiled educational scorecard grade from 0 to 100 based on the evaluation" 
        },
        reportHTML: { 
          type: Type.STRING, 
          description: "Beautiful detailed analysis report written strictly as raw HTML containing Tailwind classes (NO general markdown styling, NO backticks blocks)" 
        }
      },
      required: ["score", "reportHTML"]
    };

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: "You are an expert pedagogy evaluator. You calculate precise scores and write highly detailed, professional feedback formatted in neat tailwind styled HTML. Ensure no raw/escaped LaTeX math characters are generated; use real unicode symbols or standard math text instead.",
        responseMimeType: "application/json",
        responseSchema: responseSchema
      }
    });

    if (!response.text) {
      throw new Error("No response generated by Gemini evaluation engine.");
    }

    const result = JSON.parse(response.text);

    return res.json({ 
      score: result.score,
      reportHTML: result.reportHTML 
    });
  } catch (error: any) {
    console.error("AI Evaluation error:", error);
    return res.status(500).json({ error: error.message || "Failed to evaluate assessment." });
  }
});

// API: Vocab Studio analysis
app.post("/api/vocab-lookup", async (req, res) => {
  try {
    const { word, language } = req.body;
    if (!word) {
      return res.status(400).json({ error: "Missing word" });
    }

    const ai = getGenAIClient();

    const prompt = `Analyze the term: "${word}" in context of language choice: "${language || "English"}".
Determine its grammatical part of speech word form, full definition, and generate exactly three distinct context sentences categorized by difficulty:
1. Easy translation / exercise (Suitable for beginner learners)
2. Medium translation / exercise (Suitable for intermediate learners)
3. Hard translation / exercise (Suitable for advanced/academic study)`;

    const vocabSchema = {
      type: Type.OBJECT,
      properties: {
        word: { type: Type.STRING },
        wordForm: { type: Type.STRING, description: "e.g., verb, adjective, noun" },
        meaning: { type: Type.STRING, description: "Clear dictionary style definition" },
        exampleEasy: { type: Type.STRING, description: "An easy example sentence" },
        exampleMedium: { type: Type.STRING, description: "An intermediate example sentence" },
        exampleHard: { type: Type.STRING, description: "An advanced academic example sentence" }
      },
      required: ["word", "wordForm", "meaning", "exampleEasy", "exampleMedium", "exampleHard"]
    };

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: vocabSchema
      }
    });

    if (!response.text) {
      throw new Error("No response from dictionary analyzer.");
    }

    const result = JSON.parse(response.text);
    return res.json(result);
  } catch (error: any) {
    console.error("Vocab Analyst Error:", error);
    return res.status(500).json({ error: error.message || "Morphological lookup failed." });
  }
});

// API: Math Scan & step-by-step solve (Handles textual or visual input)
app.post("/api/math-solve", async (req, res) => {
  try {
    const { textProblem, imageBase64, mimeType } = req.body;
    if (!textProblem && !imageBase64) {
      return res.status(400).json({ error: "Please supply typed equation or upload problem image" });
    }

    const ai = getGenAIClient();

    const parts: any[] = [];
    if (imageBase64) {
      parts.push({
        inlineData: {
          mimeType: mimeType || "image/png",
          data: imageBase64
        }
      });
    }

    const problemContext = textProblem ? `Written/typed problem details: "${textProblem}"` : "";
    parts.push({
      text: `Analyze and solve this math expression/problem step-by-step.
If an image is provided, perform precise OCR transcription first. Include all intermediate algebraic/scientific steps.
CRITICAL: Do NOT use LaTeX formatted mathematical notations or symbols (such as \\infty, \\sum, \\sqrt, \\int, \\pi, \\theta, ^, or _). Real, clean plain-text Unicode markers and characters must be used instead (e.g. use '∞' instead of '\\infty', '∑' instead of '\\sum', '√' instead of '\\sqrt', '∫' instead of '\\int', 'π' instead of '\\pi', 'θ' instead of '\\theta', or superscript numbers like 'x²' instead of 'x^2'). All mathematical text must be beautifully formatted in native, clean, plain Unicode characters that render perfectly without requiring any LaTeX parser.
${problemContext}`
    });

    const mathSolveSchema = {
      type: Type.OBJECT,
      properties: {
        problemStatement: { type: Type.STRING, description: "OCR transcription or summarized problem description" },
        steps: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: "Step-by-step calculations to resolve the question"
        },
        finalAnswer: { type: Type.STRING, description: "The definitive solved output" }
      },
      required: ["problemStatement", "steps", "finalAnswer"]
    };

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: { parts: parts },
      config: {
        responseMimeType: "application/json",
        responseSchema: mathSolveSchema,
        systemInstruction: "You are an expert mathematical educator. Solve expressions and problems step-by-step. CRITICAL: Do NOT use LaTeX formatted mathematical notations or symbols (such as \\infty, \\sum, \\sqrt, \\int, \\pi, \\theta, ^, or _). Real, clean plain-text Unicode markers and characters must be used instead (e.g. use '∞' instead of '\\infty', '∑' instead of '\\sum', '√' instead of '\\sqrt', '∫' instead of '\\int', 'π' instead of '\\pi', 'θ' instead of '\\theta', or superscript numbers like 'x²' instead of 'x^2'). All mathematical text must be beautifully formatted in native, clean, plain Unicode characters that render perfectly without requiring any LaTeX parser."
      }
    });

    if (!response.text) {
      throw new Error("Failed to receive steps from math engine.");
    }

    const result = JSON.parse(response.text);
    return res.json(result);
  } catch (error: any) {
    console.error("Math solver analysis fault:", error);
    return res.status(500).json({ error: error.message || "Failed to solve educational calculation." });
  }
});

// Vite & SPAs assets fallback binding
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server launched on port ${PORT}`);
  });
}

startServer();
