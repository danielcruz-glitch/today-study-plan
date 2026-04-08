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
              text: `You are helping a student turn one messy study goal into clear study tasks.
Return valid JSON only.`,
            },
          ],
        },
        {
          role: "user",
          content: [
            {
              type: "input_text",
              text: `Break this study goal into 2 to 5 clear study tasks: ${studyGoal}`,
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
                minItems: 2,
                maxItems: 5,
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
      estimatedMinutes: Math.max(5, Math.round(Number(task.estimatedMinutes))),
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