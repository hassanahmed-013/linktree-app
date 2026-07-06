const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://gvxnimjnavopixexgqvd.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imd2eG5pbWpuYXZvcGl4ZXhncXZkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODI3MDUxNTMsImV4cCI6MjA5ODI4MTE1M30.Jy1byisSldEG1TZUX08BoKdT9dn4qm0gfjgCGKfCu4I';

const supabase = createClient(supabaseUrl, supabaseKey);

async function run() {
  const { data, error } = await supabase.auth.signInWithPassword({
    email: 'admin_test@example.com',
    password: 'AdminTest123!'
  });
  if (error) {
    console.error('Sign in error:', error);
    return;
  }
  const userId = data.user.id;
  console.log('Logged in as:', userId);

  const { error: updateError } = await supabase
    .from('profiles')
    .update({ role: 'super_admin' })
    .eq('id', userId);

  if (updateError) {
    console.error('Update error:', updateError);
  } else {
    console.log('Successfully elevated user to super_admin!');
  }
}

run();
