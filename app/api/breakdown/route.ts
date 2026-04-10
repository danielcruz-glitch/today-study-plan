import OpenAI from "openai";
import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type AiTask = {
  title: string;
  priority: "High" | "Medium" | "Low";
  estimatedMinutes: number;
};

export async function POST(req: Request) {
  try {
    const apiKey = process.env.OPENAI_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { error: "Missing OPENAI_API_KEY in Vercel environment variables." },
        { status: 500 }
      );
    }

    const body = await req.json();
    const studyGoal = body.studyGoal?.trim();

    if (!studyGoal) {
      return NextResponse.json(
        { error: "Study goal is required." },
        { status: 400 }
      );
    }

    const client = new OpenAI({ apiKey });

    const response = await client.responses.create({
      model: "gpt-5.2",
      input: [
        {
          role: "system",
          content: [
            {
              type: "input_text",
              text: `You are an expert study planner.

Your job is to turn one vague study goal into a detailed, structured, highly actionable study plan.

RULES:
- Return ONLY valid JSON.
- Do not include markdown.
- Do not include explanations.
- Do not include notes outside the JSON.
- Create between 4 and 8 tasks.
- Each task must be specific and actionable.
- Each task should be detailed enough that a student knows exactly what to do.
- Tasks must follow a logical order from foundation to practice to reinforcement.
- Avoid vague tasks like "Study JavaScript" or "Review notes."
- Prefer tasks like "Practice JavaScript array methods with 5 short coding exercises" or "Review SQL JOIN types with examples and write 3 sample queries."
- Estimated minutes should be realistic and usually between 15 and 60 minutes.
- Use "High" priority for foundational tasks that unlock later tasks.
- Use "Medium" priority for important practice tasks.
- Use "Low" priority for lighter review or reinforcement tasks.

Return JSON in this exact format:
{
  "tasks": [
    {
      "title": string,
      "priority": "High" | "Medium" | "Low",
      "estimatedMinutes": number
    }
  ]
}`,
            },
          ],
        },
        {
          role: "user",
          content: [
            {
              type: "input_text",
              text: `Break this study goal into a detailed, step-by-step study plan:

${studyGoal}`,
            },
          ],
        },
      ],
      text: {
        format: {
          type: "json_schema",
          name: "study_task_breakdown",
          strict: true,
          schema: {
            type: "object",
            additionalProperties: false,
            properties: {
              tasks: {
                type: "array",
                minItems: 4,
                maxItems: 8,
                items: {
                  type: "object",
                  additionalProperties: false,
                  properties: {
                    title: {
                      type: "string",
                    },
                    priority: {
                      type: "string",
                      enum: ["High", "Medium", "Low"],
                    },
                    estimatedMinutes: {
                      type: "number",
                    },
                  },
                  required: ["title", "priority", "estimatedMinutes"],
                },
              },
            },
            required: ["tasks"],
          },
        },
      },
    });

    const outputText = response.output_text;

    if (!outputText) {
      return NextResponse.json(
        { error: "AI did not return any output." },
        { status: 500 }
      );
    }

    const parsed = JSON.parse(outputText) as { tasks: AiTask[] };

    const cleanedTasks = parsed.tasks.map((task) => ({
      title: String(task.title).trim(),
      priority: task.priority,
      estimatedMinutes: Math.max(15, Math.round(Number(task.estimatedMinutes))),
    }));

    return NextResponse.json({ tasks: cleanedTasks });
  } catch (error) {
    console.error("Breakdown API error:", error);

    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Something went wrong while generating tasks.",
      },
      { status: 500 }
    );
  }
}