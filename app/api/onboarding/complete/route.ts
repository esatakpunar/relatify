import { NextResponse } from 'next/server';
import {
  createProfile,
  createCompany,
  createDefaultPipeline,
  completeOnboarding,
} from '@/queries/onboarding';

export async function POST(request: Request) {
  try {
    const {
      userId,
      fullName,
      timezone,
      companyName,
      companySlug,
      pipelineName,
    } = await request.json();

    if (!userId || !fullName || !companyName || !companySlug) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Create profile
    await createProfile({
      user_id: userId,
      full_name: fullName,
      timezone: timezone || 'UTC',
      locale: 'en',
    });

    // Create company
    const companyId = await createCompany(
      {
        name: companyName,
        slug: companySlug,
        timezone: timezone || 'UTC',
      },
      userId
    );

    // Create default pipeline with standard stages
    await createDefaultPipeline(
      companyId,
      userId,
      pipelineName || 'Sales Pipeline'
    );

    // Complete onboarding
    await completeOnboarding(userId, companyId);

    return NextResponse.json({ success: true, companyId });
  } catch (error) {
    console.error('Error completing onboarding:', error);
    const message = error instanceof Error ? error.message : 'Failed to complete onboarding';
    return NextResponse.json(
      { error: message },
      { status: 500 }
    );
  }
}
