/* FRONTEND — JavaScript & TypeScript (backend dosyalarıyla aynı şema) */
QB.fe.profile = `**Öncelik kalibrasyonu:** 2.5–3 yıllık, TypeScript + React + Vue yazan fullstack aday.
- **P0:** JS çekirdeği (event loop, closure, this, async), TS tip sistemi temelleri, React render modeli ve hook'lar, HTTP/CORS/auth temelleri.
- **P1:** Next.js render stratejileri ve RSC, Vue ↔ React karşılaştırması, performans, test, FE-BE entegrasyonu ve fullstack backend temelleri.
- **P2:** İleri tip programlama, derin tarayıcı/performans iç yapısı, mimari kararlar.
Kaynak notlardaki React bölümü ve ortak konular (güvenlik, REST, SOLID, cache) frontend bakışıyla buraya taşındı.`;

QB.fe.cats.push(
  { id: 'js', name: 'JavaScript Fundamentals', icon: 'JS' },
  { id: 'ts', name: 'TypeScript', icon: 'TS' },
  { id: 'react', name: 'React', icon: '⚛' },
  { id: 'next', name: 'Next.js', icon: 'N' },
  { id: 'vue', name: 'Vue & State Management', icon: 'V' },
  { id: 'browser', name: 'Browser & Web Fundamentals', icon: 'WEB' },
  { id: 'arch', name: 'Frontend Architecture & Performance', icon: 'ARC' },
  { id: 'integ', name: 'Frontend–Backend Integration', icon: '⇄' },
  { id: 'test', name: 'Frontend Testing', icon: 'T' },
  { id: 'coding', name: 'Frontend Coding & Algorithms', icon: '{}' },
  { id: 'cs', name: 'Fullstack & CS Fundamentals', icon: 'CS' }
);

QB.fe.qs.push(
/* ---------------- JS ---------------- */
{ id: 'fe-js-runtime', c: 'js', p: 'P1', s: 0,
  q: `JavaScript nasıl çalışır? Engine, call stack, heap ve tek thread'li olması ne anlama gelir?`,
  a: `JS kodu bir engine (V8, SpiderMonkey) tarafından parse edilir, bytecode'a çevrilir ve sık çalışan kısımlar JIT ile optimize edilir. Engine'de çalışan kod tek bir call stack üzerinde yürür (tek thread); nesneler heap'te tutulur ve GC ile temizlenir. Zamanlayıcı, ağ, DOM olayları gibi asenkron işler engine'in değil host ortamın (tarayıcı Web API'leri veya Node'un libuv'si) sorumluluğundadır; sonuçlar event loop ile kuyruktan call stack'e alınır.`,
  tip: `Java bilgin varsa: “JVM'deki JIT'e benzer şekilde V8 de hot kodu optimize eder; fark, JS'in tek thread'li event loop modelidir” köprüsünü kur.`,
  rel: ['fe-js-event-loop', 'fe-js-execution-context'] },

{ id: 'fe-js-types-coercion', c: 'js', p: 'P0', s: 0,
  q: `Primitive ve reference tipler nelerdir? Type coercion nasıl çalışır, ‹==› ile ‹===› farkı nedir?`,
  a: `Primitive tipler: string, number, bigint, boolean, undefined, null, symbol — değerle kopyalanır ve immutable'dır. Object, array, function reference tiptir — referansla paylaşılır. ‹===› tip dönüşümü yapmadan karşılaştırır; ‹==› önce tipleri birbirine zorlar (coercion), bu da ‹0 == ''›, ‹null == undefined›, ‹'1' == 1› gibi şaşırtıcı sonuçlar verir. Her zaman ‹===› kullan (tek bilinçli istisna: ‹x == null› ile null/undefined kontrolü).`,
  code: `typeof null          // "object" (tarihi bir hata)
[] + []              // ""
[] == false          // true  (coercion)
NaN === NaN          // false -> Number.isNaN(x)
Object.is(-0, 0)     // false
0.1 + 0.2 === 0.3    // false (IEEE 754)`,
  tip: `‹??› (nullish) ile ‹||› farkını ekle: ‹0 || 10› → 10, ‹0 ?? 10› → 0. Form değerlerinde önemli bir bug kaynağıdır.`,
  rel: ['fe-js-copy-immutability'] },

{ id: 'fe-js-scope-hoisting', c: 'js', p: 'P0', s: 0,
  q: `var, let ve const farkı nedir? Scope, hoisting ve temporal dead zone'u açıkla.`,
  a: `var fonksiyon scope'ludur, hoist edilir ve ‹undefined› ile başlatılır; aynı isimle tekrar tanımlanabilir. let ve const blok scope'ludur; hoist edilirler ama tanım satırına kadar erişilemezler (temporal dead zone → ReferenceError). const yeniden atamayı engeller ama nesnenin içeriğini dondurmaz. Function declaration'lar gövdeleriyle birlikte hoist edilir; function expression'lar edilmez.`,
  code: `console.log(a); // undefined
var a = 1;
console.log(b); // ReferenceError (TDZ)
let b = 2;

for (var i = 0; i < 3; i++) setTimeout(() => console.log(i)); // 3 3 3
for (let j = 0; j < 3; j++) setTimeout(() => console.log(j)); // 0 1 2`,
  tip: `Döngü + setTimeout örneği bu sorunun en sık sorulan halidir; let'in her iterasyonda yeni binding oluşturduğunu söyle.`,
  rel: ['fe-js-closure', 'fe-js-execution-context'] },

{ id: 'fe-js-closure', c: 'js', p: 'P0', s: 0,
  q: `Closure nedir? Gerçek kullanım örnekleri ve React'teki “stale closure” problemi.`,
  a: `Closure, bir fonksiyonun tanımlandığı lexical ortamdaki değişkenlere, o ortam sona erdikten sonra da erişebilmesidir. Kullanım: veri gizleme (private state), fonksiyon fabrikaları, debounce/throttle, memoization, event handler'lar. React'te her render kendi props/state değerlerini yakalayan yeni fonksiyonlar üretir; eski render'da oluşturulmuş bir callback (ör. setInterval içinde) eski değeri görmeye devam eder — stale closure.`,
  code: `function createCounter() {
  let count = 0;                 // dışarıdan erişilemez
  return { inc: () => ++count, get: () => count };
}

// Stale closure
useEffect(() => {
  const id = setInterval(() => setCount(count + 1), 1000); // count hep 0
  return () => clearInterval(id);
}, []);
// Çözüm: functional update
setCount(c => c + 1);`,
  tip: `Closure'ı tanımlayıp hemen React stale closure örneğine geçmek, teoriyi pratiğe bağladığını gösterir.`,
  rel: ['fe-js-scope-hoisting', 'fe-react-useeffect', 'fe-coding-debounce'] },

{ id: 'fe-js-this', c: 'js', p: 'P0', s: 0,
  q: `‹this› nasıl belirlenir? call, apply ve bind farkı nedir? Arrow function'da this neden farklıdır?`,
  a: `‹this› fonksiyonun nasıl çağrıldığına göre belirlenir: ‹obj.method()› → obj; düz çağrı → strict mode'da undefined (değilse globalThis); ‹new› → yeni nesne; ‹call/apply/bind› → açıkça verilen değer. call argümanları tek tek, apply dizi olarak alır ve hemen çağırır; bind this'i bağlanmış yeni bir fonksiyon döner. Arrow function kendi this'ine sahip değildir; tanımlandığı kapsamın this'ini lexical olarak kullanır.`,
  code: `const user = { name: 'Ali', greet() { return this.name; } };
const g = user.greet;
g();                   // undefined (this kayboldu)
g.call({ name: 'Veli' }); // 'Veli'
const bound = user.greet.bind(user); bound(); // 'Ali'`,
  tip: `Class component döneminde handler'ları constructor'da bind etmemizin sebebi bu; function component + hook'larda bu sorun ortadan kalktı.`,
  rel: ['fe-js-prototype'] },

{ id: 'fe-js-prototype', c: 'js', p: 'P1', s: 0,
  q: `Prototype ve prototype chain nedir? ES6 class'lar bununla ilişkisi?`,
  a: `Her nesnenin gizli bir ‹[[Prototype]]› bağlantısı vardır; bir özellik nesnede yoksa zincir boyunca yukarıda aranır (‹Object.prototype›'a ve null'a kadar). Kalıtım bu zincirle sağlanır. ES6 class sözdizimi bu prototip modelinin üzerindeki bir “syntactic sugar”dır: metotlar ‹Class.prototype›'a eklenir, ‹extends› zinciri kurar.`,
  code: `class Animal { speak() { return 'sound'; } }
class Dog extends Animal {}
const d = new Dog();
Object.getPrototypeOf(d) === Dog.prototype;             // true
Object.getPrototypeOf(Dog.prototype) === Animal.prototype; // true`,
  tip: `Java'daki sınıf tabanlı kalıtımla farkını vurgula: JS'te nesneler doğrudan başka nesnelerden miras alır.`,
  rel: ['fe-js-this'] },

{ id: 'fe-js-execution-context', c: 'js', p: 'P2', s: 0,
  q: `Execution context ve call stack nedir? “Maximum call stack size exceeded” neden olur?`,
  a: `Kod çalıştırılırken global ve her fonksiyon çağrısı için bir execution context oluşturulur: değişken ortamı, scope zinciri ve this bağlamını içerir. Bu context'ler call stack'e itilir, fonksiyon bitince çıkarılır. Sonsuz veya çok derin recursion stack'i doldurur ve “Maximum call stack size exceeded” RangeError'ı oluşur (Java'daki StackOverflowError karşılığı).`,
  tip: `Derin recursion yerine iteratif çözüm veya açık stack kullanmayı öner.`,
  rel: ['fe-js-runtime', 'fe-js-scope-hoisting'] },

{ id: 'fe-js-event-loop', c: 'js', p: 'P0', s: 0,
  q: `Event loop nasıl çalışır? Microtask ve macrotask farkı nedir? Aşağıdaki kodun çıktısı ne olur?`,
  a: `Senkron kod call stack'te çalışır. Asenkron işler tamamlandığında callback'leri kuyruklara girer. Event loop: stack boşaldığında önce microtask kuyruğunun tamamını (Promise ‹then/catch/finally›, ‹queueMicrotask›, MutationObserver) boşaltır, sonra bir macrotask (setTimeout, setInterval, I/O, UI olayları) alır; tarayıcı uygun zamanda render yapar. Bu yüzden Promise callback'leri setTimeout(…, 0)'dan önce çalışır.`,
  code: `console.log('1');
setTimeout(() => console.log('2'), 0);
Promise.resolve().then(() => console.log('3'));
queueMicrotask(() => console.log('4'));
console.log('5');
// Çıktı: 1 5 3 4 2`,
  d: `- Microtask'lar sürekli yeni microtask üretirse event loop render'a sıra gelmez → UI donar.
- Uzun senkron iş (büyük JSON parse, ağır döngü) ana thread'i bloklar: kullanıcı etkileşimleri gecikir (INP metriği kötüleşir). Çözüm: işi parçalamak, Web Worker.
- Node.js'te libuv fazları (timers, poll, check) ve ‹process.nextTick› (microtask'lardan bile önce) vardır.`,
  tip: `Çıktı sorusunu adım adım “stack → microtask → macrotask” diyerek sesli çöz; doğru sonuçtan çok akıl yürütme değerlendirilir.`,
  rel: ['fe-js-promise-async', 'fe-browser-web-workers', 'fe-cs-node'] },

{ id: 'fe-js-promise-async', c: 'js', p: 'P0', s: 0,
  q: `Promise ve async/await nasıl çalışır? Promise.all, allSettled, race ve any farkları; async kodda hata yönetimi.`,
  a: `Promise gelecekteki bir değeri temsil eder: pending → fulfilled/rejected. async fonksiyon her zaman Promise döner; await, Promise çözülene kadar fonksiyonu duraklatır (thread'i değil). ‹Promise.all› hepsi başarılı olursa sonuçları döner, biri reddedilirse hemen reddeder; ‹allSettled› hepsinin sonucunu (başarılı/başarısız) bekler; ‹race› ilk sonuçlanan (başarı veya hata); ‹any› ilk başarılı olanı döner. Hata yönetimi try/catch ile yapılır; yakalanmayan reject “unhandled rejection” olur.`,
  code: `// Sıralı (yavaş): toplam süre = a + b
const user = await getUser(id);
const orders = await getOrders(id);

// Paralel (bağımsızsa): süre = max(a, b)
const [user2, orders2] = await Promise.all([getUser(id), getOrders(id)]);

try {
  const res = await fetch('/api/orders');
  if (!res.ok) throw new Error(\`HTTP \${res.status}\`); // fetch 4xx/5xx'te reject etmez!
  return await res.json();
} catch (e) { reportError(e); throw e; }`,
  tip: `“fetch sadece ağ hatasında reject eder, 404/500'de etmez; res.ok kontrolü şart” detayı çok sık sorulur.`,
  rel: ['fe-js-event-loop', 'fe-coding-promise-utils', 'fe-integ-fetch-axios'] },

{ id: 'fe-js-errors', c: 'js', p: 'P1', s: 0,
  q: `JavaScript'te hata yönetimi: try/catch, custom error, async hatalar ve global hata yakalama.`,
  a: `Senkron ve await'li kodda try/catch/finally kullanılır; Error'dan türeyen sınıflarla anlamlı hata tipleri (‹ValidationError›, ‹ApiError›) oluşturulur. Promise zincirinde ‹.catch›; event handler ve setTimeout içindeki hatalar dıştaki try'a yakalanmaz. Global olarak ‹window.onerror›/‹error› ve ‹unhandledrejection› olayları, React'te Error Boundary, izleme için Sentry gibi araçlar kullanılır. Java'daki checked/unchecked ayrımı yoktur.`,
  code: `class ApiError extends Error {
  constructor(public status: number, message: string) { super(message); this.name = 'ApiError'; }
}
// ES2022: hata zinciri
throw new Error('Order load failed', { cause: err });`,
  tip: `catch'te değişkenin TypeScript'te ‹unknown› tipinde olduğunu ve önce daraltılması gerektiğini söyle.`,
  rel: ['fe-react-error-boundary', 'fe-ts-unknown-any-never'] },

{ id: 'fe-js-gc-leaks', c: 'js', p: 'P1', s: 0,
  q: `JS'te garbage collection nasıl çalışır? Frontend'de memory leak'ler nasıl oluşur ve nasıl bulunur?`,
  a: `Engine mark-and-sweep (generational) GC kullanır: kök referanslardan (global, aktif stack, closure'lar) erişilemeyen nesneler toplanır. Leak, artık gerekmeyen ama hâlâ erişilebilir kalan nesnelerdir: temizlenmeyen event listener'lar, setInterval'lar, abonelikler (WebSocket, store), DOM'dan kaldırılmış ama referansı tutulan elementler (detached DOM), sınırsız büyüyen cache/Map'ler, closure'ların büyük nesneleri tutması. Tespit: Chrome DevTools Memory sekmesi (heap snapshot karşılaştırma, allocation timeline), Performance monitor.`,
  tip: `React'te useEffect cleanup fonksiyonunu leak önleme ile ilişkilendir. WeakMap/WeakRef'in GC'yi engellemeyen referanslar olduğunu ekle.`,
  rel: ['fe-react-useeffect', 'fe-js-closure'] },

{ id: 'fe-js-copy-immutability', c: 'js', p: 'P0', s: 1,
  q: `Shallow copy ve deep copy farkı nedir? Spread operatörü ne kopyalar? Immutability React için neden önemli?`,
  a: `Shallow copy sadece en üst seviyeyi kopyalar; iç içe nesneler aynı referansı paylaşır (spread ‹{...obj}›, ‹Object.assign›, ‹[...arr]›). Deep copy tüm seviyeleri bağımsız kopyalar (‹structuredClone›; ‹JSON.parse(JSON.stringify())› Date/Map/undefined/fonksiyonları bozar). React state'i referans eşitliğiyle (Object.is) karşılaştırır: nesneyi yerinde değiştirirsen referans aynı kalır, React değişikliği görmez ve render atlanabilir; bu yüzden güncellemeler yeni nesne üreterek yapılır.`,
  code: `const prev = { email: 'a@b.com', address: { city: 'Tokyo' } };
const next = { ...prev, address: { ...prev.address, city: 'Osaka' } }; // iç içe de kopyala

// YANLIŞ: mutasyon
state.items.push(item); setState(state);
// DOĞRU
setItems(items => [...items, item]);`,
  tip: `Karmaşık iç içe güncellemelerde Immer (Redux Toolkit'in içinde) kullanıldığını söyle.`,
  imp: { cur: `Notta spread operatörünün “objenin tüm içeriğini yeni objeye kopyaladığı” anlatılmış; diğer alanları bozmadan güncelleme örneği doğru.`,
    miss: `Spread'in sadece **shallow** kopya yaptığı belirtilmemiş; iç içe nesnede iç referans paylaşılmaya devam eder ve iç nesneyi değiştirmek eski state'i de bozar.`,
    better: `“Spread üst seviyeyi kopyalar; iç içe alanı güncelliyorsam o seviyeyi de ayrıca spread'lerim veya Immer kullanırım.”` },
  rel: ['fe-react-state-props', 'fe-js-types-coercion', 'fe-coding-deep-clone'] },

{ id: 'fe-js-collections', c: 'js', p: 'P1', s: 0,
  q: `Array metotlarından (map, filter, reduce, find, some, every, flatMap) hangilerini ne zaman kullanırsın? Map/Set'in Object/Array'e göre avantajı?`,
  a: `map dönüştürür (aynı uzunluk), filter eler, reduce tek değere indirger (gruplama, toplam), find ilk eşleşeni, some/every koşul kontrolü, flatMap dönüştürüp bir seviye düzleştirir. Mutasyon yapanlar: push, splice, sort, reverse; ES2023 ‹toSorted›, ‹toReversed›, ‹toSpliced›, ‹with› immutable karşılıklarıdır. Map: herhangi bir tipte anahtar, ekleme sırası, ‹size›, sık ekleme/silmede performans; Object anahtarları string/symbol'dür ve prototip anahtarları çakışabilir. Set: benzersiz değerler, O(1) üyelik kontrolü (‹includes› O(n)).`,
  code: `const byStatus = orders.reduce((acc, o) => {
  (acc[o.status] ??= []).push(o);
  return acc;
}, {});
// ES2024
const grouped = Object.groupBy(orders, o => o.status);

const unique = [...new Set(tags)];`,
  tip: `Büyük listede ‹arr.includes› yerine Set kullanmanın O(n²)'yi O(n)'e indirdiğini söyle.`,
  rel: ['fe-coding-array-object', 'fe-js-copy-immutability'] },

{ id: 'fe-js-es6-modules', c: 'js', p: 'P1', s: 0,
  q: `ES6+ önemli özellikler ve modüller: destructuring, rest/spread, optional chaining; ESM ile CommonJS farkı nedir?`,
  a: `Destructuring nesne/dizi alanlarını değişkenlere açar; rest kalanları toplar, spread açar; optional chaining (‹a?.b?.c›) ve nullish coalescing (‹??›) null güvenliği sağlar; template literal, arrow function, class, Promise, async/await, ES modules. ESM (‹import/export›) statik analiz edilebilir — tree shaking mümkündür, asenkron yüklenir, top-level await destekler; CommonJS (‹require/module.exports›) dinamik ve senkron, Node'un tarihi modül sistemidir.`,
  code: `const { id, profile: { name } = {}, ...rest } = user;
const city = user?.address?.city ?? 'unknown';
export default function App() {}   // default export
export const api = {};              // named export (tree-shaking ve refactor için tercih edilir)
const { Chart } = await import('./chart.js'); // dinamik import -> code splitting`,
  tip: `Named export'ların IDE refactor ve tree-shaking için default export'tan daha avantajlı olduğunu söylemek pratik bir görüş.`,
  rel: ['fe-arch-code-splitting'] },

/* ---------------- TS ---------------- */
{ id: 'fe-ts-why', c: 'ts', p: 'P0', s: 0,
  q: `TypeScript neden kullanılır? Statik tipleme ve type inference ne sağlar, sınırları nelerdir?`,
  a: `TypeScript, JS'e derleme zamanında tip kontrolü ekler: hatalar (yanlış prop, undefined erişimi, yanlış API alanı) çalıştırmadan yakalanır, IDE otomatik tamamlama ve güvenli refactor sağlar, tipler canlı dokümantasyon olur. Type inference sayesinde her şeyi elle yazmak gerekmez. Sınırı: tipler runtime'da silinir (type erasure) — API'den gelen veri tiplerle uyuşmayabilir; runtime doğrulama (Zod gibi) gerekir.`,
  tip: `Java'daki generics type erasure ile benzerliği kur: “TS tipleri de runtime'da yok; sınırda doğrulama yaparım.”`,
  rel: ['fe-ts-type-safe-api', 'fe-ts-interface-type'] },

{ id: 'fe-ts-interface-type', c: 'ts', p: 'P0', s: 0,
  q: `interface ile type alias arasındaki fark nedir? Hangisini ne zaman kullanırsın?`,
  a: `İkisi de nesne şekli tanımlayabilir. interface: ‹extends› ile genişler, aynı isimle tekrar tanımlanınca birleşir (declaration merging — kütüphane tiplerini genişletmede faydalı), class tarafından implement edilebilir. type: union, intersection, tuple, primitive alias, mapped ve conditional tipler gibi interface'in ifade edemediği yapıları tanımlar. Pratik kural: nesne/sözleşme için interface (veya ekip tutarlılığına göre type), union/yardımcı tip gerektiğinde type.`,
  code: `interface User { id: string; name: string }
interface Admin extends User { permissions: string[] }

type Status = 'idle' | 'loading' | 'success' | 'error'; // sadece type ile
type WithTimestamps<T> = T & { createdAt: string };`,
  tip: `“Ekipte tutarlılık farktan daha önemli” demek ve declaration merging'i bir örnekle (Window'a alan eklemek) söylemek yeterlidir.`,
  rel: ['fe-ts-union-intersection', 'fe-ts-generics'] },

{ id: 'fe-ts-union-intersection', c: 'ts', p: 'P0', s: 0,
  q: `Union ve intersection tipleri, type narrowing ve type guard'lar nasıl çalışır?`,
  a: `Union (‹A | B›) değerin A veya B olabileceğini, intersection (‹A & B›) her ikisinin özelliklerini birlikte taşıdığını belirtir. Union üzerinde sadece ortak alanlara erişebilirsin; belirli bir türe erişmek için narrowing yapılır: ‹typeof›, ‹instanceof›, ‹in› operatörü, eşitlik kontrolü, truthiness ve kullanıcı tanımlı type guard'lar (‹x is T› dönen fonksiyon).`,
  code: `function format(v: string | number) {
  if (typeof v === 'string') return v.toUpperCase(); // string
  return v.toFixed(2);                               // number
}

function isApiError(e: unknown): e is { status: number; message: string } {
  return typeof e === 'object' && e !== null && 'status' in e;
}`,
  tip: `Narrowing'i “derleyicinin akış analizi” olarak açıklamak (control flow analysis) anlayışı gösterir.`,
  rel: ['fe-ts-discriminated-union', 'fe-ts-unknown-any-never'] },

{ id: 'fe-ts-discriminated-union', c: 'ts', p: 'P0', s: 0,
  q: `Discriminated union nedir? UI state ve API sonuçlarını modellemekte neden faydalıdır?`,
  a: `Ortak bir literal alanla (discriminant, ör. ‹status› veya ‹type›) ayırt edilen union tiplerdir. switch/if ile discriminant kontrol edilince TS doğru varyanta daraltır; imkânsız durumlar (hem ‹data› hem ‹error› dolu, loading iken data) tip seviyesinde engellenir. ‹never› ile exhaustiveness kontrolü yapılır: yeni varyant eklenirse unutulan yerler derleme hatası verir.`,
  code: `type RemoteData<T> =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'success'; data: T }
  | { status: 'error'; error: string };

function render(s: RemoteData<User[]>) {
  switch (s.status) {
    case 'success': return s.data.length;  // data sadece burada var
    case 'error': return s.error;
    case 'idle': case 'loading': return null;
    default: { const _exhaustive: never = s; return _exhaustive; }
  }
}`,
  tip: `“Birden çok boolean (isLoading, isError) yerine tek discriminated union” — boolean bayrakların imkânsız kombinasyonlar ürettiğini söyle. Java 17 sealed class + pattern matching ile birebir aynı fikir.`,
  rel: ['fe-ts-union-intersection', 'fe-integ-states', 'fe-ts-unknown-any-never'] },

{ id: 'fe-ts-generics', c: 'ts', p: 'P0', s: 0,
  q: `TypeScript generics nedir? Constraint (‹extends›) ve default tip parametreleri nasıl kullanılır?`,
  a: `Generics, tipi parametre olarak alıp tip güvenliğini koruyarak yeniden kullanılabilir fonksiyon, tip ve bileşen yazmayı sağlar. ‹<T extends Constraint>› T'nin belirli bir şekle uymasını zorunlu kılar; ‹<T = Default>› varsayılan verir. TS çoğu zaman T'yi argümanlardan çıkarır.`,
  code: `function pluck<T, K extends keyof T>(items: T[], key: K): T[K][] {
  return items.map(i => i[key]);
}
pluck(users, 'email');   // string[]
pluck(users, 'emial');   // derleme hatası

async function api<T>(url: string): Promise<T> {
  const res = await fetch(url);
  return res.json() as Promise<T>;   // dikkat: runtime doğrulama yok
}

type ListProps<T> = { items: T[]; render: (item: T) => React.ReactNode };`,
  tip: `Generic React bileşeni (‹<Table<T>>›) yazdığın bir örnek anlatmak pratik derinliği gösterir.`,
  rel: ['fe-ts-keyof-typeof', 'fe-ts-utility-types'] },

{ id: 'fe-ts-utility-types', c: 'ts', p: 'P1', s: 0,
  q: `En sık kullandığın utility type'lar nelerdir? (Partial, Required, Pick, Omit, Record, ReturnType, Awaited…)`,
  a: `‹Partial<T>› tüm alanları opsiyonel (PATCH payload), ‹Required<T>› zorunlu, ‹Readonly<T>› salt okunur, ‹Pick<T, K>› seçili alanlar, ‹Omit<T, K>› alanları çıkarır (create DTO'da ‹id› yok), ‹Record<K, V>› anahtar-değer haritası, ‹ReturnType<F>› / ‹Parameters<F>› fonksiyondan tip çıkarır, ‹Awaited<T>› Promise içini açar, ‹NonNullable<T>›, ‹Exclude›/‹Extract› union filtreleme.`,
  code: `type User = { id: string; name: string; email: string; createdAt: string };
type CreateUserDto = Omit<User, 'id' | 'createdAt'>;
type UpdateUserDto = Partial<CreateUserDto>;
type UsersById = Record<string, User>;
type LoaderData = Awaited<ReturnType<typeof loadUser>>;`,
  tip: `Tek bir domain tipinden DTO'ları türetmenin, backend'deki entity/DTO ayrımının TS karşılığı olduğunu söyle.`,
  rel: ['fe-ts-mapped-conditional', 'fe-ts-type-safe-api'] },

{ id: 'fe-ts-keyof-typeof', c: 'ts', p: 'P1', s: 0,
  q: `keyof, typeof ve indexed access type'lar nasıl kullanılır? ‹as const› ne işe yarar?`,
  a: `‹keyof T› T'nin anahtarlarının union'ını verir. Tip pozisyonunda ‹typeof value› bir değişkenin tipini çıkarır. ‹T['key']› bir alanın tipine erişir. ‹as const› değeri en dar literal ve readonly tipe sabitler — bir değer dizisinden union tipi üretmek için idealdir (enum alternatifi).`,
  code: `const ROLES = ['admin', 'editor', 'viewer'] as const;
type Role = typeof ROLES[number];            // 'admin' | 'editor' | 'viewer'

const config = { apiUrl: '/api', retries: 3 };
type Config = typeof config;
type ConfigKey = keyof Config;               // 'apiUrl' | 'retries'`,
  tip: `‹as const› + ‹typeof› deseni ile hem runtime listesi hem tip tek kaynaktan gelir — “single source of truth”.`,
  rel: ['fe-ts-enums', 'fe-ts-generics'] },

{ id: 'fe-ts-unknown-any-never', c: 'ts', p: 'P0', s: 0,
  q: `any, unknown ve never farkı nedir? Type assertion (‹as›) ve non-null assertion (‹!›) ne zaman tehlikelidir?`,
  a: `any tip kontrolünü kapatır ve “bulaşıcıdır”; unknown her değeri kabul eder ama kullanmadan önce daraltmayı zorunlu kılar — dış veri için güvenli seçimdir. never hiç oluşmayacak değerin tipidir (exhaustiveness, hep fırlatan fonksiyon). ‹as› derleyiciye “bana güven” der, doğrulama yapmaz; yanlışsa hata runtime'a kayar. ‹!› null olmadığını iddia eder; özellikle API verisinde gerçek null'ları gizler.`,
  code: `const data: unknown = await res.json();
// data.name  -> hata: önce daralt/doğrula
const user = UserSchema.parse(data);   // Zod: runtime doğrulama + tip

// Kaçın:
const u = data as User;                // sessiz yalan
document.getElementById('root')!;      // kabul edilebilir: garantili element`,
  tip: `“any yerine unknown, as yerine doğrulama” kuralı tip disiplinini anlatmanın en kısa yoludur.`,
  rel: ['fe-ts-type-safe-api', 'fe-ts-discriminated-union'] },

{ id: 'fe-ts-enums', c: 'ts', p: 'P2', s: 0,
  q: `TypeScript enum'ları neden tartışmalıdır? Alternatifleri nelerdir?`,
  a: `Enum'lar TS'e özgü runtime kodu üretir (çoğu TS özelliği sadece tip iken), numeric enum'lar herhangi bir sayıyı kabul edecek kadar gevşektir ve ‹isolatedModules›/bundler'larda ‹const enum› sorunlu olabilir; Node'un type-stripping'i de enum'u desteklemez. Alternatif: string literal union veya ‹as const› nesne + ‹typeof›. String enum'lar kabul edilebilir bir orta yoldur.`,
  code: `export const OrderStatus = { Created: 'CREATED', Paid: 'PAID' } as const;
export type OrderStatus = typeof OrderStatus[keyof typeof OrderStatus]; // 'CREATED' | 'PAID'`,
  tip: `Backend'deki Java enum'larıyla eşleşen string union'ları OpenAPI'den otomatik üretmek tipik bir fullstack pratiğidir.`,
  rel: ['fe-ts-keyof-typeof'] },

{ id: 'fe-ts-mapped-conditional', c: 'ts', p: 'P2', s: 0,
  q: `Mapped type ve conditional type nedir? ‹infer› ne işe yarar?`,
  a: `Mapped type bir tipin anahtarları üzerinde dönerek yeni tip üretir (‹{ [K in keyof T]: ... }›), modifier ekleyip çıkarabilir (‹readonly›, ‹?›, ‹-?›) ve anahtarları yeniden adlandırabilir (‹as›). Conditional type ‹T extends U ? X : Y› ile tip seviyesinde dallanma yapar; union üzerinde dağılır. ‹infer› koşul içinde bir tipi yakalayıp çıkarmayı sağlar (ReturnType bu şekilde yazılır).`,
  code: `type Nullable<T> = { [K in keyof T]: T[K] | null };
type Getters<T> = { [K in keyof T as \`get\${Capitalize<string & K>}\`]: () => T[K] };
type UnwrapPromise<T> = T extends Promise<infer U> ? U : T;
type ElementOf<T> = T extends (infer E)[] ? E : never;`,
  tip: `Bu konuyu 3 yıllık bir geliştiriciden derinlemesine beklemezler; utility type'ların bu yapı taşlarından yazıldığını gösterebilmek yeterli ve fark yaratır.`,
  rel: ['fe-ts-utility-types'] },

{ id: 'fe-ts-type-safe-api', c: 'ts', p: 'P1', s: 0,
  q: `Frontend ile backend arasında tip güvenli API iletişimini nasıl sağlarsın? DTO tipleri ile domain tipleri ayrılmalı mı?`,
  a: `Tipleri tek kaynaktan üret: OpenAPI spec'ten (openapi-typescript, orval) veya fullstack TS'te paylaşılan paket/tRPC ile. Sınırda runtime doğrulama (Zod) yap çünkü TS tipleri runtime'da yoktur. API DTO'ları (backend'in verdiği şekil: string tarihler, nullable alanlar) ile UI/domain tiplerini (Date nesneleri, hesaplanmış alanlar) ayırmak ve dönüşümü API katmanında yapmak, backend değişikliklerinin tüm UI'ye yayılmasını engeller.`,
  code: `const OrderDto = z.object({ id: z.string(), total: z.number(), createdAt: z.string().datetime() });
type OrderDto = z.infer<typeof OrderDto>;

export async function getOrder(id: string): Promise<Order> {
  const dto = OrderDto.parse(await http.get(\`/orders/\${id}\`));
  return { ...dto, createdAt: new Date(dto.createdAt) };  // DTO -> domain
}`,
  tip: `Bu soruyu backend'deki Entity ↔ DTO ayrımıyla eşleştirmek fullstack bakış açını kanıtlar.`,
  rel: ['fe-ts-unknown-any-never', 'fe-integ-api-layer', 'fe-ts-utility-types'] },

{ id: 'fe-ts-tsconfig', c: 'ts', p: 'P2', s: 0,
  q: `tsconfig'te strict mode neleri açar? Önemli derleyici seçenekleri nelerdir?`,
  a: `‹strict: true› bir grup kontrolü açar: ‹strictNullChecks› (null/undefined ayrı tipler — en değerlisi), ‹noImplicitAny›, ‹strictFunctionTypes›, ‹strictPropertyInitialization›, ‹useUnknownInCatchVariables› vb. Faydalı ek seçenekler: ‹noUncheckedIndexedAccess› (dizi/kayıt erişimini ‹T | undefined› yapar), ‹exactOptionalPropertyTypes›, ‹noImplicitReturns›. Modern bundler projelerinde ‹moduleResolution: "bundler"›, ‹isolatedModules›, ‹noEmit› (tip kontrolü tsc'de, derleme esbuild/SWC'de).`,
  tip: `Mevcut JS projesini TS'e kademeli geçirirken strict'i adım adım açtığını (‹allowJs›, dosya dosya) anlatmak gerçekçi bir deneyimdir.`,
  rel: ['fe-ts-why'] },

{ id: 'fe-ts-readonly-functions', c: 'ts', p: 'P2', s: 0,
  q: `readonly, optional property ve fonksiyon tipleri (overload, callback tipleri) nasıl yazılır?`,
  a: `‹readonly› alan atamasını, ‹ReadonlyArray<T>›/‹readonly T[]› mutasyon metotlarını engeller (sadece derleme zamanı). Opsiyonel alan ‹name?: string› — tipi ‹string | undefined› olur. Fonksiyon tipleri ‹(id: string) => Promise<User>› şeklinde; overload'lar farklı imzalar için birden çok bildirim + tek implementasyonla yazılır. Callback parametrelerinde ‹void› dönüş tipi, dönen değerin önemsenmediğini belirtir.`,
  code: `type Handler = (event: MouseEvent) => void;
function parse(input: string): number;
function parse(input: string[]): number[];
function parse(input: string | string[]) { return Array.isArray(input) ? input.map(Number) : Number(input); }`,
  tip: `Props'ları ‹Readonly› kabul etmenin React'in “props değiştirilemez” kuralının tip karşılığı olduğunu söyle.`,
  rel: ['fe-ts-interface-type'] }
);
