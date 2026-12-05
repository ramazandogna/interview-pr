/* FRONTEND — Test, Live Coding & CS / Süreç */
QB.fe.qs.push(
/* ---------------- TEST ---------------- */
{ id: 'fe-test-pyramid', c: 'test', p: 'P0', s: 0,
  q: `Frontend'de test stratejini nasıl kurarsın? Test piramidi ile testing trophy farkı nedir?`,
  a: `Test piramidi çok sayıda hızlı unit, daha az integration ve az sayıda yavaş E2E test önerir. Frontend'de Kent C. Dodds'un “testing trophy” modeli daha yaygındır: tabanda statik analiz (TypeScript, ESLint), en büyük katman integration (bileşenleri gerçek child'ları ve mock'lanmış ağ katmanıyla birlikte, kullanıcı gibi test etmek), saf mantık için unit test, kritik akışlar (login, ödeme, sepet) için az sayıda E2E. Amaç kapsama yüzdesi değil, refactor'a dayanıklı ve hataları yakalayan güven.`,
  d: `- Unit: saf fonksiyonlar, util'ler, reducer'lar, custom hook mantığı (Vitest/Jest).
- Integration: React Testing Library + MSW; bir form veya sayfa parçasının uçtan uca davranışı.
- E2E: Playwright; gerçek tarayıcı, gerçek (veya staging) backend.
- Ek: visual regression (Chromatic/Playwright screenshot), a11y (axe), contract testleri.`,
  tip: `“Implementation detail test etmem; kullanıcının gördüğünü ve yaptığını test ederim” cümlesi frontend test olgunluğunun özetidir.`,
  rel: ['fe-test-rtl', 'fe-test-e2e', 'fe-test-mocking-msw'] },

{ id: 'fe-test-rtl', c: 'test', p: 'P0', s: 0,
  q: `React Testing Library'nin felsefesi nedir? Query önceliği (getByRole vs getByTestId) ve userEvent neden önemlidir?`,
  a: `RTL bileşeni kullanıcının etkileşime girdiği şekilde test etmeyi teşvik eder: state veya internal method'lara değil, DOM çıktısına ve davranışa bakılır. Query önceliği: ‹getByRole› (erişilebilir ad ile) > ‹getByLabelText› > ‹getByPlaceholderText› > ‹getByText› > … > ‹getByTestId› (son çare). Role tabanlı sorgu aynı zamanda erişilebilirliği de test eder. ‹get*› bulamazsa hata atar, ‹query*› null döner (yokluk kontrolü), ‹find*› async bekler. ‹userEvent› gerçek kullanıcı olay dizisini (focus, keydown, input, click) simüle eder; ‹fireEvent› sadece tek bir olay gönderir.`,
  code: `import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

test('geçersiz e-postada hata gösterir', async () => {
  const user = userEvent.setup();
  render(<LoginForm onSubmit={vi.fn()} />);
  await user.type(screen.getByRole('textbox', { name: /e-posta/i }), 'abc');
  await user.click(screen.getByRole('button', { name: /giriş/i }));
  expect(await screen.findByRole('alert')).toHaveTextContent(/geçerli bir e-posta/i);
  expect(screen.queryByText(/hoş geldin/i)).not.toBeInTheDocument();
});`,
  tip: `“getByRole ile bulamıyorsam bileşenim muhtemelen erişilebilir değildir” — testi a11y ile bağlamak güçlü bir mesaj.`,
  rel: ['fe-test-pyramid', 'fe-arch-a11y', 'fe-test-hooks-async'] },

{ id: 'fe-test-mocking-msw', c: 'test', p: 'P1', s: 0,
  q: `Testlerde API çağrılarını nasıl mock'larsın? MSW'nin fetch/axios mock'lamaya göre avantajı nedir?`,
  a: `Mock Service Worker (MSW) ağ seviyesinde (Node'da interceptor, tarayıcıda Service Worker) istekleri yakalar ve tanımlı handler'larla yanıt döner. Avantajı: uygulama kodu gerçek fetch/axios/TanStack Query zincirini çalıştırır, hangi HTTP istemcisi kullanıldığından bağımsızdır, aynı handler'lar testte, Storybook'ta ve local development'ta tekrar kullanılır. ‹vi.mock('axios')› gibi modül mock'ları implementasyona bağlıdır ve refactor'da kırılır. Hata ve gecikme senaryoları (500, timeout, boş liste) handler override ile test edilir.`,
  code: `export const handlers = [
  http.get('/api/products', () => HttpResponse.json([{ id: '1', name: 'Kalem' }])),
];
const server = setupServer(...handlers);
beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

test('sunucu hatasında mesaj gösterir', async () => {
  server.use(http.get('/api/products', () => new HttpResponse(null, { status: 500 })));
  renderWithClient(<ProductList />);
  expect(await screen.findByRole('alert')).toBeInTheDocument();
});`,
  tip: `Testte TanStack Query için her testte yeni QueryClient ve ‹retry: false› kullanmayı söyle; yoksa testler birbirini etkiler ve hata testleri yavaşlar.`,
  rel: ['fe-test-rtl', 'fe-integ-api-layer', 'fe-integ-data-fetching'] },

{ id: 'fe-test-e2e', c: 'test', p: 'P1', s: 0,
  q: `E2E testleri nasıl yazarsın? Playwright ve Cypress farkı nedir? Flaky testlerle nasıl başa çıkarsın?`,
  a: `E2E testleri gerçek tarayıcıda kritik kullanıcı akışlarını doğrular. Playwright: çoklu tarayıcı (Chromium/Firefox/WebKit), paralel çalışma, auto-waiting, çoklu tab/origin, trace viewer; Cypress: tarayıcı içinde çalışır, geliştirici deneyimi ve time-travel debug güçlü, çoklu tab/origin tarihsel olarak kısıtlı. Flaky test nedenleri: sabit ‹sleep›, animasyon/ağ yarışları, testler arası paylaşılan veri, sıra bağımlılığı, kırılgan CSS selector'ları. Çözümler: web-first assertion'lar (otomatik bekleyen ‹expect(locator).toBeVisible()›), role/test-id selector'ları, her test için izole veri (API ile seed), auth state'ini kaydedip tekrar kullanmak, retry + trace ile kök nedeni bulmak (retry'ı çözüm diye saklamamak).`,
  code: `test('kullanıcı ürünü sepete ekler', async ({ page }) => {
  await page.goto('/products/1');
  await page.getByRole('button', { name: 'Sepete ekle' }).click();
  await expect(page.getByRole('status')).toHaveText(/sepete eklendi/i);
  await page.getByRole('link', { name: /sepet \\(1\\)/i }).click();
  await expect(page).toHaveURL(/\\/cart/);
});`,
  tip: `E2E sayısını az tut: “her şeyi E2E ile test etmek yavaş ve kırılgan bir CI üretir” demek dengeli bir bakış.`,
  rel: ['fe-test-pyramid', 'fe-cs-ci-cd'] },

{ id: 'fe-test-hooks-async', c: 'test', p: 'P1', s: 0,
  q: `Custom hook'ları ve async davranışı (timer, debounce, promise) nasıl test edersin?`,
  a: `Hook'lar ‹renderHook› ile bir test bileşeni içinde çalıştırılır; state değiştiren çağrılar ‹act› içinde yapılır (RTL çoğu zaman bunu otomatik sarar). Async sonuçlar ‹waitFor› veya ‹findBy*› ile beklenir. Zamanlayıcıya bağlı kod (debounce, polling, retry backoff) için fake timer kullanılır: ‹vi.useFakeTimers()› + ‹vi.advanceTimersByTime(300)›; userEvent ile birlikte ‹advanceTimers› seçeneği verilmelidir. Hook'u ayrı test etmek yerine onu kullanan bileşeni test etmek çoğu zaman daha değerlidir; genel amaçlı (library benzeri) hook'lar için renderHook mantıklıdır.`,
  code: `test('useDebouncedValue gecikmeli günceller', () => {
  vi.useFakeTimers();
  const { result, rerender } = renderHook(({ v }) => useDebouncedValue(v, 300), { initialProps: { v: 'a' } });
  rerender({ v: 'ab' });
  expect(result.current).toBe('a');
  act(() => { vi.advanceTimersByTime(300); });
  expect(result.current).toBe('ab');
  vi.useRealTimers();
});`,
  tip: `“act(...) uyarısı” görürsen testin bitmeden bir state güncellemesinin kaldığını anlatır; sebebi bekleme eksikliğidir, uyarıyı susturmak değil.`,
  rel: ['fe-test-rtl', 'fe-react-custom-hooks', 'fe-coding-debounce'] },

{ id: 'fe-test-tdd', c: 'test', p: 'P2', s: 0,
  q: `TDD uyguluyor musun? Frontend'de TDD ne zaman işe yarar?`,
  a: `TDD: önce başarısız test (red), sonra geçecek en basit kod (green), sonra refactor. Frontend'de en çok iyi tanımlı mantıkta işe yarar: util/formatter'lar, validation şemaları, reducer/state machine'ler, hook mantığı ve bug fix'ler (önce hatayı yeniden üreten test). Görsel tasarımın hızla değiştiği keşif aşamasında katı TDD verimsiz olabilir; orada önce prototip, sonra davranış testleri yazmak pragmatiktir.`,
  tip: `Dürüst ol: “Her yerde değil ama bug fix'lerde önce regresyon testi yazarım” pratik ve inandırıcı bir cevap.`,
  rel: ['fe-test-pyramid'] },

/* ---------------- CODING ---------------- */
{ id: 'fe-coding-debounce', c: 'coding', p: 'P0', s: 0,
  q: `Debounce ve throttle fonksiyonlarını sıfırdan yaz. Farkları ve kullanım alanları nedir?`,
  a: `Debounce: olaylar durduktan belirli süre sonra fonksiyonu bir kez çalıştırır — arama kutusu, pencere resize sonrası hesaplama, otomatik kaydetme. Throttle: fonksiyonu belirli aralıkta en fazla bir kez çalıştırır — scroll, mousemove, drag. İkisi de closure ile timer/son çalışma zamanını saklar; ‹this› ve argümanlar korunmalı, iptal (‹cancel›) desteği olmalı. React'te debounce'lu fonksiyon her render'da yeniden oluşturulmamalı (‹useMemo›/‹useRef›) ve unmount'ta iptal edilmeli.`,
  code: `function debounce<A extends unknown[]>(fn: (...args: A) => void, wait: number) {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const debounced = function (this: unknown, ...args: A) {
    clearTimeout(timer);
    timer = setTimeout(() => fn.apply(this, args), wait);
  };
  debounced.cancel = () => clearTimeout(timer);
  return debounced;
}

function throttle<A extends unknown[]>(fn: (...args: A) => void, interval: number) {
  let last = 0;
  let trailing: ReturnType<typeof setTimeout> | undefined;
  return function (this: unknown, ...args: A) {
    const now = Date.now();
    const remaining = interval - (now - last);
    if (remaining <= 0) {
      clearTimeout(trailing); trailing = undefined;
      last = now; fn.apply(this, args);
    } else if (!trailing) {                       // son çağrıyı kaçırma (trailing)
      trailing = setTimeout(() => { last = Date.now(); trailing = undefined; fn.apply(this, args); }, remaining);
    }
  };
}`,
  tip: `Kodu yazdıktan sonra “leading/trailing seçenekleri, cancel/flush ve React'te unmount temizliği” eklemelerini sözlü olarak öner — mülakatçı genelde buraya gelir.`,
  rel: ['fe-js-closure', 'fe-react-custom-hooks', 'fe-coding-react-component'] },

{ id: 'fe-coding-promise-utils', c: 'coding', p: 'P0', s: 0,
  q: `Promise.all, Promise.allSettled ve Promise.race'i yeniden yaz. Retry ve concurrency limit fonksiyonu yaz.`,
  a: `‹Promise.all› tüm promise'ler başarılı olunca sonuçları sırayla döner, ilk hatada reject olur. ‹allSettled› hepsinin sonucunu (‹fulfilled›/‹rejected›) bekler, asla reject olmaz. ‹race› ilk sonuçlanan (başarı veya hata) ile biter; ‹any› ilk başarılı ile biter. Polyfill'de dikkat: sonuçları index'e göre yerleştirmek (tamamlanma sırasına göre değil), promise olmayan değerleri ‹Promise.resolve› ile sarmak, boş dizide hemen resolve etmek. Concurrency limit, 100 isteği aynı anda değil en fazla N tanesi uçuşta olacak şekilde çalıştırır.`,
  code: `function promiseAll<T>(items: Iterable<T | PromiseLike<T>>): Promise<Awaited<T>[]> {
  return new Promise((resolve, reject) => {
    const list = [...items];
    const results: Awaited<T>[] = new Array(list.length);
    let done = 0;
    if (list.length === 0) return resolve(results);
    list.forEach((item, i) => {
      Promise.resolve(item).then(v => {
        results[i] = v as Awaited<T>;
        if (++done === list.length) resolve(results);
      }, reject);
    });
  });
}

function allSettled<T>(list: Promise<T>[]) {
  return promiseAll(list.map(p => p.then(
    value => ({ status: 'fulfilled' as const, value }),
    reason => ({ status: 'rejected' as const, reason }))));
}

function race<T>(list: Promise<T>[]): Promise<T> {
  return new Promise((resolve, reject) => list.forEach(p => Promise.resolve(p).then(resolve, reject)));
}

async function retry<T>(fn: () => Promise<T>, retries = 3, baseMs = 200): Promise<T> {
  for (let attempt = 0; ; attempt++) {
    try { return await fn(); }
    catch (e) {
      if (attempt >= retries) throw e;
      await new Promise(r => setTimeout(r, baseMs * 2 ** attempt + Math.random() * 100)); // backoff + jitter
    }
  }
}

async function mapLimit<T, R>(items: T[], limit: number, fn: (item: T) => Promise<R>): Promise<R[]> {
  const results: R[] = new Array(items.length);
  let next = 0;
  async function worker() {
    while (next < items.length) {
      const i = next++;                 // tek thread: yarış yok
      results[i] = await fn(items[i]);
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
  return results;
}`,
  tip: `Retry'da sadece geçici hatalarda (ağ, 5xx, 429) tekrar denemeyi, 4xx'te denememeyi ve idempotent olmayan POST'larda dikkatli olmayı söyle — backend bilgini burada göster.`,
  rel: ['fe-js-promise-async', 'fe-js-event-loop', 'fe-integ-batching'] },

{ id: 'fe-coding-deep-clone', c: 'coding', p: 'P1', s: 0,
  q: `Deep clone fonksiyonu yaz. structuredClone, JSON.parse(JSON.stringify()) ve custom çözümün farkları nelerdir?`,
  a: `‹JSON.parse(JSON.stringify(x))›: ‹undefined›, fonksiyon, Symbol düşer; ‹Date› string olur; ‹Map›/‹Set› boş nesneye dönüşür; ‹NaN›/‹Infinity› null olur; döngüsel referansta hata atar. ‹structuredClone› (modern tarayıcı ve Node 17+) Date, Map, Set, RegExp, ArrayBuffer, döngüsel referansları destekler; fonksiyon, DOM node ve class prototipini kopyalamaz (class instance düz nesne olur). Custom çözümde döngüleri ‹WeakMap› ile takip etmek gerekir.`,
  code: `function deepClone<T>(value: T, seen = new WeakMap<object, unknown>()): T {
  if (value === null || typeof value !== 'object') return value;  // primitive & function
  if (seen.has(value)) return seen.get(value) as T;               // döngüsel referans
  if (value instanceof Date) return new Date(value.getTime()) as T;
  if (value instanceof RegExp) return new RegExp(value.source, value.flags) as T;
  if (value instanceof Map) {
    const m = new Map(); seen.set(value, m);
    value.forEach((v, k) => m.set(deepClone(k, seen), deepClone(v, seen)));
    return m as T;
  }
  if (value instanceof Set) {
    const s = new Set(); seen.set(value, s);
    value.forEach(v => s.add(deepClone(v, seen)));
    return s as T;
  }
  const out = Array.isArray(value) ? [] : Object.create(Object.getPrototypeOf(value));
  seen.set(value, out);
  for (const key of Reflect.ownKeys(value)) {          // Symbol key'ler dahil
    out[key] = deepClone((value as any)[key], seen);
  }
  return out;
}`,
  tip: `Önce “gerçekten deep clone'a ihtiyaç var mı?” sorusunu sor: React state'inde çoğu zaman yapısal paylaşımlı immutable güncelleme (spread, Immer) yeterlidir.`,
  rel: ['fe-js-copy-immutability', 'fe-js-collections'] },

{ id: 'fe-coding-array-object', c: 'coding', p: 'P0', s: 0,
  q: `Array.prototype.map, filter ve reduce'u polyfill olarak yaz. groupBy ve benzersizleştirme (unique by key) yaz.`,
  a: `Polyfill'lerde dikkat edilecekler: callback'e ‹(element, index, array)› geçmek, ‹thisArg›'ı desteklemek, seyrek (sparse) dizilerde boş slotları atlamak (‹i in arr›), ‹reduce›'da başlangıç değeri yoksa ilk elemanı kullanmak ve boş dizide ‹TypeError› atmak. Gerçek projede ‹Object.groupBy› (ES2024) ve ‹Map.groupBy› mevcuttur; mülakatta reduce ile yazmak beklenir.`,
  code: `declare global { interface Array<T> { myMap<U>(cb: (v: T, i: number, a: T[]) => U, thisArg?: unknown): U[]; } }

Array.prototype.myMap = function (cb, thisArg) {
  const out = new Array(this.length);
  for (let i = 0; i < this.length; i++) if (i in this) out[i] = cb.call(thisArg, this[i], i, this);
  return out;
};

function myFilter<T>(arr: T[], cb: (v: T, i: number) => boolean): T[] {
  const out: T[] = [];
  for (let i = 0; i < arr.length; i++) if (i in arr && cb(arr[i], i)) out.push(arr[i]);
  return out;
}

function myReduce<T, U>(arr: T[], cb: (acc: U, v: T, i: number) => U, ...init: [U?]): U {
  let i = 0;
  let acc: U;
  if (init.length) acc = init[0] as U;
  else {
    while (i < arr.length && !(i in arr)) i++;
    if (i >= arr.length) throw new TypeError('Reduce of empty array with no initial value');
    acc = arr[i++] as unknown as U;
  }
  for (; i < arr.length; i++) if (i in arr) acc = cb(acc, arr[i], i);
  return acc;
}

const groupBy = <T, K extends PropertyKey>(arr: T[], key: (v: T) => K) =>
  arr.reduce((acc, v) => { (acc[key(v)] ??= []).push(v); return acc; }, {} as Record<K, T[]>);

const uniqueBy = <T>(arr: T[], key: (v: T) => unknown) => {
  const seen = new Set();
  return arr.filter(v => { const k = key(v); if (seen.has(k)) return false; seen.add(k); return true; });
};`,
  tip: `Prototype'a eklemenin production'da kötü pratik olduğunu (global kirlilik) belirt; mülakatta istendiği için yaptığını söyle.`,
  rel: ['fe-js-prototype', 'fe-js-this', 'fe-cs-big-o'] },

{ id: 'fe-coding-event-emitter', c: 'coding', p: 'P1', s: 0,
  q: `Tip güvenli bir EventEmitter (pub/sub) yaz: on, off, once, emit.`,
  a: `EventEmitter, olay adına göre dinleyici listesi tutan observer desenidir. Dikkat: ‹on› abonelikten çıkmak için bir fonksiyon döndürmeli (memory leak önlemi), ‹emit› sırasında listenin kopyası üzerinde dönülmeli (dinleyici kendini kaldırırsa), ‹once› sarmalayıcısı ‹off› ile kaldırılabilmeli. TS'de olay adı → payload tipi eşlemesiyle tip güvenliği sağlanır.`,
  code: `type Listener<T> = (payload: T) => void;

class Emitter<Events extends Record<string, unknown>> {
  private map = new Map<keyof Events, Set<Listener<any>>>();

  on<K extends keyof Events>(event: K, fn: Listener<Events[K]>): () => void {
    if (!this.map.has(event)) this.map.set(event, new Set());
    this.map.get(event)!.add(fn);
    return () => this.off(event, fn);
  }
  off<K extends keyof Events>(event: K, fn: Listener<Events[K]>) {
    this.map.get(event)?.delete(fn);
  }
  once<K extends keyof Events>(event: K, fn: Listener<Events[K]>) {
    const off = this.on(event, (p) => { off(); fn(p); });
    return off;
  }
  emit<K extends keyof Events>(event: K, payload: Events[K]) {
    [...(this.map.get(event) ?? [])].forEach(fn => fn(payload));   // kopya üzerinde dön
  }
}

const bus = new Emitter<{ login: { userId: string }; logout: void }>();
const unsubscribe = bus.on('login', ({ userId }) => console.log(userId));`,
  tip: `React'te bir emitter'a abone olurken ‹useEffect› cleanup'ında dönen unsubscribe'ı çağırmayı (veya ‹useSyncExternalStore›) ekle.`,
  rel: ['fe-arch-solid-patterns', 'fe-js-gc-leaks', 'fe-ts-generics'] },

{ id: 'fe-coding-flatten', c: 'coding', p: 'P1', s: 0,
  q: `İç içe diziyi (derinlik parametreli) ve iç içe nesneyi (‹a.b.c› anahtarlarına) flatten eden fonksiyonları yaz.`,
  a: `Dizi için ‹Array.prototype.flat(depth)› mevcuttur; mülakatta recursive veya stack tabanlı (derin iç içelikte stack overflow'dan kaçınmak için iteratif) çözüm beklenir. Nesne flatten'da yol anahtarları birleştirilir; diziler ve boş nesneler için kural belirlenmeli (index'i anahtar yapmak gibi). Önce kenar durumları netleştir: ‹null›, Date, boş nesne.`,
  code: `function flatten(arr: unknown[], depth = Infinity): unknown[] {
  return depth > 0
    ? arr.reduce<unknown[]>((acc, v) => acc.concat(Array.isArray(v) ? flatten(v, depth - 1) : [v]), [])
    : arr.slice();
}

// İteratif (stack ile), sınırsız derinlik
function flattenIter(arr: unknown[]): unknown[] {
  const stack = [...arr], out: unknown[] = [];
  while (stack.length) {
    const v = stack.pop();
    Array.isArray(v) ? stack.push(...v) : out.push(v);
  }
  return out.reverse();
}

function flattenObject(obj: Record<string, unknown>, prefix = '', out: Record<string, unknown> = {}) {
  for (const [k, v] of Object.entries(obj)) {
    const path = prefix ? \`\${prefix}.\${k}\` : k;
    if (v && typeof v === 'object' && !(v instanceof Date) && Object.keys(v).length) {
      flattenObject(v as Record<string, unknown>, path, out);
    } else out[path] = v;
  }
  return out;
}
// flattenObject({ a: { b: 1, c: [2, 3] } }) -> { 'a.b': 1, 'a.c.0': 2, 'a.c.1': 3 }`,
  tip: `Bu tip soruda kodlamaya başlamadan önce örnek girdi/çıktı ve kenar durumlarını sesli konuşmak puanın yarısıdır.`,
  rel: ['fe-coding-array-object', 'fe-cs-big-o'] },

{ id: 'fe-coding-memoize', c: 'coding', p: 'P1', s: 0,
  q: `Genel bir memoize fonksiyonu yaz. Cache anahtarı, async fonksiyonlar ve bellek sınırı nasıl ele alınır?`,
  a: `Memoize, aynı argümanlarla yapılan çağrıların sonucunu cache'ler; sadece saf fonksiyonlarda güvenlidir. Anahtar: tek primitive argümanda doğrudan, çoklu argümanda ‹JSON.stringify› veya özel resolver; nesne argümanlarda ‹WeakMap› (GC dostu). Async fonksiyonlarda sonucu değil promise'i cache'lemek eşzamanlı aynı istekleri tekilleştirir (dedupe); reject olursa cache'ten silinmelidir. Sınırsız cache memory leak'tir: LRU veya TTL ile sınırla.`,
  code: `function memoize<A extends unknown[], R>(fn: (...args: A) => R, resolver: (...args: A) => unknown = (...a) => JSON.stringify(a)) {
  const cache = new Map<unknown, R>();
  return (...args: A): R => {
    const key = resolver(...args);
    if (cache.has(key)) return cache.get(key)!;
    const result = fn(...args);
    cache.set(key, result);
    if (result instanceof Promise) result.catch(() => cache.delete(key));  // hatalı sonucu tutma
    return result;
  };
}

const getUser = memoize((id: string) => fetch(\`/api/users/\${id}\`).then(r => r.json()));
// aynı anda 3 bileşen getUser('42') çağırırsa tek istek gider`,
  tip: `useMemo ile farkı: useMemo sadece son değeri ve bileşen örneği başına tutar; genel memoize tüm argüman kombinasyonlarını tutar.`,
  rel: ['fe-coding-lru', 'fe-react-memo', 'fe-js-closure'] },

{ id: 'fe-coding-react-component', c: 'coding', p: 'P1', s: 0,
  q: `Live coding: Debounce'lu, istek iptalli ve erişilebilir bir autocomplete (typeahead) bileşeni yaz.`,
  a: `Gereksinimler: yazmayı debounce et; her yeni sorguda önceki isteği ‹AbortController› ile iptal et (yarış koşulu: eski yanıtın yenisini ezmesi); loading/error/boş durumları göster; klavye ile gezinme (Aşağı/Yukarı/Enter/Escape); ARIA combobox deseni (‹role="combobox"›, ‹aria-expanded›, ‹aria-controls›, ‹aria-activedescendant›, ‹role="listbox"›/‹option›); minimum karakter sınırı; sonuçlarda cache. Production'da veri katmanı TanStack Query ile yapılabilir (‹queryKey: ['search', q]›, abort signal otomatik).`,
  code: `function Autocomplete({ onSelect }: { onSelect: (item: Item) => void }) {
  const [query, setQuery] = useState('');
  const [items, setItems] = useState<Item[]>([]);
  const [status, setStatus] = useState<'idle' | 'loading' | 'error'>('idle');
  const [active, setActive] = useState(-1);
  const [open, setOpen] = useState(false);
  const q = useDebouncedValue(query.trim(), 300);
  const listId = useId();

  useEffect(() => {
    if (q.length < 2) { setItems([]); return; }
    const ctrl = new AbortController();
    setStatus('loading');
    fetch(\`/api/search?q=\${encodeURIComponent(q)}\`, { signal: ctrl.signal })
      .then(r => { if (!r.ok) throw new Error(String(r.status)); return r.json(); })
      .then((data: Item[]) => { setItems(data); setStatus('idle'); setActive(-1); setOpen(true); })
      .catch(e => { if (e.name !== 'AbortError') setStatus('error'); });
    return () => ctrl.abort();                       // eski istek iptal
  }, [q]);

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive(i => Math.min(i + 1, items.length - 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive(i => Math.max(i - 1, 0)); }
    else if (e.key === 'Enter' && active >= 0) { onSelect(items[active]); setOpen(false); }
    else if (e.key === 'Escape') setOpen(false);
  }

  return (
    <div>
      <input role="combobox" aria-expanded={open} aria-controls={listId} aria-autocomplete="list"
        aria-activedescendant={active >= 0 ? \`\${listId}-\${active}\` : undefined}
        value={query} onChange={e => setQuery(e.target.value)} onKeyDown={onKeyDown} aria-label="Ürün ara" />
      {status === 'loading' && <span role="status">Yükleniyor…</span>}
      {status === 'error' && <span role="alert">Arama başarısız</span>}
      {open && (
        <ul id={listId} role="listbox">
          {items.length === 0 ? <li role="option" aria-disabled="true" aria-selected={false}>Sonuç yok</li> :
            items.map((it, i) => (
              <li key={it.id} id={\`\${listId}-\${i}\`} role="option" aria-selected={i === active}
                onMouseDown={() => { onSelect(it); setOpen(false); }}>{it.name}</li>))}
        </ul>)}
    </div>
  );
}`,
  tip: `Önce gereksinimleri sesli listele (debounce, iptal, a11y, durumlar), sonra iskeleti yaz, en son cilala. Zaman kalırsa sonuç vurgulama ve cache'i öner.`,
  rel: ['fe-coding-debounce', 'fe-react-useeffect', 'fe-arch-a11y', 'fe-integ-states'] },

{ id: 'fe-coding-curry', c: 'coding', p: 'P2', s: 0,
  q: `curry fonksiyonu yaz: ‹curry(sum)(1)(2)(3)›, ‹curry(sum)(1, 2)(3)› çalışsın. compose/pipe da yaz.`,
  a: `Curry, çok argümanlı bir fonksiyonu argümanları parça parça alan fonksiyon zincirine dönüştürür. Fonksiyonun beklediği argüman sayısı ‹fn.length› ile bulunur; yeterli argüman birikince çağrılır, değilse biriken argümanlarla yeni bir fonksiyon döner (closure). ‹pipe› fonksiyonları soldan sağa, ‹compose› sağdan sola uygular.`,
  code: `function curry(fn: (...args: any[]) => any) {
  return function curried(this: unknown, ...args: any[]): any {
    return args.length >= fn.length
      ? fn.apply(this, args)
      : (...more: any[]) => curried.apply(this, [...args, ...more]);
  };
}
const sum = (a: number, b: number, c: number) => a + b + c;
curry(sum)(1)(2)(3);   // 6
curry(sum)(1, 2)(3);   // 6

const pipe = <T>(...fns: Array<(x: T) => T>) => (x: T) => fns.reduce((v, f) => f(v), x);
const compose = <T>(...fns: Array<(x: T) => T>) => (x: T) => fns.reduceRight((v, f) => f(v), x);`,
  tip: `Varsayılan parametreli veya rest parametreli fonksiyonlarda ‹fn.length›'in yanıltıcı olduğunu belirt.`,
  rel: ['fe-js-closure', 'fe-js-this'] },

{ id: 'fe-coding-lru', c: 'coding', p: 'P2', s: 0,
  q: `O(1) get/put işlemli bir LRU cache yaz.`,
  a: `LRU (Least Recently Used) kapasite dolunca en uzun süredir kullanılmayan elemanı atar. JS'te ‹Map› ekleme sırasını koruduğu için kısa çözüm: ‹get›'te elemanı silip yeniden ekle (en sona taşı), ‹put›'ta kapasite aşılırsa ‹map.keys().next().value› (en eski) silinir. Klasik çözüm HashMap + çift yönlü bağlı listedir (Java'da ‹LinkedHashMap(accessOrder=true)› ile aynı fikir). Frontend kullanımı: istemci tarafı cache, memoize sınırı, görsel/sorgu cache'i.`,
  code: `class LRUCache<K, V> {
  private map = new Map<K, V>();
  constructor(private capacity: number) {}

  get(key: K): V | undefined {
    if (!this.map.has(key)) return undefined;
    const value = this.map.get(key)!;
    this.map.delete(key);          // en sona taşı = en son kullanılan
    this.map.set(key, value);
    return value;
  }
  put(key: K, value: V) {
    this.map.delete(key);
    this.map.set(key, value);
    if (this.map.size > this.capacity) {
      this.map.delete(this.map.keys().next().value as K);   // en eski
    }
  }
}`,
  tip: `Java backend tecrüben varsa LinkedHashMap'in ‹removeEldestEntry› override'ı ile karşılaştırmak iyi bir köprü.`,
  rel: ['fe-coding-memoize', 'fe-js-collections', 'fe-cs-big-o'] },

/* ---------------- CS / SÜREÇ ---------------- */
{ id: 'fe-cs-node', c: 'cs', p: 'P1', s: 0,
  q: `Node.js nasıl çalışır? Fullstack bir rolde Express ve NestJS'i nasıl karşılaştırırsın?`,
  a: `Node.js, V8 motoru + libuv üzerine kurulu, tek thread'li event loop ve non-blocking I/O ile çalışan JS runtime'ıdır. I/O (ağ, dosya) işletim sistemine veya libuv thread pool'una devredilir, tamamlanınca callback kuyruğa girer; bu yüzden çok sayıda eşzamanlı bağlantıyı az kaynakla yönetir. CPU-yoğun işler (büyük JSON parse, şifreleme, görsel işleme) event loop'u bloklar — ‹worker_threads›, ayrı servis veya kuyruk kullanılır. Express minimal, middleware tabanlı ve esnektir; yapıyı ekip kurar. NestJS, Spring Boot'a çok benzer: modül, controller, provider, dependency injection, decorator, guard/interceptor/pipe, DTO doğrulaması — büyük ekiplerde tutarlı mimari sağlar.`,
  code: `@Controller('products')
export class ProductsController {
  constructor(private readonly service: ProductsService) {}   // DI — Spring'deki constructor injection

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) { return this.service.findOne(id); }

  @Post() @UseGuards(AuthGuard)
  create(@Body() dto: CreateProductDto) { return this.service.create(dto); }  // ValidationPipe + class-validator
}`,
  tip: `NestJS'i Spring Boot ile eşleştirerek anlat (@Controller ↔ @RestController, provider ↔ @Service, Guard ↔ Security filter); fullstack görüşmede çok etkili.`,
  rel: ['fe-js-event-loop', 'fe-browser-web-workers', 'fe-integ-rest-contract'] },

{ id: 'fe-cs-big-o', c: 'cs', p: 'P1', s: 1,
  q: `Big-O notasyonu nedir? Frontend'de karmaşıklığın önemli olduğu durumlara örnek ver.`,
  a: `Big-O, girdi büyüdükçe algoritmanın zaman veya bellek ihtiyacının nasıl büyüdüğünü üst sınır olarak ifade eder; sabitler ve küçük terimler atılır. Yaygın sınıflar: O(1) Map/Set erişimi, O(log n) binary search, O(n) tek döngü, O(n log n) sıralama, O(n²) iç içe döngü. Frontend örnekleri: bir listede her eleman için ‹array.find›/‹includes› ile diğer listede arama O(n·m) — önce ‹Map›/‹Set›'e çevirip O(n+m); 10.000 satırlık tabloyu her render'da filtreleme/sıralama (memoize veya sanallaştırma); ‹array.indexOf› ile benzersizleştirme O(n²) yerine ‹new Set› O(n).`,
  code: `// O(n*m)
const selected = products.filter(p => selectedIds.includes(p.id));
// O(n+m)
const idSet = new Set(selectedIds);
const selected2 = products.filter(p => idSet.has(p.id));`,
  tip: `Teorik tanımın ardından mutlaka gerçek bir UI performans örneği ver; frontend mülakatında Big-O sorusu genelde buraya bağlanır.`,
  imp: { cur: `Notta Big-O'nun algoritma verimliliğini ölçtüğü ve temel karmaşıklık sınıfları doğru.`,
    miss: `Uzay karmaşıklığı, en kötü/ortalama durum ayrımı ve frontend'e özgü pratik örnekler (lookup için Set/Map, render başına hesaplama) eksik.`,
    better: `“Big-O büyüme hızıdır; UI'da en sık gördüğüm hata iç içe find/includes ile O(n²)'ye düşmektir, Set/Map ile O(n)'e indiririm.”` },
  rel: ['fe-js-collections', 'fe-arch-performance', 'fe-coding-array-object'] },

{ id: 'fe-cs-cache-http', c: 'cs', p: 'P0', s: 1,
  q: `Cache nedir? Tarayıcı/HTTP cache, CDN, Cache-Control ve ETag nasıl çalışır? Frontend'de hangi katmanlarda cache kullanırsın?`,
  a: `Cache, pahalı bir sonucu daha hızlı erişilen bir yerde geçici olarak saklamaktır; zor kısmı geçersiz kılmadır (invalidation). HTTP cache: ‹Cache-Control: max-age=31536000, immutable› ile hash'li statik dosyalar (‹app.3f9a.js›) yıllarca cache'lenir; HTML ‹no-cache› ile her seferinde doğrulanır (yeni deploy'u görmek için). ‹no-cache› “cache'leme” değil “kullanmadan önce doğrula”, ‹no-store› “hiç saklama” demektir. ETag/‹If-None-Match› (veya ‹Last-Modified›/‹If-Modified-Since›) ile koşullu istek yapılır; değişmediyse sunucu gövdesiz ‹304 Not Modified› döner. CDN, içeriği kullanıcıya yakın edge sunucularda cache'ler (‹s-maxage›, ‹stale-while-revalidate›). Frontend katmanları: HTTP/CDN cache, Service Worker cache (offline), uygulama içi sunucu state cache'i (TanStack Query ‹staleTime›), memoization, ‹localStorage›/IndexedDB.`,
  code: `# Hash'li statik dosyalar
Cache-Control: public, max-age=31536000, immutable
# index.html
Cache-Control: no-cache
# Kişiye özel API yanıtı
Cache-Control: private, no-store
# CDN'de 60 sn taze, sonra arka planda yenile
Cache-Control: public, s-maxage=60, stale-while-revalidate=300`,
  tip: `“Deploy sonrası kullanıcılar eski JS görüyor” problemini bu ayarlarla çözdüğünü anlatmak çok somut bir örnek.`,
  imp: { cur: `Notta cache'in sık kullanılan veriyi hızlı erişim için sakladığı ve performans kazancı doğru.`,
    miss: `HTTP cache başlıkları (Cache-Control, ETag, 304), CDN, invalidation zorluğu ve frontend'deki farklı cache katmanları eksik; ‹no-cache›/‹no-store› farkı sık karıştırılır.`,
    better: `Cache'i katman katman anlat ve her katman için “ne zaman geçersiz olur?” sorusunu cevapla.` },
  rel: ['fe-browser-http-networking', 'fe-next-caching', 'fe-integ-data-fetching', 'fe-browser-storage'] },

{ id: 'fe-cs-git', c: 'cs', p: 'P1', s: 0,
  q: `Git'te merge ve rebase farkı nedir? Hangi branching stratejisini kullanırsın? Yanlış commit'i nasıl geri alırsın?`,
  a: `Merge, iki dalı birleştirme commit'i ile birleştirir; geçmiş olduğu gibi korunur. Rebase, dalın commit'lerini hedefin ucuna yeniden yazar; doğrusal geçmiş verir ama commit hash'leri değişir — paylaşılan (push edilmiş, başkalarının kullandığı) dalda rebase yapılmaz. Strateji: kısa ömürlü feature branch + PR + squash merge (trunk-based) çoğu ekip için yeterlidir; GitFlow düzenli sürüm döngülü ürünlerde kullanılır. Geri alma: push edilmemişse ‹git reset› (‹--soft› değişiklikleri korur), push edilmişse ‹git revert› (yeni ters commit, geçmişi bozmaz). Kayıp commit'i bulmak için ‹git reflog›.`,
  code: `git fetch origin && git rebase origin/main      # kendi feature dalını güncelle
git rebase -i HEAD~3                             # commit'leri toparla (push öncesi)
git revert <sha>                                 # main'deki hatalı commit'i güvenle geri al
git push --force-with-lease                      # rebase sonrası sadece kendi dalına`,
  tip: `‹--force› yerine ‹--force-with-lease› demek detay bildiğini gösterir.`,
  rel: ['fe-cs-ci-cd'] },

{ id: 'fe-cs-agile', c: 'cs', p: 'P2', s: 1,
  q: `Agile ve Scrum nedir? Scrum'daki roller ve seremoniler nelerdir? Kanban'dan farkı nedir?`,
  a: `Agile, değeri küçük artımlarla sık teslim eden, değişime açık ve geri bildirime dayalı bir yaklaşımdır. Scrum, sabit uzunlukta sprint'lerle (genelde 2 hafta) çalışan bir çerçevedir. Roller: Product Owner (backlog ve önceliklendirme), Scrum Master (süreci kolaylaştırır, engelleri kaldırır), Developers. Seremoniler: Sprint Planning, Daily Scrum, Sprint Review (ürünü paydaşlara göster), Retrospective (süreci iyileştir); backlog refinement sürekli yapılır. Kanban sprint'siz, sürekli akış ve WIP (devam eden iş) limitiyle çalışır; destek/operasyon ekiplerine uygundur.`,
  tip: `Tanımın ötesine geç: “Retro'da çıkan bir aksiyonla PR review süresini nasıl kısalttık” gibi gerçek bir örnek ver.`,
  imp: { cur: `Notta Agile'ın iteratif, müşteri geri bildirimine dayalı yapısı ve Scrum'ın sprint mantığı doğru.`,
    miss: `Roller ve seremonilerin amacı ile Kanban farkı eksik; Agile'ın bir süreç değil değerler seti (manifesto) olduğu belirtilmemiş.`,
    better: `“Agile bir felsefe, Scrum onu uygulayan bir çerçeve” ayrımını yap ve kendi ekibinden somut örnekle bağla.` },
  rel: ['fe-cs-behavioral'] },

{ id: 'fe-cs-ci-cd', c: 'cs', p: 'P1', s: 0,
  q: `Bir frontend projesi için CI/CD pipeline'ı nasıl kurarsın?`,
  a: `CI (her PR'da): bağımlılık kurulumu (lockfile ile, cache'li), ‹tsc --noEmit›, lint/format, unit+integration testleri, build, bundle size kontrolü, gerekirse Playwright E2E (kritik akışlar) ve Lighthouse/a11y kontrolü. Her PR için preview deploy (Vercel/Netlify/S3 + CloudFront) review'u hızlandırır. CD: main'e merge sonrası otomatik staging, onayla veya otomatik production. Statik varlıkları hash'li yükleyip HTML'i en son değiştirmek kesintisiz deploy sağlar; geri dönüş (rollback) önceki build'i işaret etmekle yapılır. Ortam değişkenleri build-time (‹NEXT_PUBLIC_›/‹VITE_›) ve runtime olarak ayrılmalı; secret'lar client bundle'ına girmemeli. Feature flag'ler deploy ile release'i ayırır.`,
  code: `# .github/workflows/ci.yml (özet)
jobs:
  ci:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 22, cache: pnpm }
      - run: pnpm install --frozen-lockfile
      - run: pnpm typecheck && pnpm lint && pnpm test --coverage
      - run: pnpm build
      - run: pnpm exec playwright install --with-deps && pnpm e2e`,
  tip: `“Pipeline'ı hızlı tutarım: paralel job'lar, cache, sadece etkilenen paketleri test etmek (monorepo'da Turborepo/Nx)” — pratik deneyim gösterir.`,
  rel: ['fe-test-e2e', 'fe-arch-build-tools', 'fe-cs-git'] },

{ id: 'fe-cs-system-design-fe', c: 'cs', p: 'P0', s: 0,
  q: `Frontend system design: Sonsuz kaydırmalı bir haber akışı (news feed) veya arama/autocomplete sistemi nasıl tasarlarsın?`,
  a: `Çerçeve (RADIO): Requirements (fonksiyonel + fonksiyonel olmayan: performans, offline, a11y, i18n), Architecture (bileşenler, veri akışı, server/client sınırı), Data model (normalize client store, entity'ler), Interface (API: cursor tabanlı pagination, alanlar, hata formatı), Optimizations. Feed için: cursor pagination + ‹IntersectionObserver› ile sonraki sayfa, uzun listede sanallaştırma (TanStack Virtual), optimistic update (beğeni), yeni gönderi için WebSocket/SSE veya polling ve “yeni gönderiler” butonu (scroll konumunu bozmamak için), görsellerde lazy loading ve sabit boyut (CLS), skeleton'lar, hata ve retry durumları, scroll restore. Autocomplete için: debounce, istek iptali, sonuç cache'i (sorgu→sonuç LRU), klavye/ARIA desteği, sunucuda prefix index/trie.`,
  d: `- İlk render: SSR/streaming ile ilk sayfa, sonra client'ta devam.
- State: sunucu verisi TanStack Query ‹useInfiniteQuery›; UI state lokal.
- Performans: bundle bölme, görsel CDN, memo'lanmış satırlar.
- Güvenlik: kullanıcı içeriğinde XSS (sanitize), rate limit.
- Gözlemlenebilirlik: Web Vitals ve hata izleme.`,
  code: `const { data, fetchNextPage, hasNextPage, isFetchingNextPage } = useInfiniteQuery({
  queryKey: ['feed'],
  queryFn: ({ pageParam }) => api.getFeed({ cursor: pageParam, limit: 20 }),
  initialPageParam: undefined as string | undefined,
  getNextPageParam: last => last.nextCursor ?? undefined,
});
const sentinelRef = useRef<HTMLDivElement>(null);
useEffect(() => {
  const io = new IntersectionObserver(([e]) => { if (e.isIntersecting && hasNextPage && !isFetchingNextPage) fetchNextPage(); });
  if (sentinelRef.current) io.observe(sentinelRef.current);
  return () => io.disconnect();
}, [hasNextPage, isFetchingNextPage, fetchNextPage]);`,
  tip: `Hemen koda atlama; ilk 5 dakikayı gereksinim ve kapsam netleştirmeye ayır, sonra trade-off'ları açıkça söyle (offset vs cursor, WebSocket vs polling).`,
  rel: ['fe-integ-pagination', 'fe-integ-realtime', 'fe-arch-performance', 'fe-coding-react-component'] },

{ id: 'fe-cs-behavioral', c: 'cs', p: 'P1', s: 0,
  q: `Davranışsal sorulara (zor bir hata, anlaşmazlık, başarısızlık, sahiplenme) nasıl hazırlanırsın? STAR yöntemi nedir?`,
  a: `STAR: Situation (bağlam), Task (senin sorumluluğun), Action (senin yaptıkların — “biz” değil “ben”), Result (ölçülebilir sonuç ve öğrendiğin). 5–6 hikâyelik bir banka hazırla ve farklı sorulara uyarla: zor bir production hatası, teknik anlaşmazlık ve nasıl uzlaşıldığı, bir hata/başarısızlık ve ondan çıkan ders, sahiplenip iyileştirdiğin bir şey (performans, a11y, test altyapısı), sıkı teslim tarihi, mentorluk/bilgi paylaşımı. Sonuçları sayılarla ver (LCP %40 azaldı, hata oranı düştü).`,
  tip: `Her hikâyeyi 2 dakikada anlatacak şekilde prova et; başarısızlık hikâyesinde suçu başkasına atma, öğrendiğini ve süreçte neyi değiştirdiğini vurgula.`,
  rel: ['fe-cs-agile', 'fe-arch-performance'] }
);
