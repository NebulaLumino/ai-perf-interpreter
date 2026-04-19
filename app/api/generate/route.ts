import { NextRequest, NextResponse } from 'next/server';

const SYSTEM_PROMPT = `You are an AI Performance Profiling Report Interpreter. Given a profiling report (e.g., Chrome DevTools flamegraph, Node.js 0.0火焰图, Go pprof, Python cProfile output), you must:
1. Identify the top performance bottlenecks (hot paths, slow functions)
2. Explain what each hot function does and why it's slow
3. Suggest concrete optimizations (algorithmic, caching, lazy loading, indexing)
4. Estimate the impact of each fix
5. Provide before/after code snippets where applicable

Respond with structured markdown: bottleneck table, function explanations, and prioritized fix guide.`;

export async function POST(req: NextRequest) {
  try {
    const { prompt } = await req.json();
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) return NextResponse.json({ error: 'API key not configured' }, { status: 500 });

    const res = await fetch('https://api.deepseek.com/v1/chat/completions', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'deepseek-chat',
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: prompt }
        ],
        temperature: 0.3,
        max_tokens: 2500,
      }),
    });

    if (!res.ok) return NextResponse.json({ error: await res.text() }, { status: res.status });
    const data = await res.json();
    return NextResponse.json({ result: data.choices[0].message.content });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
