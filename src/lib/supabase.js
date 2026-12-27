import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';

// Mesma base da plataforma (yojbnqwrpwpiczzqrejd) — o dono cria o acesso do
// funcionário em /employee-users e o funcionário entra aqui com esse e-mail/senha.
const SUPABASE_URL = 'https://yojbnqwrpwpiczzqrejd.supabase.co';
const SUPABASE_ANON_KEY =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InlvamJucXdycHdwaWN6enFyZWpkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzc2NTM0MDMsImV4cCI6MjA5MzIyOTQwM30.rndeRbZ9t-8uZRvdOL7uXNSnFceM8dacg0zlZVktXD4';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});
