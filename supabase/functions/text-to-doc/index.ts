import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { GoogleGenerativeAI } from 'https://esm.sh/@google/generative-ai'

const GOOGLE_AI_API_KEY = Deno.env.get('AIzaSyBvR0CixLnTdS0j1yHXjA9VwFd969u3Fxk')
const genAI = new GoogleGenerativeAI(GOOGLE_AI_API_KEY);
const model = genAI.getGenerativeModel({ model: 'gemini-pro' });

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type' } })
  }

  try {
    const { text, format } = await req.json()

    // 1. Use the Gemini API to format the text as a document
    const prompt = `Format the following text as a well-structured document, using Markdown for titles, headings, and lists. The document should be ready for export to a ${format} file.\n\n${text}`;
    
    const result = await model.generateContent(prompt);
    const formattedText = result.response.text();

    // 2. Create the document file
    const fileContent = new Blob([formattedText], { type: 'text/markdown' });
    const fileName = `documents/document_${Date.now()}.md`;

    // 3. Upload to Supabase Storage
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? ''
    );
    const { error: uploadError } = await supabaseClient.storage
      .from('documents')
      .upload(fileName, fileContent);

    if (uploadError) throw uploadError;

    // 4. Get the public URL
    const { data: { publicUrl } } = supabaseClient.storage
      .from('documents')
      .getPublicUrl(fileName);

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
