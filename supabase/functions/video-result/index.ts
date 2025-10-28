import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

console.log('Hello from Video Result Webhook!')

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type' } })
  }

  try {
    // Use the new secret name to get the service role key
    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SB_SERVICE_ROLE_KEY') ?? ''
    );

    // Get the unique job ID from the query parameter
    const url = new URL(req.url);
    const jobId = url.searchParams.get('jobId');
    if (!jobId) throw new Error('Job ID is required.');
    
    // The raw video data is in the request body
    const videoBlob = await req.blob();

    // 1. Upload the video to Supabase Storage
    const fileName = `videos/${jobId}.mp4`;
    const { error: uploadError } = await supabaseAdmin.storage
      .from('documents')
      .upload(fileName, videoBlob);
    if (uploadError) throw uploadError;

    // 2. Get the public URL of the uploaded video
    const { data: { publicUrl } } = supabaseAdmin.storage
      .from('documents')
      .getPublicUrl(fileName);

    // 3. Update the database record to notify the app
    const { error: dbError } = await supabaseAdmin
      .from('video_jobs')
      .update({ status: 'completed', video_url: publicUrl })
      .eq('id', jobId);
    if (dbError) throw dbError;

    return new Response(JSON.stringify({ success: true }), {
      headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type' },
    });

  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type' },
      status: 400,
    });
  }
})
