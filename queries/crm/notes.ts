import { createClient } from '@/lib/supabase/server';
import type { Note, NoteInsert, NoteUpdate } from '@/types/crm/notes';
import type { RelatedType } from '@/types/crm/activities';
import { createActivityLog } from '@/queries/crm/activity_logs';

export async function getNotesByRelated(
  companyId: string,
  relatedType: RelatedType,
  relatedId: string
): Promise<Note[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from('crm_notes')
    .select('*')
    .eq('company_id', companyId)
    .eq('related_type', relatedType)
    .eq('related_id', relatedId)
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(`Failed to fetch notes: ${error.message}`);
  }

  return (data as Note[]) || [];
}

export async function createNote(data: NoteInsert): Promise<Note> {
  const supabase = await createClient();

  const { data: note, error } = await supabase
    .from('crm_notes')
    .insert(data as never)
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to create note: ${error.message}`);
  }

  await createActivityLog({
    company_id: data.company_id,
    event_type: 'note_added',
    related_type: data.related_type,
    related_id: data.related_id,
    metadata: {
      note_id: (note as Note).id,
      preview: data.content.slice(0, 120),
    },
    created_by: data.created_by,
  });

  return note as Note;
}

export async function updateNote(
  id: string,
  companyId: string,
  data: NoteUpdate
): Promise<Note> {
  const supabase = await createClient();

  const { data: note, error } = await supabase
    .from('crm_notes')
    .update(data as never)
    .eq('id', id)
    .eq('company_id', companyId)
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to update note: ${error.message}`);
  }

  return note as Note;
}

export async function deleteNote(
  id: string,
  companyId: string
): Promise<void> {
  const supabase = await createClient();

  const { error } = await supabase
    .from('crm_notes')
    .delete()
    .eq('id', id)
    .eq('company_id', companyId);

  if (error) {
    throw new Error(`Failed to delete note: ${error.message}`);
  }
}
