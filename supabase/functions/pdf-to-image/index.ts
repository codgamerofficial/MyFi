import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { GoogleGenerativeAI } from 'https://esm.sh/@google/generative-ai'
import { decode } from 'https://deno.land/std@0.208.0/encoding/base64.ts'

// --- Initialize AI Clients ---
// CORRECT: Get the secret keys by their NAME.
// This is secure because the keys are not stored in the code.
const GOOGLE_AI_API_KEY = Deno.env.get('AIzaSyBvR0CixLnTdS0j1yHXjA9VwFd969u3Fxk')
const genAI = new GoogleGenerativeAI(GOOGLE_AI_API_KEY);
const geminiModel = genAI.getGenerativeModel({ model: 'gemini-pro-vision' });

const STABILITY_API_KEY = Deno.env.get('sk-2zxee4NE4wkSRkrmi1anVSosVY8GbVEM4TSUn2ijTPIxEmk0')
const STABILITY_ENGINE_ID = 'stable-diffusion-v1-6'
const STABILITY_API_HOST = 'https://api.stability.ai'

console.log('Hello from PDF to Image Function!')

serve(async (req) => {
  // ... (rest of the function remains the same)
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type' } })
  }

  try {
    const { filePath } = await req.json()

    // 1. Create a Supabase client and download the PDF
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? ''
    );
    const { data: blob, error: downloadError } = await supabaseClient.storage.from('documents').download(filePath);
    if (downloadError) throw downloadError;

    // 2. Get a visual description from Gemini
    const pdfData = new Uint8Array(await blob.arrayBuffer());
    const base64Pdf = btoa(String.fromCharCode.apply(null, pdfData));
    const prompt = "Provide a detailed visual description of the first page of this document. Describe the layout, colors, and any imagery. This description will be used as a prompt for an AI image generator.";
    const imageParts = [{ inlineData: { mimeType: 'application/pdf', data: base64Pdf } }];
    const result = await geminiModel.generateContent([prompt, ...imageParts]);
    const description = result.response.text();

    // 3. Generate an image from the description using Stability AI
    const stabilityResponse = await fetch(
      `${STABILITY_API_HOST}/v1/generation/${STABILITY_ENGINE_ID}/text-to-image`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          Authorization: `Bearer ${STABILITY_API_KEY}`,
        },
        body: JSON.stringify({
          text_prompts: [{ text: `A high-resolution, professional image based on this description: ${description}` }],
          cfg_scale: 7, height: 1024, width: 1024, samples: 1, steps: 30,
        }),
      }
    );
    if (!stabilityResponse.ok) throw new Error(`Stability AI error: ${await stabilityResponse.text()}`);
    const responseJSON = await stabilityResponse.json();
    const image = responseJSON.artifacts[0];

    // 4. Upload the new image to Storage
    const newFileName = `generated/${filePath.split('/').pop()}_${Date.now()}.png`;
    const { error: uploadError } = await supabaseClient.storage
      .from('documents')
      .upload(newFileName, decode(image.base64), { contentType: 'image/png' });
    if (uploadError) throw uploadError;

    // 5. Return the public URL
    const { data: { publicUrl } } = supabaseClient.storage.from('documents').getPublicUrl(newFileName);

    return new Response(JSON.stringify({ imageUrl: publicUrl }), {
      headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type' },
    });

  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type' },
      status: 400,
    });
  }
})
