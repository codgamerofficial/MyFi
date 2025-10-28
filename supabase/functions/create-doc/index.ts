// Follow this guide to create a Supabase client for use in your Edge Function:
// https://supabase.com/docs/functions/auth#create-a-supabase-client

import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

console.log('Hello from Create Doc Function!')

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { 
      headers: { 
        'Access-Control-Allow-Origin': '*', 
        'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type' 
      } 
    })
  }

  try {
    const { text, format } = await req.json()

    // In a real application, you would use a library to generate the document
    // based on the text and format. For now, we'll just use the raw text as the file content.
    const fileContent = new Blob([text], { type: 'text/plain' });
    const fileName = `document_${Date.now()}.${format === 'Word' ? 'docx' : 'txt'}`;

    // Create a Supabase client with the user's auth token
    const authHeader = req.headers.get('Authorization')!
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      { global: { headers: { Authorization: authHeader } } }
    )

    // Upload the file to the 'documents' bucket
    const { data, error } = await supabaseClient
      .storage
      .from('documents')
      .upload(fileName, fileContent);

    if (error) {
      throw error;
    }

    // Get the public URL of the uploaded file
    const { data: { publicUrl } } = supabaseClient
      .storage
      .from('documents')
      .getPublicUrl(fileName);

    return new Response(
      JSON.stringify({ publicUrl }),
      {
        headers: { 
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*', 
          'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type'
        },
      }
    )
  } catch (error) {
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        headers: { 
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*', 
          'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type'
        },
        status: 400,
      }
    )
  }
})
