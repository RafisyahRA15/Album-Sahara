export type PoseCategoryId =
  | 'solo-cowo'
  | 'solo-cewe'
  | 'duo-cewe'
  | 'pasangan'
  | 'keluarga-3'
  | 'keluarga-4'
  | 'keluarga-5-plus';

export interface PoseCategory {
  id: PoseCategoryId;
  title: string;
  badge: string;
  subtitle: string;
  tips: string[];
  aspectHint: string;
}

export interface PosePhoto {
  id: string;
  category: PoseCategoryId;
  file_name: string;
  storage_path: string;
  public_url: string;
  caption?: string;
  created_at: string;
}

export interface CategorySummary {
  count: number;
  coverUrl: string | null;
}

export interface AdminUser {
  id: string;
  email: string;
  isDemo?: boolean;
}
