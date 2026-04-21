export interface Post {
  id: string;
  title: string;
  description: string;
  media_url: string;
  category: string;
  tags: string[];
  views: number;
  likes: number;
  is_published: boolean;
  created_at: string;
}

export type TabName = 'feed' | 'archive' | 'studio';
