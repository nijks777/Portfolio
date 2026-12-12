import Anthropic from '@anthropic-ai/sdk';
import { NextResponse } from 'next/server';
import { clientIp } from '@/lib/admin/guard';
import { takeChatSlot } from '@/lib/chat/limits';
import { chatEnabled } from '@/lib/chat/enabled';
import {
  buildPortfolioContext,
  chatSystemPrompt,
  readResumeBase64,
} from '@/lib/chat/context';
import { getProfile } from '@/lib/content/store';

export const dynamic = 'force-dynamic';

const MODEL = 'claude-opus-5-5';
const MAX_TURNS = 12;
const MAX_CHARS = 600;

type ChatTurn = { role: 'user' | 'assistant'; content: string };

function parseTurns(body: unknown): ChatTurn[] | null {
  if (!body || typeof body !== 'object') return null;
  const raw = (body as { messages?: unknown }).messages;
  if (!Array.isArray(raw) || raw.length === 0) return null;

  const turns: ChatTurn[] = [];
  for (const item of raw.slice(-MAX_TURNS)) {
    if (!item || typeof item !== 'object') return null;
    const { role, content } = item as Record<string, unknown>;
    if (role !== 'user' && role !== 'assistant') return null;
    if (typeof content !== 'string' || !content.trim()) return null;
    // Visitor text is capped; earlier assistant replies get more room.
    const limit = role === 'user' ? MAX_CHARS : 4000;
    turns.push({ role, content: content.trim().slice(0, limit) });
  }
  // The API expects the conversation to start with the visitor and end with
  // their newest question.
  while (turns.length && turns[0].role !== 'user') turns.shift();
  if (!turns.length || turns[turns.length - 1].role !== 'user') return null;
  return turns;
}

export async function POST(request: Request) {
  if (!chatEnabled()) {
    return NextResponse.json({ error: 'Chat is not enabled.' }, { status: 503 });
  }

  // Same-origin only: the widget on this site is the one client.
  const origin = request.headers.get('origin');
  const host =
    request.headers.get('x-forwarded-host') ?? request.headers.get('host');
  if (origin && host && new URL(origin).host !== host) {
    return NextResponse.json({ error: 'Forbidden.' }, { status: 403 });
  }

  const limited = takeChatSlot(clientIp(request.headers));
  if (limited) {
    return NextResponse.json(
      {
        error:
          limited === 'ip'
            ? "You've asked a lot of questions in a short time. Please try again in a few minutes."
            : 'The assistant has reached its limit for today. Please use the contact page instead.',
      },
      { status: 429 }
    );
  }

  let turns: ChatTurn[] | null = null;
  try {
    turns = parseTurns(await request.json());
  } catch {
    turns = null;
  }
  if (!turns) {
    return NextResponse.json({ error: 'Invalid message.' }, { status: 400 });
  }

  const [profile, knowledge, resume] = await Promise.all([
    getProfile(),
    buildPortfolioContext(),
    readResumeBase64(),
  ]);

  // The portfolio knowledge (and the resume, when readable) lead the first
  // visitor message so that prefix is cached across questions.
  const groundingBlocks: Anthropic.Beta.BetaContentBlockParam[] = [
    {
      type: 'text',
      text: `<portfolio_knowledge>\n${knowledge}\n</portfolio_knowledge>`,
    },
  ];
  if (resume) {
    groundingBlocks.push({
      type: 'document',
      title: `${profile.name} resume`,
      source: { type: 'base64', media_type: 'application/pdf', data: resume },
    });
  }
  groundingBlocks[groundingBlocks.length - 1] = {
    ...groundingBlocks[groundingBlocks.length - 1],
    cache_control: { type: 'ephemeral' },
  } as Anthropic.Beta.BetaContentBlockParam;

  const messages: Anthropic.Beta.BetaMessageParam[] = turns.map((turn, i) =>
    i === 0
      ? {
          role: 'user',
          content: [...groundingBlocks, { type: 'text', text: turn.content }],
        }
      : { role: turn.role, content: turn.content }
  );

  const client = new Anthropic();
  try {
    const response = await client.beta.messages.create({
      model: MODEL,
      max_tokens: 1500,
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
      output_config: { effort: 'low' },
      system: chatSystemPrompt(profile.name),
      messages,
    });

    if (response.stop_reason === 'refusal') {
      return NextResponse.json({
        reply: `I can't help with that one. Feel free to ask about ${profile.name}'s experience, projects or skills.`,
      });
    }

    const reply = response.content
      .filter((block) => block.type === 'text')
      .map((block) => block.text)
      .join('\n')
      .trim();

    return NextResponse.json({
      reply:
        reply ||
        `Sorry, I couldn't put an answer together. You can reach ${profile.name} through the contact page.`,
    });
  } catch (error) {
    if (error instanceof Anthropic.RateLimitError) {
      console.error('[chat] rate limited by the AI provider');
    } else if (error instanceof Anthropic.AuthenticationError) {
      console.error('[chat] the AI key was rejected; check ANTHROPIC_API_KEY');
    } else if (error instanceof Anthropic.APIError) {
      console.error(`[chat] AI provider error ${error.status}`);
    } else {
      console.error('[chat] unexpected error', error);
    }
    return NextResponse.json(
      {
        error:
          'The assistant is unavailable right now. Please try again later or use the contact page.',
      },
      { status: 502 }
    );
  }
}
