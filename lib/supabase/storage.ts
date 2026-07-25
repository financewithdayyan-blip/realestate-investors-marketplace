// getPublicUrl on the storage client is a pure string operation (no network
// call), so this works identically on the server or in the browser without
// needing a Supabase client instance.
export function getPhotoUrl(path: string) {
  // Seed/dummy data stores full external image URLs directly rather than a
  // Storage bucket path — pass those through unchanged.
  if (path.startsWith('http://') || path.startsWith('https://')) return path;
  return `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/listing-photos/${path}`;
}

export function getAvatarUrl(path: string) {
  return `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/avatars/${path}`;
}
