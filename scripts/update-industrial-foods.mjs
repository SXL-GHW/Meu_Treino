import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const OUTPUT = resolve(ROOT, 'data/industrial-products.json');
const API = 'https://br.openfoodfacts.org/api/v2/search';
const CONTACT = process.env.MEUTREINO_CONTACT;
if (!CONTACT || !/^https:\/\//i.test(CONTACT)) throw new Error('Configure MEUTREINO_CONTACT com a URL do repositório GitHub para identificar o aplicativo na Open Food Facts.');
const USER_AGENT = `MeuTreino-Web/1.27.0 (${CONTACT})`;
const PAGE_SIZE = 100;
const MAX_PAGES = 5;
const MIN_INTERVAL_MS = 6_500;
const FIELDS = [
  'code', 'product_name', 'product_name_pt', 'generic_name', 'generic_name_pt',
  'brands', 'quantity', 'serving_size', 'nutriments', 'nutrition_data_per',
  'image_front_small_url', 'image_front_url', 'categories', 'countries',
  'countries_tags', 'last_modified_t',
].join(',');

const sleep = (ms) => new Promise((resolveSleep) => setTimeout(resolveSleep, ms));
let lastRequestAt = 0;

async function readExisting() {
  try {
    const value = JSON.parse(await readFile(OUTPUT, 'utf8'));
    return Array.isArray(value?.products) ? value : null;
  } catch {
    return null;
  }
}

function numericValue(nutriments, keys) {
  for (const key of keys) {
    const raw = nutriments?.[key];
    if (raw !== null && raw !== undefined && raw !== '' && Number.isFinite(Number(raw))) {
      return Number(raw);
    }
  }
  return null;
}

function isBrazilianMarket(product) {
  const countries = `${product?.countries ?? ''} ${(product?.countries_tags ?? []).join(' ')}`;
  return /(?:^|[\s,;])(?:brazil|brasil|en:brazil|pt:brasil)(?:$|[\s,;])/i.test(countries);
}

function servingSize(value) {
  const match = String(value ?? '').match(/(\d+(?:[.,]\d+)?)\s*(kg|g|gr|ml|l|cl)\b/i);
  if (!match) return null;
  let amount = Number(match[1].replace(',', '.'));
  const unit = match[2].toLowerCase();
  if (!Number.isFinite(amount) || amount <= 0) return null;
  if (unit === 'kg' || unit === 'l') amount *= 1000;
  if (unit === 'cl') amount *= 10;
  return { amount, unit: ['ml', 'l', 'cl'].includes(unit) ? 'ml' : 'g' };
}

function mapProduct(product) {
  if (!product || typeof product !== 'object' || !isBrazilianMarket(product)) return null;
  const name = String(product.product_name_pt || product.product_name || product.generic_name_pt || product.generic_name || '').trim();
  const barcode = String(product.code || '').replace(/\D/g, '');
  if (!name || !/^\d{8,14}$/.test(barcode)) return null;

  const nutriments = product.nutriments || {};
  const perMl = String(product.nutrition_data_per || '').toLowerCase().includes('ml')
    || ['energy-kcal_100ml', 'energy-kj_100ml', 'proteins_100ml', 'carbohydrates_100ml', 'fat_100ml']
      .some((key) => nutriments[key] !== undefined && nutriments[key] !== null && nutriments[key] !== '');
  const suffix = perMl ? '100ml' : '100g';

  let kcal = numericValue(nutriments, [`energy-kcal_${suffix}`, `energy-kcal_value_${suffix}`]);
  if (kcal === null) {
    const kj = numericValue(nutriments, [`energy-kj_${suffix}`, `energy_${suffix}`]);
    if (kj !== null) kcal = kj / 4.184;
  }
  const protein = numericValue(nutriments, [`proteins_${suffix}`]);
  const carbs = numericValue(nutriments, [`carbohydrates_${suffix}`]);
  const fat = numericValue(nutriments, [`fat_${suffix}`]);
  const fiber = numericValue(nutriments, [`fiber_${suffix}`]);
  let sodiumMg = numericValue(nutriments, [`sodium_${suffix}`]);
  if (sodiumMg !== null) sodiumMg *= 1000;
  else {
    const salt = numericValue(nutriments, [`salt_${suffix}`]);
    sodiumMg = salt === null ? null : salt * 400;
  }

  // Exclude incomplete or implausible values instead of filling gaps with zeroes or estimates.
  if ([kcal, protein, carbs, fat].some((v) => v === null || !Number.isFinite(v) || v < 0)) return null;
  if (kcal > 900 || [protein, carbs, fat].some((v) => v > 100) || protein + carbs + fat > 110) return null;

  const portion = servingSize(product.serving_size);
  const servingAmount = portion && portion.unit === (perMl ? 'ml' : 'g') ? portion.amount : 100;
  const lastModified = Number(product.last_modified_t);
  const categoryDetails = String(product.categories || '').split(',').map((v) => v.trim()).filter(Boolean).slice(0, 2).join(' · ');

  return {
    id: `off-${barcode}`,
    barcode,
    name,
    brand: String(product.brands || '').split(',')[0].trim(),
    packageSize: String(product.quantity || '').trim(),
    servingSize: String(product.serving_size || '').trim(),
    servingAmount,
    measureUnit: perMl ? 'ml' : 'g',
    nutritionBasis: perMl ? '100ml' : '100g',
    unit: 'porção',
    unitGrams: servingAmount,
    kcal,
    p: protein,
    c: carbs,
    f: fat,
    fiber,
    sodiumMg,
    category: 'Produto industrializado',
    categoryDetails,
    productType: 'industrialized',
    imageUrl: String(product.image_front_small_url || product.image_front_url || '').replace(/^http:/i, 'https:'),
    source: 'Open Food Facts',
    sourceName: 'Open Food Facts',
    sourceType: 'open_food_facts',
    sourceUrl: `https://world.openfoodfacts.org/product/${barcode}`,
    sourceLicense: 'ODbL 1.0 / DbCL 1.0',
    sourceAccessedAt: new Date().toISOString().slice(0, 10),
    sourceRecordUpdatedAt: Number.isFinite(lastModified) && lastModified > 0 ? new Date(lastModified * 1000).toISOString().slice(0, 10) : '',
    sourceVerification: 'community_database',
    sourceRegion: 'Brasil',
    nutritionMissing: [],
    nutritionComplete: true,
    incrementGrams: servingAmount < 15 ? 5 : 25,
  };
}

async function fetchPage(page) {
  const wait = MIN_INTERVAL_MS - (Date.now() - lastRequestAt);
  if (wait > 0) await sleep(wait);
  const params = new URLSearchParams({
    countries_tags_en: 'brazil',
    page: String(page),
    page_size: String(PAGE_SIZE),
    sort_by: 'popularity_key',
    fields: FIELDS,
  });
  lastRequestAt = Date.now();
  const response = await fetch(`${API}?${params.toString()}`, {
    headers: { Accept: 'application/json', 'User-Agent': USER_AGENT },
    signal: AbortSignal.timeout(30_000),
  });
  if (!response.ok) {
    const retryAfter = Number(response.headers.get('retry-after'));
    const error = new Error(`Open Food Facts respondeu HTTP ${response.status} na página ${page}.`);
    error.retryAfterMs = Number.isFinite(retryAfter) && retryAfter > 0 ? retryAfter * 1000 : 65_000;
    throw error;
  }
  const payload = await response.json();
  if (!Array.isArray(payload?.products)) throw new Error(`Resposta inesperada da Open Food Facts na página ${page}.`);
  return payload;
}

const previous = await readExisting();
const productsByBarcode = new Map();
for (const item of previous?.products ?? []) {
  if (item?.barcode && item?.nutritionComplete === true) productsByBarcode.set(String(item.barcode), item);
}

let recordsScanned = 0;
let pagesLoaded = 0;
let totalAvailable = Number(previous?.totalAvailable) || 0;
let interrupted = false;

for (let page = 1; page <= MAX_PAGES; page += 1) {
  let payload;
  try {
    payload = await fetchPage(page);
  } catch (error) {
    if (error.retryAfterMs && page > 1) {
      console.warn(`${error.message} A importação será encerrada mantendo os registros anteriores e os já coletados.`);
      interrupted = true;
      break;
    }
    if (error.retryAfterMs) {
      console.warn(`${error.message} Aguardando e tentando esta página uma vez.`);
      await sleep(error.retryAfterMs);
      try { payload = await fetchPage(page); }
      catch (retryError) {
        console.error(retryError.message);
        if (productsByBarcode.size) { interrupted = true; break; }
        throw retryError;
      }
    } else if (productsByBarcode.size) {
      console.warn(`${error.message} A importação parcial será preservada.`);
      interrupted = true;
      break;
    } else {
      throw error;
    }
  }

  pagesLoaded = page;
  recordsScanned += payload.products.length;
  totalAvailable = Number(payload.count) || totalAvailable;
  for (const candidate of payload.products) {
    const food = mapProduct(candidate);
    if (food) productsByBarcode.set(food.barcode, food);
  }
  console.log(`Página ${page}/${MAX_PAGES}: ${recordsScanned} registros avaliados; ${productsByBarcode.size} produtos válidos acumulados.`);
  if (payload.products.length < PAGE_SIZE) break;
}

if (!productsByBarcode.size) throw new Error('Nenhum produto com dados nutricionais completos foi localizado; o arquivo existente foi preservado.');

const products = [...productsByBarcode.values()].sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
const previousProductSnapshot = JSON.stringify((previous?.products ?? []).slice().sort((a, b) => String(a.barcode).localeCompare(String(b.barcode))));
const newProductSnapshot = JSON.stringify(products.slice().sort((a, b) => String(a.barcode).localeCompare(String(b.barcode))));
const changed = previousProductSnapshot !== newProductSnapshot;
const result = {
  schemaVersion: 1,
  source: 'Open Food Facts',
  license: 'ODbL 1.0 / DbCL 1.0',
  countryFilter: 'Brazil',
  generatedAt: changed ? new Date().toISOString() : (previous?.generatedAt || new Date().toISOString()),
  pagesLoaded,
  recordsScanned,
  totalAvailable,
  importedProductCount: products.length,
  latestRunPartial: interrupted,
  products,
};

await mkdir(dirname(OUTPUT), { recursive: true });
await writeFile(OUTPUT, `${JSON.stringify(result, null, 2)}\n`, 'utf8');
console.log(`Catálogo salvo: ${products.length} produtos industrializados válidos; ${recordsScanned} registros examinados nesta execução.`);
console.log(changed ? 'O conjunto de produtos foi alterado.' : 'Nenhuma alteração nos produtos em relação à execução anterior.');
