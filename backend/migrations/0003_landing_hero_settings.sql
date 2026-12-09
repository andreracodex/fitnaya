CREATE TABLE IF NOT EXISTS platform_settings (
    key VARCHAR(80) PRIMARY KEY,
    value JSONB NOT NULL,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO platform_settings (key, value)
VALUES (
    'landing_hero',
    '{
      "line1_before": "Sculpt",
      "line1_accent": "Your",
      "line1_after": "Body,",
      "line2_before": "Elevate",
      "line2_accent": "Your",
      "line2_after": "Spirit",
      "image_url": null,
      "social_count": "12k+",
      "social_label": "Happy Spirits",
      "cta_label": "Let''s Start >>>",
      "cta_to": "/register",
      "slides": [
        { "hours": "1.5", "kcal": "550", "poses": "20", "sets": "5" },
        { "hours": "2.0", "kcal": "720", "poses": "24", "sets": "6" },
        { "hours": "1.0", "kcal": "410", "poses": "16", "sets": "4" }
      ]
    }'::jsonb
)
ON CONFLICT (key) DO NOTHING;
