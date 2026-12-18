import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { z } from "zod";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { skeletonConfigSchema } from "@/lib/skeleton-config";

// 透過 Vercel AI Gateway 呼叫 Claude
const client = new Anthropic({
  apiKey: process.env.AI_GATEWAY_API_KEY,
  baseURL: "https://ai-gateway.vercel.sh",
});

const replySchema = z.object({
  reply: z.string().describe("給使用者的簡短回覆（繁體中文）"),
  config: skeletonConfigSchema
    .nullable()
    .describe("修改後的完整設定；不需要改設定時給 null"),
});

const SYSTEM = `你是 MediaPipe 手部骨架樣式助手。使用者會用自然語言描述想要的骨架外觀，
你要根據「目前設定」回傳修改後的完整設定，沒提到的欄位保持原樣。
手部 21 個關鍵點：0 手腕，指尖為 4 拇指、8 食指、12 中指、16 無名指、20 小指。
顏色一律用 #rrggbb。只是閒聊或問問題時 config 給 null。回覆簡短。`;

export async function POST(request: Request) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { messages, config } = (await request.json()) as {
    messages: Anthropic.MessageParam[];
    config: unknown;
  };

  // 把目前設定附在最後一則使用者訊息前面
  const last = messages.at(-1)!;
  const history: Anthropic.MessageParam[] = [
    ...messages.slice(0, -1),
    {
      role: "user",
      content: `目前設定：${JSON.stringify(config)}\n\n${last.content}`,
    },
  ];

  const response = await client.messages.parse({
    model: "anthropic/claude-sonnet-5.5",
    max_tokens: 16000,
    system: SYSTEM,
    messages: history,
    output_config: { effort: "low", format: zodOutputFormat(replySchema) },
  });

  if (!response.parsed_output) {
    return Response.json({
      reply: "抱歉，這次沒有產生設定，請換個說法。",
      config: null,
    });
  }
  return Response.json(response.parsed_output);
}
