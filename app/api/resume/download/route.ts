import { resumeResponse } from '@/lib/content/resume-response';

export const dynamic = 'force-dynamic';

export function GET() {
  return resumeResponse('attachment');
}
