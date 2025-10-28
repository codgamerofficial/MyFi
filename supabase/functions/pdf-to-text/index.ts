import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { GoogleGenerativeAI } from 'https://esm.sh/@google/generative-ai'

// Get the API key from the environment variables
const GOOGLE_AI_API_KEY = Deno.env.get('GOOGLE_AI_API_KEY')
const genAI = new GoogleGenerativeAI(GOOGLE_AI_API_KEY);
const model = genAI.getGenerativeModel({ model: 'gemini-pro-vision' });

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type' } })
  }

  try {
    const { filePath } = await req.json()

    // 1. Create a Supabase client
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? ''
    );

    // 2. Download the PDF file from Storage
    const { data: blob, error: downloadError } = await supabaseClient.storage
      .from('documents')
      .download(filePath);
    
    if (downloadError) throw downloadError;

    // 3. Convert the PDF blob to a base64 string for the API
    const pdfData = new Uint8Array(await blob.arrayBuffer());
    const base64Pdf = btoa(String.fromCharCode.apply(null, pdfData));

    // 4. Send the PDF to the Gemini API for text extraction
    const prompt = "Extract all text from this PDF document. Preserve the original formatting as much as possible, including paragraphs and line breaks.";
    const imageParts = [
      {
        inlineData: {
          mimeType: 'application/pdf',
          data: base64Pdf,
        },
      },
    ];

    const result = await model.generateContent([prompt, ...imageParts]);
    const extractedText = result.response.text();

    return new Response(JSON.stringify({ extractedText }), {
      headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type' },
    });

  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type' },
      status: 400,
    });
  }
})
