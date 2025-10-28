import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import * as XLSX from 'https://esm.sh/xlsx@0.18.5'
import 'https://deno.land/x/xhr@0.1.0/mod.ts' // Polyfill for XLSX library

console.log('Hello from CSV to Excel Function!')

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
    const { filePath } = await req.json()

    // 1. Create a Supabase client
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? ''
    );

    // 2. Download the CSV file from Storage
    const { data: blob, error: downloadError } = await supabaseClient.storage
      .from('documents')
      .download(filePath);
    
    if (downloadError) throw downloadError;

    // 3. Convert CSV blob to an Excel workbook
    const csvData = await blob.text();
    const workbook = XLSX.read(csvData, { type: 'binary' });
    const xlsxBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
    const fileContent = new Blob([new Uint8Array(xlsxBuffer)], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });

    // 4. Upload the new Excel file to Storage
    const newFilePath = `converted/${filePath.split('/').pop().replace('.csv', '')}_${Date.now()}.xlsx`;
    const { error: uploadError } = await supabaseClient.storage
      .from('documents')
      .upload(newFilePath, fileContent);

    if (uploadError) throw uploadError;

    // 5. Get the public URL of the new file
    const { data: { publicUrl } } = supabaseClient.storage
      .from('documents')
      .getPublicUrl(newFilePath);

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
