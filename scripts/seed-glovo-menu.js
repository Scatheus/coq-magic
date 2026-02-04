/**
 * Seed menu_items from Glovo CSV.
 * Reads glovoapp (2).csv, extracts every item (Image, Title, Price, Description per row),
 * maps to Supabase menu_items (title, description, price, category, image_url), bulk inserts.
 *
 * Usage:
 *   Set REACT_APP_SUPABASE_URL and REACT_APP_SUPABASE_ANON_KEY (e.g. in .env.development), then:
 *   npm run seed-glovo
 *   or: node scripts/seed-glovo-menu.js
 *
 * Options:
 *   DRY_RUN=1  - Parse CSV and print item count (no insert). No Supabase env needed.
 *   CLEAR_MENU=1 - Delete all menu_items before insert (use with care; RLS must allow delete).
 */

const fs = require('fs');
const path = require('path');

// Load env: try .env, .env.example, .env.local, .env.development, .env.development.local (later overrides earlier)
const rootDir = path.join(__dirname, '..');
['.env', '.env.example', '.env.local', '.env.development', '.env.development.local'].forEach((file) => {
  const p = path.join(rootDir, file);
  if (fs.existsSync(p)) {
    try {
      require('dotenv').config({ path: p });
    } catch (_) {}
  }
});

const { createClient } = require('@supabase/supabase-js');

const CSV_PATH = path.join(__dirname, '..', 'glovoapp (2).csv');
const BATCH_SIZE = 50;

// Glovo section name -> menu category (slug used in app)
const SECTION_TO_CATEGORY = {
  'Top des ventes': 'poulet',
  'Nos Salades': 'salade',
  'Nos Plats': 'poulet',
  'Nos Sandwichs': 'accompagnement',
  'Nos Grillades Au Feu De Bois': 'grillade',
  'Menu': 'menu',
  'Nos Jus 100% Naturels': 'jus',
  'Nos Desserts': 'accompagnement',
  'Boissons Fraîches & Chaudes': 'boissons',
  'Boissons': 'boissons',
};

function parseCSVLine(line) {
  const out = [];
  let cur = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (c === '"') {
      if (inQuotes && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (c === ',' && !inQuotes) {
      out.push(cur.trim());
      cur = '';
    } else {
      cur += c;
    }
  }
  out.push(cur.trim());
  return out;
}

function parsePrice(str) {
  if (!str || typeof str !== 'string') return null;
  // "200,00 MAD" or "200,00  MAD" -> 200.00
  const cleaned = str.replace(/\s*MAD\s*$/i, '').replace(',', '.').trim();
  const n = parseFloat(cleaned);
  return Number.isFinite(n) ? n : null;
}

function getCategory(sectionName) {
  return SECTION_TO_CATEGORY[sectionName] || 'accompagnement';
}

/**
 * Extract all menu items from CSV rows.
 * Row structure: [sectionName, image1, title1, price1, desc1, image2, title2, price2, desc2, ...]
 */
function extractItemsFromCSV(lines) {
  const items = [];
  for (let r = 1; r < lines.length; r++) {
    const line = lines[r];
    if (!line.trim()) continue;
    const cells = parseCSVLine(line);
    const section = (cells[0] || '').trim();
    if (!section) continue;
    const category = getCategory(section);
    for (let i = 1; i + 3 < cells.length; i += 4) {
      const imageUrl = (cells[i] || '').trim();
      const title = (cells[i + 1] || '').trim();
      const priceStr = (cells[i + 2] || '').trim();
      const description = (cells[i + 3] || '').trim();
      if (!title) break;
      const price = parsePrice(priceStr);
      if (price === null) continue;
      items.push({
        title,
        description: description || '',
        price,
        category,
        image_url: imageUrl || '',
        is_available: true,
        is_featured: false,
      });
    }
  }
  return items;
}

async function main() {
  if (!fs.existsSync(CSV_PATH)) {
    console.error('CSV not found:', CSV_PATH);
    process.exit(1);
  }

  const raw = fs.readFileSync(CSV_PATH, 'utf8');
  const lines = raw.split(/\r?\n/).filter(l => l.length > 0);
  const items = extractItemsFromCSV(lines);
  console.log('Extracted', items.length, 'items from CSV.');

  if (process.env.DRY_RUN === '1') {
    console.log('DRY_RUN: first 3 items:', JSON.stringify(items.slice(0, 3), null, 2));
    return;
  }

  const url = process.env.REACT_APP_SUPABASE_URL || process.env.SUPABASE_URL;
  // Service role key bypasses RLS (required for insert/delete from script). Get from Supabase Dashboard > Settings > API.
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const anonKey = process.env.REACT_APP_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY;
  const key = serviceKey || anonKey;
  if (!url || !key || url === 'YOUR_SUPABASE_URL') {
    console.error('Set REACT_APP_SUPABASE_URL and either:');
    console.error('  SUPABASE_SERVICE_ROLE_KEY (recommended for this script; bypasses RLS), or');
    console.error('  REACT_APP_SUPABASE_ANON_KEY (may fail if RLS blocks insert/delete).');
    console.error('Add them to .env or .env.development (do not commit service_role key).');
    process.exit(1);
  }

  const supabase = createClient(url, key);

  if (process.env.CLEAR_MENU === '1') {
    console.log('CLEAR_MENU=1: deleting existing menu_items...');
    const { error } = await supabase.from('menu_items').delete().neq('id', '00000000-0000-0000-0000-000000000000');
    if (error) {
      console.warn('Delete failed (RLS may block):', error.message);
      console.warn('Proceeding to insert anyway. You may have duplicates; clear menu_items in Supabase Dashboard if needed.');
    } else {
      console.log('Cleared.');
    }
  }

  let inserted = 0;
  for (let i = 0; i < items.length; i += BATCH_SIZE) {
    const batch = items.slice(i, i + BATCH_SIZE);
    const { data, error } = await supabase.from('menu_items').insert(batch).select('id');
    if (error) {
      console.error('Insert error:', error.message);
      process.exit(1);
    }
    inserted += (data && data.length) || batch.length;
    console.log('Inserted', inserted, '/', items.length);
  }
  console.log('Done. Total inserted:', inserted);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
