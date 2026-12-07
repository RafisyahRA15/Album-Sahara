import { POSE_CATEGORIES } from '../data/categories';
import {
  AdminUser,
  CategorySummary,
  PoseCategoryId,
  PosePhoto,
} from '../types/pose';
import { isSupabaseConfigured, supabase } from './supabase';

const BUCKET_NAME = 'pose-albums';
const TABLE_NAME = 'pose_photos';
const LOCAL_DB_NAME = 'sahara_lenz_pose_db';
const LOCAL_STORE_NAME = 'pose_photos';
const LOCAL_AUTH_KEY = 'sahara_lenz_demo_admin';
const LAST_ACTIVE_KEY = 'sahara_lenz_last_active';
export const SESSION_IDLE_TIMEOUT_MS = 5 * 60 * 1000; // 5 menit

export function touchLastActive(): void {
  try {
    localStorage.setItem(LAST_ACTIVE_KEY, String(Date.now()));
  } catch {
    // Ignore storage errors
  }
}

export function clearLastActive(): void {
  try {
    localStorage.removeItem(LAST_ACTIVE_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function isSessionExpired(): boolean {
  try {
    const raw = localStorage.getItem(LAST_ACTIVE_KEY);
    if (!raw) return true;
    const lastActive = Number(raw);
    if (Number.isNaN(lastActive)) return true;
    return Date.now() - lastActive > SESSION_IDLE_TIMEOUT_MS;
  } catch {
    return true;
  }
}

// ============================================================================
// IndexedDB Helper (for Local Preview before Supabase .env is configured)
// ============================================================================
function openLocalDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(LOCAL_DB_NAME, 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(LOCAL_STORE_NAME)) {
        const store = db.createObjectStore(LOCAL_STORE_NAME, { keyPath: 'id' });
        store.createIndex('category', 'category', { unique: false });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

async function getAllLocalPhotos(): Promise<PosePhoto[]> {
  const db = await openLocalDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(LOCAL_STORE_NAME, 'readonly');
    const store = tx.objectStore(LOCAL_STORE_NAME);
    const req = store.getAll();
    req.onsuccess = () => {
      const rows = (req.result as PosePhoto[]).sort(
        (a, b) =>
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );
      resolve(rows);
    };
    req.onerror = () => reject(req.error);
  });
}

// ============================================================================
// Auth Functions
// ============================================================================
export async function getCurrentAdmin(): Promise<{
  user: AdminUser | null;
  expired: boolean;
}> {
  const expired = isSessionExpired();

  if (isSupabaseConfigured && supabase) {
    const {
      data: { session },
    } = await supabase.auth.getSession();
    if (!session?.user) {
      clearLastActive();
      return { user: null, expired: false };
    }
    if (expired) {
      await signOutAdmin();
      return { user: null, expired: true };
    }
    touchLastActive();
    return {
      user: {
        id: session.user.id,
        email: session.user.email ?? 'admin@saharalenz.com',
      },
      expired: false,
    };
  }

  const raw =
    localStorage.getItem(LOCAL_AUTH_KEY) ??
    sessionStorage.getItem(LOCAL_AUTH_KEY);
  if (!raw) {
    clearLastActive();
    return { user: null, expired: false };
  }
  if (expired) {
    await signOutAdmin();
    return { user: null, expired: true };
  }
  try {
    touchLastActive();
    return { user: JSON.parse(raw) as AdminUser, expired: false };
  } catch {
    return { user: null, expired: false };
  }
}

export async function signInAdmin(
  email: string,
  password: string,
  rememberMe: boolean
): Promise<AdminUser> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    if (error || !data.user) {
      throw new Error(
        error?.message === 'Invalid login credentials'
          ? 'Email atau password admin salah.'
          : error?.message ?? 'Gagal login admin.'
      );
    }
    touchLastActive();
    return {
      id: data.user.id,
      email: data.user.email ?? email,
    };
  }

  // Local Demo Mode (when Supabase .env is not yet configured)
  if (!email.trim() || !password.trim()) {
    throw new Error('Masukkan email/username dan password admin.');
  }
  const demoUser: AdminUser = {
    id: 'demo-admin',
    email: email.trim(),
    isDemo: true,
  };
  if (rememberMe) {
    localStorage.setItem(LOCAL_AUTH_KEY, JSON.stringify(demoUser));
  } else {
    sessionStorage.setItem(LOCAL_AUTH_KEY, JSON.stringify(demoUser));
  }
  touchLastActive();
  return demoUser;
}

export async function signOutAdmin(): Promise<void> {
  clearLastActive();
  if (isSupabaseConfigured && supabase) {
    try {
      await supabase.auth.signOut({ scope: 'local' });
    } catch {
      // Fallback: clear any Supabase auth token from localStorage
    }
    try {
      for (const key of Object.keys(localStorage)) {
        if (key.startsWith('sb-') && key.endsWith('-auth-token')) {
          localStorage.removeItem(key);
        }
      }
    } catch {
      // Ignore storage errors
    }
    return;
  }
  localStorage.removeItem(LOCAL_AUTH_KEY);
  sessionStorage.removeItem(LOCAL_AUTH_KEY);
}

// ============================================================================
// Album & Photo Functions
// ============================================================================
export async function fetchCategorySummaries(): Promise<
  Record<PoseCategoryId, CategorySummary>
> {
  const summaries = Object.fromEntries(
    POSE_CATEGORIES.map((c) => [c.id, { count: 0, coverUrl: null }])
  ) as Record<PoseCategoryId, CategorySummary>;

  let rows: Pick<PosePhoto, 'category' | 'public_url' | 'created_at'>[] = [];

  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from(TABLE_NAME)
      .select('category, public_url, created_at')
      .order('created_at', { ascending: false });
    if (error) throw new Error(error.message);
    rows = (data ?? []) as typeof rows;
  } else {
    rows = await getAllLocalPhotos();
  }

  for (const row of rows) {
    const target = summaries[row.category];
    if (!target) continue;
    target.count += 1;
    if (!target.coverUrl) {
      target.coverUrl = row.public_url;
    }
  }

  return summaries;
}

export async function fetchPhotosByCategory(
  category: PoseCategoryId
): Promise<PosePhoto[]> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from(TABLE_NAME)
      .select('*')
      .eq('category', category)
      .order('created_at', { ascending: false });
    if (error) throw new Error(error.message);
    return (data ?? []) as PosePhoto[];
  }

  const all = await getAllLocalPhotos();
  return all.filter((p) => p.category === category);
}

export async function uploadPhotosToCategory(
  category: PoseCategoryId,
  files: File[],
  onProgress?: (completed: number, total: number) => void
): Promise<PosePhoto[]> {
  const uploaded: PosePhoto[] = [];
  const total = files.length;

  if (isSupabaseConfigured && supabase) {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg';
      const uniqueName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
      const storagePath = `${category}/${uniqueName}`;

      const { error: uploadError } = await supabase.storage
        .from(BUCKET_NAME)
        .upload(storagePath, file, {
          cacheControl: '3600',
          upsert: false,
        });

      if (uploadError) {
        throw new Error(`Gagal upload ${file.name}: ${uploadError.message}`);
      }

      const {
        data: { publicUrl },
      } = supabase.storage.from(BUCKET_NAME).getPublicUrl(storagePath);

      const { data: inserted, error: dbError } = await supabase
        .from(TABLE_NAME)
        .insert({
          category,
          file_name: file.name,
          storage_path: storagePath,
          public_url: publicUrl,
          caption: '',
          user_id: user?.id ?? null,
        })
        .select()
        .single();

      if (dbError || !inserted) {
        throw new Error(
          `Gagal menyimpan metadata ${file.name}: ${dbError?.message ?? 'Unknown error'}`
        );
      }

      uploaded.push(inserted as PosePhoto);
      onProgress?.(i + 1, total);
    }

    return uploaded;
  }

  // Local IndexedDB mode
  const db = await openLocalDb();
  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    const dataUrl = await fileToDataUrl(file);
    const photo: PosePhoto = {
      id: crypto.randomUUID(),
      category,
      file_name: file.name,
      storage_path: `local/${category}/${file.name}`,
      public_url: dataUrl,
      caption: '',
      created_at: new Date(Date.now() + i).toISOString(),
    };

    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(LOCAL_STORE_NAME, 'readwrite');
      tx.objectStore(LOCAL_STORE_NAME).put(photo);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });

    uploaded.push(photo);
    onProgress?.(i + 1, total);
  }

  return uploaded;
}

export async function deletePosePhoto(photo: PosePhoto): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    const { error: storageError } = await supabase.storage
      .from(BUCKET_NAME)
      .remove([photo.storage_path]);

    if (storageError) {
      throw new Error(`Gagal menghapus file: ${storageError.message}`);
    }

    const { error: dbError } = await supabase
      .from(TABLE_NAME)
      .delete()
      .eq('id', photo.id);

    if (dbError) {
      throw new Error(`Gagal menghapus data foto: ${dbError.message}`);
    }
    return;
  }

  const db = await openLocalDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(LOCAL_STORE_NAME, 'readwrite');
    tx.objectStore(LOCAL_STORE_NAME).delete(photo.id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}
