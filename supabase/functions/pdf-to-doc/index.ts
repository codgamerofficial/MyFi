import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { GoogleGenerativeAI } from 'https://esm.sh/@google/generative-ai'

// --- Initialize AI Client ---
const GOOGLE_AI_API_KEY = Deno.env.get('GAIzaSyBvR0CixLnTdS0j1yHXjA9VwFd969u3Fxk')
const genAI = new GoogleGenerativeAI(GOOGLE_AI_API_KEY);
const model = genAI.getGenerativeModel({ model: 'gemini-pro-vision' });

console.log('Hello from PDF to Doc Function!')

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type' } })
  }

  try {
    const { filePath, format } = await req.json()

    // 1. Create a Supabase client and download the PDF
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? ''
    );
    const { data: blob, error: downloadError } = await supabaseClient.storage.from('documents').download(filePath);
    if (downloadError) throw downloadError;

    // 2. Extract and re-format the content using Gemini
    const pdfData = new Uint8Array(await blob.arrayBuffer());
    const base64Pdf = btoa(String.fromCharCode.apply(null, pdfData));
    const prompt = `Extract all the content from this PDF and re-format it as a clean, well-structured Markdown document. Use appropriate headings, lists, and paragraphs. The final output should be suitable for saving as a ${format} document.`;
    const imageParts = [{ inlineData: { mimeType: 'application/pdf', data: base64Pdf } }];
    const result = await model.generateContent([prompt, ...imageParts]);
    const formattedText = result.response.text();

    // 3. Create the new document file and upload it
    const fileContent = new Blob([formattedText], { type: 'text/markdown' });
    const newFileName = `converted/${filePath.split('/').pop()}_${Date.now()}.md`;
    const { error: uploadError } = await supabaseClient.storage
      .from('documents')
      .upload(newFileName, fileContent);
    if (uploadError) throw uploadError;

    // 4. Return the public URL of the new document
    const { data: { publicUrl } } = supabaseClient.storage.from('documents').getPublicUrl(newFileName);

    return new Response(JSON.stringify({ publicUrl }), {
      headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type' },
    });

  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type' },
      status: 400,
    });
  }
})
