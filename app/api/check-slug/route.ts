import { NextResponse } from 'next/server';
import { checkSlugAvailability } from '@/queries/onboarding';

export async function POST(request: Request) {
  try {
    const { slug } = await request.json();

    if (!slug || typeof slug !== 'string') {
      return NextResponse.json(
        { error: 'Slug is required' },
        { status: 400 }
      );
    }

    const available = await checkSlugAvailability(slug);

    return NextResponse.json({ available });
  } catch (error) {
    console.error('Error checking slug:', error);
    return NextResponse.json(
      { error: 'Failed to check slug availability' },
      { status: 500 }
    );
  }
}
