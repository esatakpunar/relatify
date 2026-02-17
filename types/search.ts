export type SearchEntityType = 'lead' | 'account' | 'contact' | 'deal';

export interface SearchResult {
  id: string;
  type: SearchEntityType;
  title: string;
  subtitle: string;
  href: string;
}
