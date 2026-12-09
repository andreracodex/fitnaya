-- Update default tenant branding colors to Fitnaya Neon-Lime athletic theme
ALTER TABLE tenants
    ALTER COLUMN primary_color SET DEFAULT '#bffe00',
    ALTER COLUMN secondary_color SET DEFAULT '#191a24';
