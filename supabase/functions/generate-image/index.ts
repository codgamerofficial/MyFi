import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { decode } from 'https://deno.land/std@0.208.0/encoding/base64.ts'

const STABILITY_API_KEY = Deno.env.get('sk-2zxee4NE4wkSRkrmi1anVSosVY8GbVEM4TSUn2ijTPIxEmk0')
const ENGINE_ID = 'stable-diffusion-v1-6'
const API_HOST = 'https://api.stability.ai'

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
    const { prompt } = await req.json()

    // 1. Call the Stability AI API to generate the image
    const response = await fetch(
      `${API_HOST}/v1/generation/${ENGINE_ID}/text-to-image`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          Authorization: `Bearer ${STABILITY_API_KEY}`,
        },
        body: JSON.stringify({
          text_prompts: [{ text: prompt }],
          cfg_scale: 7,
          height: 1024,
          width: 1024,
          samples: 1,
          steps: 30,
        }),
      }
    )

    if (!response.ok) {
      throw new Error(`Non-200 response: ${await response.text()}`)
    }

    const responseJSON = await response.json()
    const image = responseJSON.artifacts[0]
    
    // 2. Upload the generated image to Supabase Storage
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? ''
    )

    const fileName = `generated/${prompt.replace(/ /g, '_')}_${Date.now()}.png`
    const { error: uploadError } = await supabaseClient.storage
      .from('documents') // Reusing the 'documents' bucket for simplicity
      .upload(fileName, decode(image.base64), {
        contentType: 'image/png',
      })

    if (uploadError) {
      throw uploadError
    }

    // 3. Get the public URL of the uploaded image
    const { data: { publicUrl } } = supabaseClient.storage
      .from('documents')
      .getPublicUrl(fileName)

    return new Response(
      JSON.stringify({ imageUrl: publicUrl }),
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
