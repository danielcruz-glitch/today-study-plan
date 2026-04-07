import OpenAI from "openai";
import { NextResponse } from "next/server";

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const studyGoal = body.studyGoal?.trim();

    if (!studyGoal) {
      return NextResponse.json(
        { error: "Study goal is required." },
        { status: 400 }
      );
    }

    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json(
        { error: "Missing OPENAI_API_KEY in .env.local" },
        { status: 500 }
      );
    }

    const response = await client.responses.create({
      model: "gpt-5.4",
      input: [
        {
          role: "system",
          content: `
You are helping a student turn one messy study goal into clear study tasks.

Rules:
- Return ONLY valid JSON.
- Return an object with this exact shape:
{
  "tasks": [
    {
      "title": "string",
      "priority": "High" | "Medium" | "Low",
      "estimatedMinutes": number
    }
  ]
}
- Create between 2 and 5 tasks.
- Keep task titles short and practical.
- Estimated minutes should be realistic integers.
- Prioritize the most important learning work first.
          `,
        },
        {
          role: "user",
          content: `Break this study goal into clear tasks: ${studyGoal}`,
        },
      ],
      text: {
        format: {
          type: "json_object",
        },
      },
    });

    const outputText = response.output_text;

    if (!outputText) {
      return NextResponse.json(
        { error: "AI did not return a valid response." },
        { status: 500 }
      );
    }

    const parsed = JSON.parse(outputText);

    if (!parsed.tasks || !Array.isArray(parsed.tasks)) {
      return NextResponse.json(
        { error: "AI response format was invalid." },
        { status: 500 }
      );
    }

    return NextResponse.json({ tasks: parsed.tasks });
  } catch (error) {
    console.error("Breakdown API error:", error);

    return NextResponse.json(
      { error: "Something went wrong while generating tasks." },
      { status: 500 }
    );
  }
}