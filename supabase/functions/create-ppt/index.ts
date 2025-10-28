import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import PptxGenJS from 'https://esm.sh/pptxgenjs@3.12.0'

console.log('Hello from Create PPT Function!')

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
    const { text } = await req.json()

    // 1. Create a new presentation
    const pptx = new PptxGenJS();

    // 2. Parse the input text and create slides
    // We'll split the text by '---' to create new slides
    const slides = text.split('---');
    slides.forEach((slideContent: string) => {
      const slide = pptx.addSlide();
      // We'll split by newline to separate title from body
      const [title, ...body] = slideContent.trim().split('\n');
      slide.addText(title || '', { x: 0.5, y: 0.25, fontSize: 36, bold: true });
      slide.addText(body.join('\n') || '', { x: 0.5, y: 1.5, fontSize: 18 });
    });

    // 3. Generate the presentation as a buffer (ArrayBuffer)
    const pptxBuffer = await pptx.write({ outputType: 'arraybuffer' });
    const fileContent = new Blob([pptxBuffer], { type: 'application/vnd.openxmlformats-officedocument.presentationml.presentation' });

    // 4. Upload to Supabase Storage
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? ''
    );
    const fileName = `presentations/presentation_${Date.now()}.pptx`;
    const { error: uploadError } = await supabaseClient.storage
      .from('documents')
      .upload(fileName, fileContent);

    if (uploadError) throw uploadError;

    // 5. Get the public URL
    const { data: { publicUrl } } = supabaseClient.storage
      .from('documents')
      .getPublicUrl(fileName);

    return new Response(JSON.stringify({ publicUrl }), {
      headers: { 
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*', 
        'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type'
      },
    });

  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type' },
      status: 400,
    });
  }
})
