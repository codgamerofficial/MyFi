CREATE TABLE video_jobs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id),
  prompt TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  video_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE video_jobs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow users to see their own video jobs" ON video_jobs
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Allow users to create video jobs" ON video_jobs
  FOR INSERT WITH CHECK (auth.uid() = user_id);
