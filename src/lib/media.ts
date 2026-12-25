/// <reference types="vite/client" />
export const url = import.meta.env.VITE_SUPABASE_URL;
export const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
export const configured = Boolean(url && key);
export const bucket = 'artwork';
export const storage = url + '/storage/v1/object/public/' + bucket + '/';
export const collectionImage = (name: string) =>
  import.meta.env.VITE_CLOUD_IMAGES === 'true'
    ? storage + 'collection-v1/' + name.replaceAll('/', '-')
    : '/media-v1/' + name;
