import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { decode } from 'https://deno.land/std@0.208.0/encoding/base64.ts'

const STABILITY_API_KEY = Deno.env.get('STABILITY_API_KEY')
const STABILITY_API_HOST = 'https://api.stability.ai'

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type' } })
  }

  try {
    const { script } = await req.json()

    // Create a Supabase client with the user's auth token to act on their behalf
    const authHeader = req.headers.get('Authorization')!
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      { global: { headers: { Authorization: authHeader } } }
    )

    // 1. Create a new job record in the database
    const { data: job, error: dbError } = await supabaseClient
      .from('video_jobs')
      .insert({ prompt: script, status: 'generating' })
      .select()
      .single();
    if (dbError) throw dbError;
    const jobId = job.id;

    // 2. Generate an initial image from the script
    const imageResponse = await fetch(
      `${STABILITY_API_HOST}/v1/generation/stable-diffusion-v1-6/text-to-image`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          Authorization: `Bearer ${STABILITY_API_KEY}`,
        },
        body: JSON.stringify({
          text_prompts: [{ text: script }],
          cfg_scale: 7, height: 576, width: 1024, samples: 1, steps: 30,
        }),
      }
    );
    if (!imageResponse.ok) throw new Error(`Stability AI image error: ${await imageResponse.text()}`);
    const imageJSON = await imageResponse.json();
    const image_data = decode(imageJSON.artifacts[0].base64);

    // 3. Start the video generation with a webhook callback
    const formData = new FormData();
    formData.append('image', new Blob([image_data], { type: 'image/png' }), 'image.png');
    
    const webhookUrl = `${Deno.env.get('SUPABASE_URL')}/functions/v1/video-result?jobId=${jobId}`;
    
    await fetch(
      `${STABILITY_API_HOST}/v2beta/generation/image-to-video`,
      {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          Authorization: `Bearer ${STABILITY_API_KEY}`,
          'X-Stability-Webhook-Url': webhookUrl,
        },
        body: formData,
      }
    );
    
    // 4. Immediately return the job ID to the app
    return new Response(JSON.stringify({ jobId }), {
      headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type' },
    });

  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type' },
      status: 400,
    });
  }
})
