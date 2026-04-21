/*
  # Viral Os - Mystery & Paranormal Archive Schema

  ## Tables
  - `posts` — Paranormal content archive entries
    - id (uuid, pk)
    - title (text) — Case title
    - description (text) — Incident description
    - media_url (text) — Image/video URL
    - category (text) — UFO, Ghost, Cryptid, etc.
    - tags (text[]) — Searchable tags
    - views (integer) — View count
    - likes (integer) — Like count
    - is_published (boolean) — Moderation flag
    - created_at (timestamptz)

  ## Security
  - RLS enabled on posts
  - Public SELECT policy checks is_published = true
  - Public INSERT allowed for content submission
*/

CREATE TABLE IF NOT EXISTS posts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL DEFAULT '',
  description text DEFAULT '',
  media_url text DEFAULT '',
  category text NOT NULL DEFAULT 'Unknown',
  tags text[] DEFAULT '{}',
  views integer DEFAULT 0,
  likes integer DEFAULT 0,
  is_published boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE posts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can view published posts"
  ON posts FOR SELECT
  USING (is_published = true);

CREATE POLICY "Anyone can submit posts for review"
  ON posts FOR INSERT
  WITH CHECK (is_published = false OR is_published = true);

CREATE INDEX IF NOT EXISTS posts_category_idx ON posts(category);
CREATE INDEX IF NOT EXISTS posts_created_at_idx ON posts(created_at DESC);

-- Seed data: paranormal archive entries
INSERT INTO posts (title, description, media_url, category, tags, views, likes) VALUES
(
  'Unidentified Aerial Phenomenon — Case #4471',
  'Witnesses reported a triangular formation of lights hovering silently over the forest canopy for approximately 4 minutes before accelerating beyond visual range. No conventional aircraft could perform the observed maneuvers.',
  'https://images.pexels.com/photos/1169754/pexels-photo-1169754.jpeg?auto=compress&cs=tinysrgb&w=800',
  'UAP',
  ARRAY['triangle', 'formation', 'silent', 'forest', 'nighttime'],
  48291,
  3847
),
(
  'Spectral Entity — Abandoned Asylum, Ward 7',
  'Thermal imaging captured an anomalous humanoid silhouette in a room sealed since 1983. Temperature differential of -12°C in an otherwise 21°C environment. No heat source present.',
  'https://images.pexels.com/photos/3075993/pexels-photo-3075993.jpeg?auto=compress&cs=tinysrgb&w=800',
  'Ghost',
  ARRAY['thermal', 'asylum', 'humanoid', 'cold-spot'],
  31044,
  2109
),
(
  'Cryptid Track Evidence — Pacific Northwest',
  'Plaster casts of bipedal tracks measuring 43cm in length recovered from a mudslide site. Stride pattern inconsistent with any known species. Dermal ridge analysis ongoing.',
  'https://images.pexels.com/photos/1770775/pexels-photo-1770775.jpeg?auto=compress&cs=tinysrgb&w=800',
  'Cryptid',
  ARRAY['bigfoot', 'tracks', 'bipedal', 'pacific-northwest'],
  22873,
  1654
),
(
  'Signal Anomaly — Deep Space Array Intercept',
  'Narrow-band signal at 1420 MHz detected for 72 seconds. Pattern analysis reveals non-random structure repeating at 17.3 second intervals. Origin: constellation Sagittarius. Signal has not recurred.',
  'https://images.pexels.com/photos/2159/flight-sky-earth-space.jpg?auto=compress&cs=tinysrgb&w=800',
  'Signal',
  ARRAY['radio-signal', 'seti', '1420mhz', 'space', 'sagittarius'],
  67382,
  5201
),
(
  'Shadow Entity — Moscow Metro, Station Closed',
  'Security footage from decommissioned Station 17 shows a figure traversing the tunnel at speeds exceeding 80km/h on foot. Footage authenticated by three independent forensic labs.',
  'https://images.pexels.com/photos/1486222/pexels-photo-1486222.jpeg?auto=compress&cs=tinysrgb&w=800',
  'Shadow',
  ARRAY['shadow-entity', 'metro', 'speed-anomaly', 'cctv'],
  41920,
  3321
),
(
  'Temporal Anomaly — Desert Corridor, AZ-303',
  'Motorist reports a 4-hour gap in journey time covering only 12 miles. Vehicle fuel consumption indicates 380 miles traveled. GPS logs corrupted. No medical explanation found.',
  'https://images.pexels.com/photos/3617500/pexels-photo-3617500.jpeg?auto=compress&cs=tinysrgb&w=800',
  'Time',
  ARRAY['time-loss', 'missing-time', 'desert', 'abduction'],
  29174,
  2890
);
