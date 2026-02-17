import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getUserCompanies } from '@/queries/auth';
import { getNotesByRelated, createNote } from '@/queries/crm/notes';
import type { NoteInsert } from '@/types/crm/notes';
import type { RelatedType } from '@/types/crm/activities';

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const companies = await getUserCompanies(user.id);
    if (companies.length === 0) return NextResponse.json({ error: 'No company found' }, { status: 404 });

    const companyId = companies[0].company_id;
    const relatedType = request.nextUrl.searchParams.get('related_type');
    const relatedId = request.nextUrl.searchParams.get('related_id');

    if (!relatedType || !relatedId) {
      return NextResponse.json({ error: 'related_type and related_id are required' }, { status: 400 });
    }

    const notes = await getNotesByRelated(companyId, relatedType as RelatedType, relatedId);
    return NextResponse.json(notes);
  } catch (error) {
    console.error('Error fetching notes:', error);
    return NextResponse.json({ error: 'Failed to fetch notes' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const companies = await getUserCompanies(user.id);
    if (companies.length === 0) return NextResponse.json({ error: 'No company found' }, { status: 404 });

    const companyId = companies[0].company_id;
    const body = await request.json();

    const payload: NoteInsert = {
      company_id: companyId,
      created_by: user.id,
      content: body.content,
      related_type: body.related_type,
      related_id: body.related_id,
    };

    const note = await createNote(payload);
    return NextResponse.json(note, { status: 201 });
  } catch (error) {
    console.error('Error creating note:', error);
    return NextResponse.json({ error: 'Failed to create note' }, { status: 500 });
  }
}
