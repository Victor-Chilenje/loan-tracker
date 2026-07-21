import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://nybojpgmuofixdzrnwsc.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im55Ym9qcGdtdW9maXhkenJud3NjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjU5MDU5NjgsImV4cCI6MjA4MTQ4MTk2OH0.VsHRscxb00XNJj5C2Nh_UDSMCXaki4MA9obQcChLAng';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);