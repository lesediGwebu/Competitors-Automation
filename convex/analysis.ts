import { v } from "convex/values";
import { action, mutation, query } from "./_generated/server";

export const saveAnalysis = mutation({
  args: {
    title: v.string(),
    rawText: v.string(),
    executiveSummary: v.string(),
    logistics: v.string(),
    categoryTools: v.string(),
    ecommerce: v.string(),
    trends: v.string(),
    recommendations: v.string(),
    recipients: v.array(v.string()),
  },
  handler: async (ctx, args) => {
    const id = await ctx.db.insert("analyses", {
      ...args,
      createdAt: Date.now(),
    });
    return id;
  },
});

export const listAnalyses = query({
  args: {
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const limit = args.limit ?? 20;
    return await ctx.db
      .query("analyses")
      .order("desc")
      .take(limit);
  },
});

export const runGeminiAnalysis = action({
  args: {
    title: v.string(),
    rawText: v.string(),
    recipients: v.array(v.string()),
  },
  handler: async (ctx, args) => {
    const geminiApiKey = process.env.GEMINI_API_KEY;
    if (!geminiApiKey) {
      throw new Error("GEMINI_API_KEY is not configured in the Convex environment");
    }

    const prompt = `You are an expert in South African FMCG, Beauty, Make-up, Colour and Baby product retail automation.\n\nYou will receive a long research document and must respond with STRICTLY valid JSON using this TypeScript interface (no comments, no extra keys):\n\ninterface AutomationAnalysis {\n  executiveSummary: string;\n  logistics: string;\n  categoryTools: string;\n  ecommerce: string;\n  trends: string;\n  recommendations: string;\n}\n\nGuidelines:\n- executiveSummary: 1–3 concise paragraphs that capture the main competitive automation story.\n- logistics: Focus on DC throughput, robotics, route optimisation, resilience (solar, EV fleets, etc.).\n- categoryTools: Beauty/Make-up/Colour (VTO/AR, AI diagnostics) and Baby (loyalty, subscription models).\n- ecommerce: Last mile, on-demand services, cloud migrations, omni-channel models.\n- trends: Market forecasts, CAGRs, load shedding, AI adoption challenges.\n- recommendations: Actionable strategic moves for a retailer like Dis-Chem.\n\nReturn ONLY the JSON object, nothing else.\n\nInput document:\n${args.rawText}`;

    const geminiResponse = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${geminiApiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [
            {
              parts: [{ text: prompt }],
            },
          ],
          generationConfig: {
            responseMimeType: "application/json",
          },
        }),
      }
    );

    if (!geminiResponse.ok) {
      const text = await geminiResponse.text();
      throw new Error(`Gemini API error: ${geminiResponse.status} ${text}`);
    }

    const geminiJson = (await geminiResponse.json()) as any;
    const textPart =
      geminiJson.candidates?.[0]?.content?.parts?.[0]?.text ?? "{}";
    const parsed = JSON.parse(textPart);

    const executiveSummary = parsed.executiveSummary ?? "";
    const logistics = parsed.logistics ?? "";
    const categoryTools = parsed.categoryTools ?? "";
    const ecommerce = parsed.ecommerce ?? "";
    const trends = parsed.trends ?? "";
    const recommendations = parsed.recommendations ?? "";

    const id = await ctx.runMutation(saveAnalysis, {
      title: args.title,
      rawText: args.rawText,
      executiveSummary,
      logistics,
      categoryTools,
      ecommerce,
      trends,
      recommendations,
      recipients: args.recipients,
    });

    // Fire-and-forget Outlook email notification
    if (args.recipients.length > 0) {
      void sendOutlookEmail({
        title: args.title,
        executiveSummary,
        recommendations,
        recipients: args.recipients,
      });
    }

    return {
      id,
      executiveSummary,
      logistics,
      categoryTools,
      ecommerce,
      trends,
      recommendations,
    };
  },
});

async function sendOutlookEmail(input: {
  title: string;
  executiveSummary: string;
  recommendations: string;
  recipients: string[];
}) {
  const tenantId = process.env.OUTLOOK_TENANT_ID;
  const clientId = process.env.OUTLOOK_CLIENT_ID;
  const clientSecret = process.env.OUTLOOK_CLIENT_SECRET;
  const senderAddress = process.env.OUTLOOK_SENDER_ADDRESS;

  if (!tenantId || !clientId || !clientSecret || !senderAddress) {
    console.warn(
      "Outlook client credentials not fully set; skipping email notification"
    );
    return;
  }

  const tokenRes = await fetch(
    `https://login.microsoftonline.com/${tenantId}/oauth2/v2.0/token`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({
        client_id: clientId,
        client_secret: clientSecret,
        scope: "https://graph.microsoft.com/.default",
        grant_type: "client_credentials",
      }),
    }
  );

  if (!tokenRes.ok) {
    const txt = await tokenRes.text();
    console.warn("Failed to obtain Outlook token", tokenRes.status, txt);
    return;
  }

  const tokenJson = (await tokenRes.json()) as any;
  const accessToken = tokenJson.access_token as string | undefined;
  if (!accessToken) {
    console.warn("No access_token in Outlook token response");
    return;
  }

  const toRecipients = input.recipients.map((address) => ({
    emailAddress: { address },
  }));

  const bodyText = `Automation analysis ready: ${input.title}\n\nExecutive summary:\n${input.executiveSummary}\n\nKey recommendations:\n${input.recommendations}`;

  const payload = {
    message: {
      subject: `Automation analysis: ${input.title}`,
      body: {
        contentType: "Text",
        content: bodyText,
      },
      toRecipients,
    },
    saveToSentItems: true,
  };

  const res = await fetch(
    `https://graph.microsoft.com/v1.0/users/${encodeURIComponent(
      senderAddress
    )}/sendMail`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify(payload),
    }
  );

  if (!res.ok) {
    const text = await res.text();
    console.warn("Outlook sendMail failed", res.status, text);
  }
}
