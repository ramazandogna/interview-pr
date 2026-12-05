/* FRONTEND — Browser, Architecture & Backend Integration */
QB.fe.qs.push(
/* ---------------- BROWSER ---------------- */
{ id: 'fe-browser-rendering', c: 'browser', p: 'P0', s: 0,
  q: `Tarayıcı bir sayfayı nasıl render eder (critical rendering path)? Reflow ve repaint farkı nedir?`,
  a: `Tarayıcı bir sayfayı şu adımlarla çizer:
- HTML parse edilerek DOM, CSS parse edilerek CSSOM oluşur; ikisi birleşip render tree olur.
- Layout (reflow) her elemanın boyutunu ve konumunu hesaplar.
- Paint pikselleri çizer, composite katmanları GPU'da birleştirir.

CSS render'ı bloklar: CSSOM hazır olmadan çizim yapılmaz. Senkron ‹<script>› ise parse'ı bloklar; bunun için ‹defer›/‹async› kullanılır.

- Reflow: geometri değişir (width, top, eleman ekleme vb.); pahalıdır ve alt ağaca yayılır.
- Repaint: sadece görünüm değişir (color, background).
- ‹transform› ve ‹opacity› animasyonları layout ve paint'i atlayıp sadece composite aşamasında çalışır, bu yüzden en ucuzudur.`,
  code: `// Layout thrashing: okuma/yazma iç içe -> her turda zorunlu reflow
items.forEach(el => { el.style.height = el.offsetHeight + 10 + 'px'; });
// Doğrusu: önce tüm okumalar, sonra tüm yazmalar
const heights = items.map(el => el.offsetHeight);
items.forEach((el, i) => { el.style.height = heights[i] + 10 + 'px'; });`,
  tip: `“Layout thrashing” terimini ve DevTools Performance panelindeki mor (layout) blokları göstermek pratik deneyim sinyalidir.`,
  rel: ['fe-arch-performance', 'fe-react-vdom-reconciliation', 'fe-arch-web-vitals'] },

{ id: 'fe-browser-dom-events', c: 'browser', p: 'P0', s: 0,
  q: `DOM event akışı nasıl çalışır? Capturing, bubbling ve event delegation nedir?`,
  a: `Bir olay üç fazdan geçer:
- Capturing: window'dan hedefe doğru iner.
- Target: hedef elemanın kendisinde tetiklenir.
- Bubbling: hedeften window'a doğru geri çıkar.

‹addEventListener›'lar varsayılan olarak bubbling fazında çalışır; ‹{ capture: true }› ile capturing fazına alınır. ‹stopPropagation()› olayın yayılmasını durdurur. ‹preventDefault()› ise tarayıcının varsayılan davranışını engeller (form submit, link navigasyonu).

Event delegation, her elemana ayrı listener eklemek yerine tek listener'ı ortak parent'a koyup ‹event.target.closest()› ile hangi elemanın tıklandığını bulmaktır. Bu az bellek kullanır ve sonradan eklenen elemanlarda da çalışır.`,
  code: `list.addEventListener('click', (e) => {
  const btn = (e.target as HTMLElement).closest('button[data-id]');
  if (!btn || !list.contains(btn)) return;
  remove(btn.dataset.id!);
});`,
  d: `React event'leri root container'a delegate eder (React 17+); synthetic event sistemi tarayıcılar arası tutarlılık sağlar. ‹{ passive: true }› scroll/touch listener'larında scroll performansını artırır.`,
  tip: `‹target› (olayı başlatan) ile ‹currentTarget› (listener'ın bağlı olduğu) farkını bil.`,
  rel: ['fe-browser-rendering', 'fe-coding-event-emitter'] },

{ id: 'fe-browser-storage', c: 'browser', p: 'P1', s: 0,
  q: `Cookie, localStorage, sessionStorage ve IndexedDB farkları nelerdir? Hangisini ne için kullanırsın?`,
  a: `- Cookie: yaklaşık 4KB'tır ve her istekte sunucuya otomatik gider. ‹HttpOnly›, ‹Secure›, ‹SameSite›, ‹Expires› ile kontrol edilir; oturum için idealdir.
- localStorage: yaklaşık 5–10MB'tır, senkron string anahtar–değer saklar ve süresizdir. Aynı origin'deki her JS onu okuyabilir, bu yüzden XSS'te sızar.
- sessionStorage: localStorage gibidir ama sekme kapanınca silinir ve sekmeye özeldir.
- IndexedDB: asenkron ve transaction'lıdır, büyük, yapılandırılmış ve binary veri tutar; offline/PWA uygulamaları için uygundur.

Hassas token'lar için JS'in erişemediği HttpOnly cookie tercih edilir. UI tercihleri (tema, dil) localStorage'da tutulabilir.`,
  tip: `localStorage senkron olduğu için büyük JSON'u sık yazmak main thread'i bloklar; bunu söylemek detay bilgisini gösterir.`,
  rel: ['fe-integ-auth', 'fe-browser-security', 'fe-browser-csrf'] },

{ id: 'fe-browser-security', c: 'browser', p: 'P0', s: 1,
  q: `XSS nedir, türleri nelerdir? Frontend'de XSS'i nasıl önlersin (escape, sanitization, CSP)?`,
  a: `XSS, saldırganın kendi script'ini başka kullanıcıların tarayıcısında, uygulamanın origin'i altında çalıştırmasıdır. Türleri:
- Stored: zararlı veri DB'de saklanır ve diğer kullanıcılara gösterilir.
- Reflected: zararlı veri URL parametresinden gelir ve yanıtta geri yansır.
- DOM-based: istemci JS'i güvensiz veriyi DOM'a yazar.

Önlemler:
- Çıktıyı bağlama göre escape et. React/Vue metni otomatik escape eder.
- ‹dangerouslySetInnerHTML›/‹v-html›/‹innerHTML›'den kaçın. Zorunluysa DOMPurify ile sanitize et.
- ‹javascript:› URL'lerini engelle.
- Content-Security-Policy kullan: ‹script-src 'self'› ve nonce ile inline script'i yasakla.
- Token'ları HttpOnly cookie'de tut.
- Trusted Types kullan.`,
  code: `// Kötü: kullanıcı HTML'i doğrudan basmak
<div dangerouslySetInnerHTML={{ __html: comment.body }} />
// İyi: sanitize + kısıtlı etiketler
<div dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(comment.body, { ALLOWED_TAGS: ['b','i','a','p'] }) }} />
// Header: Content-Security-Policy: default-src 'self'; script-src 'self' 'nonce-r4nd0m'; object-src 'none'`,
  tip: `“React XSS'i tamamen engeller mi?” sorusuna cevap: hayır. Escape kaçışları (dangerouslySetInnerHTML, href'te javascript:, SSR'da state serileştirme) hâlâ risk taşır.`,
  imp: { cur: `XSS'in script enjeksiyonu olduğu ve girdinin temizlenmesi gerektiği doğru.`,
    miss: `XSS türleri, framework'ün otomatik escape'i ve kaçış noktaları, CSP ve token saklamayla bağlantı eksik. Girdiyi temizlemekten çok çıktıyı bağlama göre encode etmek esastır.`,
    better: `“Girdiyi doğrularım, çıktıyı bağlama göre encode ederim, CSP ile ikinci savunma hattı kurarım” şeklinde katmanlı anlat.` },
  rel: ['fe-browser-csrf', 'fe-browser-cors', 'fe-integ-auth', 'fe-react-jsx'] },

{ id: 'fe-browser-cors', c: 'browser', p: 'P0', s: 1,
  q: `CORS nedir, neden vardır? Preflight isteği ne zaman gönderilir ve CORS hatasını nasıl çözersin?`,
  a: `Same-Origin Policy, bir origin'deki (şema + host + port) JS'in başka bir origin'e yaptığı isteğin yanıtını okumasını engeller. CORS, sunucunun ‹Access-Control-Allow-Origin› gibi header'larla hangi origin'lere izin verdiğini bildirdiği mekanizmadır.

“Basit olmayan” isteklerde tarayıcı önce bir ‹OPTIONS› preflight isteği gönderir. Basit olmayan istekler şunlardır:
- PUT/DELETE/PATCH metotları
- ‹application/json› content-type
- özel header'lar (Authorization vb.)

Cookie gönderilecekse ‹credentials: 'include'› ve ‹Access-Control-Allow-Credentials: true› gerekir; bu durumda origin ‹*› olamaz.

Çözüm sunucu tarafındadır (ör. Spring'de ‹CorsConfigurationSource›). Development'ta Vite/Next proxy kullanılır.`,
  code: `// Vite dev proxy — tarayıcı aynı origin'e konuşur, CORS gerekmez
export default defineConfig({
  server: { proxy: { '/api': { target: 'http://localhost:8080', changeOrigin: true } } },
});`,
  tip: `CORS bir güvenlik duvarı değildir: sunucuyu korumaz, tarayıcıdaki kullanıcıyı korur. curl/Postman CORS'a takılmaz.`,
  imp: { cur: `Farklı origin'den gelen isteklerin tarayıcı tarafından kısıtlandığı ve sunucunun izin vermesi gerektiği doğru.`,
    miss: `Preflight, credentials kuralları ve CORS'un sunucuyu değil kullanıcıyı koruduğu bilgisi eksik.`,
    better: `“İstek aslında sunucuya gider; tarayıcı yanıtı JS'e vermez” ayrımını yap.` },
  rel: ['fe-browser-csrf', 'fe-integ-fetch-axios', 'fe-integ-auth'] },

{ id: 'fe-browser-csrf', c: 'browser', p: 'P1', s: 1,
  q: `CSRF nedir? SameSite cookie ve CSRF token nasıl koruma sağlar?`,
  a: `CSRF, kullanıcı oturum açmışken saldırgan sitenin kullanıcının tarayıcısına hedef siteye istek attırmasıdır. Tarayıcı cookie'yi otomatik eklediği için istek yetkili görünür.

Korumalar:
- ‹SameSite=Lax›/‹Strict› cookie: cross-site isteklerde cookie gönderilmez. Lax, modern tarayıcılarda varsayılandır.
- CSRF token (synchronizer veya double-submit): token bir header'da veya form alanında gönderilir.
- ‹Origin›/‹Referer› kontrolü.
- State değiştiren işlemleri GET ile yapmamak.

Token'ı cookie yerine ‹Authorization: Bearer› header'ında taşıyan API'ler CSRF'e karşı doğal olarak bağışıktır, ama XSS'e açıktırlar.`,
  tip: `“HttpOnly cookie XSS'e, SameSite + CSRF token CSRF'e karşı korur; ikisi farklı tehditler” ayrımını net yap.`,
  imp: { cur: `CSRF'in kullanıcı adına istenmeyen istek yaptırmak olduğu doğru.`,
    miss: `SameSite cookie, Bearer token ile ilişkisi ve cookie tabanlı oturumda token'ın neden gerektiği eksik.`,
    better: `Saklama yerine göre tehdit modelini karşılaştır: cookie → CSRF riski, localStorage → XSS riski.` },
  rel: ['fe-browser-security', 'fe-browser-cors', 'fe-integ-auth', 'fe-browser-storage'] },

{ id: 'fe-browser-web-workers', c: 'browser', p: 'P2', s: 0,
  q: `Web Worker ve Service Worker nedir? Ne zaman kullanılır?`,
  a: `Web Worker, ağır CPU işini ayrı bir thread'de çalıştırır; main thread ve dolayısıyla UI bloklanmaz. DOM'a erişemez ve ‹postMessage› ile iletişim kurar. Örnek kullanımlar: büyük CSV parse, görüntü işleme, büyük arama/filtreleme.

Service Worker, sayfa ile ağ arasında duran bir proxy'dir: istekleri yakalar, cache stratejileri uygular (offline/PWA), push bildirimleri ve background sync sağlar. Sadece HTTPS'te çalışır ve kendi lifecycle'ı vardır (install, activate, fetch).`,
  code: `// main.ts
const worker = new Worker(new URL('./parse.worker.ts', import.meta.url), { type: 'module' });
worker.postMessage(file);
worker.onmessage = (e) => setRows(e.data);
// parse.worker.ts
self.onmessage = async (e) => { self.postMessage(parseCsv(await e.data.text())); };`,
  tip: `Comlink gibi kütüphanelerin postMessage'ı RPC'ye çevirdiğini söylemek bonus.`,
  rel: ['fe-js-event-loop', 'fe-arch-performance'] },

{ id: 'fe-browser-html-semantics', c: 'browser', p: 'P1', s: 0,
  q: `Semantik HTML neden önemlidir? div yerine hangi elemanları kullanırsın?`,
  a: `Semantik elemanlar içeriğin anlamını tarayıcıya, ekran okuyuculara ve arama motorlarına iletir:
- yapı için ‹header›, ‹nav›, ‹main›, ‹article›, ‹section›, ‹aside›, ‹footer›
- etkileşim ve form için ‹button›, ‹a›, ‹label›, ‹fieldset›
- tablo için ‹table›

Faydaları:
- Erişilebilirlik bedavaya gelir: ‹button› klavyeyle odaklanır, Enter/Space ile çalışır ve rolü okunur.
- SEO iyileşir.
- Kod okunurluğu artar.

‹div onClick› yerine ‹button› kullanılmalı. Navigasyon için ‹a href› (yeni sekmede açılabilir), aksiyon için ‹button› kullanılır.`,
  tip: `“İlk kural: ARIA yerine doğru native elemanı kullan” — a11y sorularında güçlü açılış.`,
  rel: ['fe-arch-a11y', 'fe-next-seo'] },

{ id: 'fe-browser-css-layout', c: 'browser', p: 'P1', s: 0,
  q: `Box model, specificity, Flexbox ve Grid farkı nedir? Responsive tasarımı nasıl yaparsın?`,
  a: `- Box model: content + padding + border + margin. ‹box-sizing: border-box› ile width padding ve border'ı da kapsar.
- Specificity: ağırlık sırası inline > id > class/attribute/pseudo-class > element. Eşitlikte sonra yazılan kazanır. ‹!important›'tan kaçınılır; ‹@layer› ve ‹:where()› specificity'yi yönetmeye yardım eder.
- Flexbox tek eksenlidir (satır veya sütun): içerik odaklı hizalama, navbar ve buton grupları için uygundur.
- Grid iki eksenlidir: sayfa düzeni ve kart ızgaraları için uygundur.

Responsive tasarım için:
- mobile-first media query'ler
- akışkan birimler (‹rem›, ‹%›, ‹clamp()›)
- ‹minmax›/‹auto-fit›
- container query'ler (bileşen kendi kabına göre uyum sağlar)
- responsive görseller (‹srcset›)`,
  code: `.cards { display: grid; grid-template-columns: repeat(auto-fit, minmax(16rem, 1fr)); gap: 1rem; }
.title { font-size: clamp(1.25rem, 2vw + 1rem, 2rem); }
@container (min-width: 30rem) { .card { flex-direction: row; } }`,
  tip: `Tailwind/CSS Modules/CSS-in-JS tercihini gerekçesiyle söyle: runtime CSS-in-JS'in SSR/RSC'deki maliyetinden bahsetmek güncel bilgi gösterir.`,
  rel: ['fe-arch-design-system', 'fe-browser-rendering'] },

{ id: 'fe-browser-http-networking', c: 'browser', p: 'P1', s: 0,
  q: `Tarayıcıya URL yazdığında ne olur? HTTP/1.1, HTTP/2 ve HTTP/3 farkları nelerdir?`,
  a: `URL yazıldığında sırasıyla şunlar olur:
- DNS çözümleme
- TCP (veya QUIC) bağlantısı ve TLS handshake
- HTTP isteği ve yanıtı
- HTML parse edilir, alt kaynaklar (CSS/JS/görsel) istenir, ardından render

Protokol farkları:
- HTTP/1.1: bağlantı başına tek istek sırası vardır (head-of-line blocking); tarayıcı domain başına yaklaşık 6 bağlantı açar.
- HTTP/2: tek bağlantıda multiplexing, header sıkıştırma (HPACK) ve önceliklendirme getirir; dosyaları birleştirme ve domain sharding gibi eski optimizasyonlar gereksizleşir.
- HTTP/3: TCP yerine UDP üzerinde QUIC kullanır; paket kaybında TCP seviyesindeki head-of-line blocking yaşanmaz ve bağlantı kurulumu daha hızlıdır (mobil ağlarda avantajlı).

Ayrıca ‹preconnect›, ‹preload›, ‹dns-prefetch› resource hint'leri kritik kaynakları erkenden getirir.`,
  tip: `Bu klasik soruda derinliği sen seç: DNS cache katmanları, TLS 1.3 tek round trip ve CDN edge gibi detaylarla zenginleştir.`,
  rel: ['fe-cs-cache-http', 'fe-browser-rendering', 'fe-arch-performance'] },

/* ---------------- ARCH ---------------- */
{ id: 'fe-arch-performance', c: 'arch', p: 'P0', s: 0,
  q: `Yavaş bir React uygulamasını nasıl analiz eder ve hızlandırırsın?`,
  a: `Önce ölçerim, sonra optimize ederim. Araçlar:
- Lighthouse/PageSpeed ve gerçek kullanıcı verisi (RUM, web-vitals)
- DevTools Performance paneli
- React DevTools Profiler
- bundle analyzer

Sorunu türüne göre ayırırım:
- Yükleme yavaşsa: bundle küçültme, code splitting, tree shaking, görsel optimizasyonu (WebP/AVIF, lazy, boyut), font stratejisi, CDN ve cache header'ları, SSR/SSG.
- Etkileşim yavaşsa: gereksiz render'ları azaltma (state colocation, memo, context'i bölme), uzun listelerde virtualization (TanStack Virtual), ağır işleri Web Worker'a veya ‹useDeferredValue›/transition'a taşıma, layout thrashing'i önleme.
- Ağ yavaşsa: istek waterfall'larını paralelleştirme, cache (TanStack Query), prefetch, gereksiz isteklerde debounce.`,
  sc: `Örnek: 5.000 satırlık bir tablo her filtre değişiminde takılıyordu. Profiler'da tüm satırların yeniden render olduğunu gördüm; satırları ‹React.memo› yapıp callback'leri kararlı hale getirdim, listeyi sanallaştırdım ve filtrelemeyi ‹useDeferredValue› ile ayırdım. Sonuçta INP belirgin şekilde düştü.`,
  tip: `“Ölçmeden optimize etmem” ve önce/sonra metriği vermek, cevabı senior seviyeye taşır.`,
  rel: ['fe-arch-web-vitals', 'fe-react-memo', 'fe-arch-code-splitting', 'fe-browser-rendering'] },

{ id: 'fe-arch-web-vitals', c: 'arch', p: 'P0', s: 0,
  q: `Core Web Vitals nelerdir (LCP, INP, CLS)? Her birini nasıl iyileştirirsin?`,
  a: `- LCP (Largest Contentful Paint, hedef ≤ 2.5 sn): en büyük görünür içeriğin çizilme süresi. İyileştirme: hızlı TTFB (CDN, SSR/SSG cache), hero görseli ‹preload› ve ‹fetchpriority="high"› ile yükleme, render'ı bloklayan CSS/JS'i azaltma.
- INP (Interaction to Next Paint, hedef ≤ 200 ms; 2024'te FID'in yerini aldı): kullanıcı etkileşiminden sonraki görsel güncellemenin gecikmesi. İyileştirme: uzun task'ları bölme (‹scheduler.yield›, ‹setTimeout›), gereksiz render'ları azaltma, JS'i küçültme, hydration maliyetini düşürme.
- CLS (Cumulative Layout Shift, hedef ≤ 0.1): beklenmeyen kaymalar. İyileştirme: görsel ve reklam alanlarına boyut/‹aspect-ratio› verme, font'larda ‹font-display› ve size-adjust, içeriği mevcut içeriğin üstüne enjekte etmeme.`,
  tip: `Lab (Lighthouse) ve field (CrUX/RUM) verisinin farkını söyle; Google sıralamada field verisini kullanır.`,
  rel: ['fe-arch-performance', 'fe-next-seo', 'fe-browser-rendering'] },

{ id: 'fe-arch-code-splitting', c: 'arch', p: 'P1', s: 0,
  q: `Code splitting ve lazy loading nedir? Bundle'ı nasıl küçültürsün?`,
  a: `Code splitting, uygulamayı tek büyük bundle yerine isteğe bağlı yüklenen chunk'lara böler; dinamik ‹import()› bölme noktası oluşturur. Bölme seviyeleri:
- route seviyesi (en yüksek kazanç)
- ağır bileşen seviyesi (editör, grafik, harita)
- vendor chunk'ları

Bundle'ı küçültmenin diğer yolları:
- tree shaking (ESM + yan etkisiz modüller)
- ağır kütüphane yerine hafif alternatif (moment → date-fns/dayjs, lodash → lodash-es veya native)
- ‹import { x } from 'lib/x'› gibi spesifik import
- bundle analyzer ile izleme
- CI'da performans bütçesi`,
  code: `const Chart = lazy(() => import('./HeavyChart'));
// Kullanıcı hover edince önceden yükle (prefetch)
<Link to="/reports" onMouseEnter={() => import('./pages/Reports')}>Raporlar</Link>`,
  tip: `Aşırı bölmenin de maliyetli olduğunu söyle: çok küçük chunk'lar request ve waterfall maliyeti doğurur.`,
  rel: ['fe-react-lazy-suspense', 'fe-arch-build-tools', 'fe-arch-performance', 'fe-js-es6-modules'] },

{ id: 'fe-arch-a11y', c: 'arch', p: 'P0', s: 0,
  q: `Web erişilebilirliği (a11y) nasıl sağlarsın? WCAG ve ARIA'yı ne zaman kullanırsın?`,
  a: `WCAG 2.2'nin dört ilkesi vardır: algılanabilir, işletilebilir, anlaşılabilir, sağlam (POUR); hedef genelde AA seviyesidir. Pratik adımlar:
- semantik HTML
- tüm etkileşimlerin klavyeyle çalışması ve görünür focus stili
- yeterli kontrast (normal metinde 4.5:1)
- görsellerde anlamlı ‹alt›
- form alanlarına ‹label›, hatalarda ‹aria-describedby›
- modal'da focus trap ve kapanınca focus'u geri döndürme
- dinamik içerik için ‹aria-live›
- hareketi azaltma tercihi (‹prefers-reduced-motion›)

ARIA sadece native eleman yetmediğinde kullanılır: özel combobox, tab, dialog gibi bileşenler. Yanlış ARIA, hiç ARIA olmamasından kötüdür. Test için axe/Lighthouse ve gerçek ekran okuyucu (VoiceOver/NVDA) kullanılır; jest-axe ve Playwright ile otomasyon yapılır.`,
  code: `<button aria-expanded={open} aria-controls="menu-1" onClick={toggle}>Menü</button>
<ul id="menu-1" hidden={!open}>...</ul>
<div role="status" aria-live="polite">{saved ? 'Kaydedildi' : ''}</div>`,
  sc: `Efilli'deki WCAG odaklı çalışmandan somut bir örnek ver: hangi denetim hatasını (kontrast, focus, label) nasıl düzelttin ve nasıl doğruladın?`,
  tip: `Radix UI veya React Aria gibi erişilebilir headless kütüphaneleri, bu davranışları sıfırdan yazmamak için tercih ettiğini söyle.`,
  rel: ['fe-browser-html-semantics', 'fe-arch-design-system', 'fe-test-rtl'] },

{ id: 'fe-arch-error-validation', c: 'arch', p: 'P1', s: 0,
  q: `Frontend'de hata yönetimi ve veri doğrulamayı nasıl kurgularsın?`,
  a: `Hata yönetimi katmanları:
- render hataları için Error Boundary
- API hataları için merkezi HTTP katmanında normalize edilmiş hata tipi (ör. RFC 7807 Problem Details'ı parse etmek)
- kullanıcıya anlamlı mesaj ve retry
- beklenmeyen hatalar için global handler'lar (‹window.onerror›, ‹unhandledrejection›)
- Sentry ile izleme (source map'lerle)

Doğrulama:
- form doğrulaması için Zod/Yup ile şema
- API yanıtlarını runtime'da doğrulama (parse, don't validate): TypeScript tipleri runtime'da yoktur, dış veri ‹unknown› kabul edilip parse edilmelidir
- son söz her zaman sunucudadır`,
  code: `const UserSchema = z.object({ id: z.string(), email: z.string().email(), role: z.enum(['admin','user']) });
type User = z.infer<typeof UserSchema>;
export async function getUser(id: string): Promise<User> {
  return UserSchema.parse(await http.get(\`/users/\${id}\`));   // sözleşme bozulursa erken ve net hata
}`,
  tip: `Java'daki Bean Validation + ControllerAdvice deneyimini frontend'deki şema + merkezi hata katmanıyla eşleştir.`,
  rel: ['fe-react-error-boundary', 'fe-react-forms', 'fe-integ-api-layer', 'fe-js-errors'] },

{ id: 'fe-arch-project-structure', c: 'arch', p: 'P1', s: 1,
  q: `Büyük bir React/Next projesinde klasör yapısını nasıl kurarsın?`,
  a: `Küçük projede tür bazlı yapı yeterlidir (‹components/›, ‹hooks/›, ‹pages/›). Büyüdükçe feature/domain bazlı yapı tercih edilir: ‹features/orders/{components, hooks, api, types, index.ts}›. Bu yapının özellikleri:
- Her feature kendi UI'ını, state'ini ve API'sini barındırır.
- Dışarıya ‹index.ts› public API'si üzerinden açılır.
- Paylaşılanlar ‹shared/› (ui-kit, lib, utils) altında durur.

Bağımlılık yönü tektir: ‹app → features → shared›. Feature'lar birbirini doğrudan import etmez; bu kural ESLint (import/no-restricted-paths veya boundaries) ile zorlanır. Feature-Sliced Design bu fikrin formalleşmiş halidir. Testler ve story'ler bileşenin yanında durur (colocation).`,
  code: `src/
  app/            # routing, providers, layout
  features/
    orders/
      api/        # getOrders, useOrdersQuery
      components/ # OrderTable, OrderFilters
      model/      # types, zod schemas, store
      index.ts    # public API
  shared/
    ui/           # Button, Modal (design system)
    lib/          # http client, date utils`,
  tip: `Backend'deki package-by-feature ve modüler monolit fikriyle paralellik kur.`,
  imp: { cur: `Notta bileşenlerin, sayfaların ve servislerin ayrı klasörlerde tutulduğu temel yapı doğru.`,
    miss: `Ölçeklenme sorunu (tür bazlı yapıda bir özelliğin 5 klasöre dağılması), feature bazlı yapı ve bağımlılık kuralları eksik.`,
    better: `“Projenin boyutuna göre yapı seçerim; büyüdükçe feature bazlı yapıya ve sınırları lint ile zorlamaya geçerim.”` },
  rel: ['fe-arch-solid-patterns', 'fe-arch-microfrontends', 'fe-integ-api-layer'] },

{ id: 'fe-arch-solid-patterns', c: 'arch', p: 'P1', s: 1,
  q: `SOLID prensipleri ve tasarım desenleri frontend'de nasıl uygulanır?`,
  a: `SOLID ilkelerinin frontend karşılıkları:
- SRP: bileşen UI'dan, custom hook mantıktan, API modülü veri erişiminden sorumludur.
- OCP: bileşen değiştirilmez; ‹children›, slot ve render prop'larla genişletilir.
- LSP: bir ‹Button› varyantı, ‹Button›'ın beklenen props sözleşmesini bozmaz.
- ISP: dev bir ‹props› nesnesi yerine küçük ve odaklı props verilir.
- DIP: bileşen somut ‹axios›'a değil, enjekte edilen bir API/service arayüzüne veya hook'a bağlıdır; test ederken mock'lanabilir.

Frontend'de sık kullanılan desenler:
- Observer: event emitter, store abonelikleri
- Adapter: API yanıtını UI modeline çevirmek
- Facade: http client sarmalayıcı
- Strategy: ödeme veya validation stratejisi
- Composite: ağaç bileşenleri
- Compound Components: ‹<Tabs><Tabs.List/>…›
- Provider: Context
- HOC ve hook'larla dekorasyon`,
  code: `// Adapter: backend DTO -> UI modeli (backend değişirse tek yer değişir)
function toOrderVM(dto: OrderDto): OrderVM {
  return { id: dto.orderId, total: formatMoney(dto.totalCents / 100), status: STATUS_LABEL[dto.state] };
}`,
  tip: `Java backend'deki SOLID bilgini aynı kavramlarla React'e taşımak, fullstack bir geliştirici olarak güçlü bir köprü.`,
  imp: { cur: `SOLID harflerinin tanımları doğru.`,
    miss: `Tanımlar backend sınıf örnekleriyle kalmış; frontend'de (bileşen, hook, props) nasıl karşılık bulduğu ve FE'ye özgü desenler (compound components, adapter, observer) eksik.`,
    better: `Her harf için bir React örneği ver.` },
  rel: ['fe-react-components', 'fe-react-custom-hooks', 'fe-arch-project-structure', 'fe-coding-event-emitter'] },

{ id: 'fe-arch-design-system', c: 'arch', p: 'P1', s: 0,
  q: `Design system / component library nasıl kurulur ve sürdürülür?`,
  a: `Temeller:
- design token'lar (renk, spacing, tipografi, radius) CSS değişkenleri olarak tutulur; tema (dark/light) ve marka değişimi buradan yapılır.
- Primitive bileşenler (Button, Input, Modal) erişilebilir, headless bir temel üzerine kurulabilir (Radix/React Aria + Tailwind veya shadcn/ui yaklaşımı).
- Varyantlar tip güvenli tanımlanır (cva).
- Storybook ile dokümantasyon ve görsel test (Chromatic) yapılır.

Süreç tarafında:
- semver ile versiyonlama ve changelog
- Figma ile token senkronizasyonu
- kullanım kuralları
- breaking change'lerde codemod

Bir design system tutarlılık, hız ve erişilebilirliği ölçekler; maliyeti ise bakım ve yönetişimdir.`,
  tip: `Ne zaman “kendi kütüphanemizi yazmayalım, hazır bir kütüphaneyi tema'layalım” dediğini anlatmak olgunluk gösterir.`,
  rel: ['fe-arch-a11y', 'fe-browser-css-layout', 'fe-test-e2e'] },

{ id: 'fe-arch-build-tools', c: 'arch', p: 'P1', s: 0,
  q: `Vite ve webpack farkı nedir? Tree shaking, transpile ve bundling süreçlerini açıkla.`,
  a: `Build zincirinin adımları:
- Transpile: TS/JSX ve yeni JS söz dizimi hedef tarayıcıya çevrilir (Babel, SWC, esbuild).
- Bundling: modüller birleştirilir ve chunk'lara bölünür.
- Minify.
- Tree shaking: kullanılmayan ESM export'ları statik analizle atılır. ‹sideEffects: false› ve ESM şarttır; CommonJS bunu zorlaştırır.

Araç farkları:
- webpack: her şeyi önce bundle'lar; çok esnek, eklenti ekosistemi geniştir ama yapılandırması ağırdır.
- Vite: development'ta native ESM ile dosyaları isteğe göre sunar; bağımlılıklar esbuild ile önceden bundle'lanır. Bu sayede başlangıç ve HMR anlıktır. Production'da Rollup (yeni sürümlerde Rust tabanlı Rolldown) ile bundle'lar.
- Next.js Turbopack, Rspack gibi Rust tabanlı araçlar da benzer hız hedefler.`,
  tip: `“Dev ve prod farklı araçlarla çalıştığı için nadiren davranış farkı çıkabilir” notu, Vite'ı derinlemesine bildiğini gösterir.`,
  rel: ['fe-arch-code-splitting', 'fe-js-es6-modules', 'fe-ts-tsconfig'] },

{ id: 'fe-arch-microfrontends', c: 'arch', p: 'P2', s: 0,
  q: `Micro-frontend nedir? Ne zaman mantıklıdır, ne zaman değildir?`,
  a: `Micro-frontend, büyük bir frontend'i bağımsız ekiplerin ayrı geliştirip deploy ettiği parçalara bölmektir; backend'deki mikroservis fikrinin karşılığıdır. Yöntemler:
- Module Federation (runtime'da uzak bundle yükleme)
- iframe
- Web Components
- build-time paketler
- route bazlı ayrım (farklı uygulamalar farklı path'lerde)

Mantıklı olduğu durum: birçok bağımsız ekip ve ayrı yayın döngüleri ihtiyacı.

Maliyetleri:
- tekrarlanan bağımlılıklar ve bundle şişmesi
- UX ve tasarım tutarsızlığı
- paylaşılan state ve routing karmaşıklığı
- operasyonel yük

Küçük ve orta ekiplerde iyi modülerleştirilmiş bir monorepo (Nx/Turborepo) genelde daha iyidir.`,
  tip: `Mikroservislerdeki “dağıtık monolit” tuzağının frontend'deki karşılığını söyle.`,
  rel: ['fe-arch-project-structure', 'fe-cs-system-design-fe'] },

{ id: 'fe-arch-i18n', c: 'arch', p: 'P2', s: 0,
  q: `Çok dilli (i18n) bir uygulamayı nasıl kurgularsın?`,
  a: `Kurgu adımları:
- Metinleri anahtar bazlı mesaj dosyalarına taşı ve kütüphane kullan (react-i18next, next-intl, vue-i18n).
- Sayıları, tarihleri ve para birimlerini ‹Intl› API ile formatla.
- Çoğullama kurallarında ICU MessageFormat kullan (Türkçe ve İngilizce farklı kurallara sahiptir).
- RTL diller için CSS logical properties kullan (‹margin-inline-start›).
- Locale'i URL'den belirle (‹/tr/…›) ve SEO için ‹hreflang› ekle.
- Dil dosyalarını lazy load et.
- Çeviri eksiklerini CI'da yakala.`,
  code: `new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY' }).format(1234.5); // ₺1.234,50
new Intl.DateTimeFormat('tr-TR', { dateStyle: 'long' }).format(new Date());`,
  tip: `Türkçe'ye özgü ‹toLocaleUpperCase('tr')› (i → İ) hatası güzel ve gerçek bir örnektir.`,
  rel: ['fe-next-routing', 'fe-arch-project-structure'] },

/* ---------------- INTEG ---------------- */
{ id: 'fe-integ-fetch-axios', c: 'integ', p: 'P1', s: 0,
  q: `fetch ile axios farkı nedir? İstekleri iptal etme, timeout ve interceptor'ları nasıl kurarsın?`,
  a: `‹fetch› native'dir. HTTP 4xx/5xx durumunda reject etmez; ‹response.ok›'u kendin kontrol edersin. JSON'u elle parse edersin ve timeout için ‹AbortSignal.timeout()› kullanırsın.

‹axios›:
- non-2xx durumunda hata fırlatır
- JSON'u otomatik dönüştürür
- request/response interceptor'ları (token ekleme, 401'de refresh) sunar
- upload progress desteği verir

İkisinde de iptal için ‹AbortController› kullanılır. Bu, unmount'ta veya yeni arama geldiğinde eski isteği iptal ederek race condition'ı önler. Pratikte iyi bir yaklaşım: ince bir http wrapper yazıp hata normalizasyonunu, base URL'i, auth'u ve timeout'u tek yerde toplamak.`,
  code: `export async function http<T>(path: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(BASE_URL + path, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...init.headers },
    credentials: 'include',
    signal: init.signal ?? AbortSignal.timeout(10_000),
  });
  if (!res.ok) throw new ApiError(res.status, await res.json().catch(() => null));
  return res.status === 204 ? (undefined as T) : res.json();
}`,
  tip: `“fetch 404'te reject eder mi?” sorusu sık gelir: hayır, sadece ağ hatasında reject eder.`,
  rel: ['fe-integ-api-layer', 'fe-js-promise-async', 'fe-browser-cors'] },

{ id: 'fe-integ-data-fetching', c: 'integ', p: 'P0', s: 0,
  q: `TanStack Query (React Query) ne çözer? Cache, stale time ve invalidation nasıl çalışır?`,
  a: `Sunucu state'ini yönetir: cache, aynı isteğin tekilleştirilmesi (dedupe), arka planda yeniden doğrulama (stale-while-revalidate), retry, pagination/infinite query, mutation ve optimistic update. ‹useEffect› + ‹useState› ile elle yazılan boilerplate ile race condition'ları ortadan kaldırır.

Temel kavramlar:
- ‹queryKey›: cache anahtarıdır; parametreler anahtara dahil edilir.
- ‹staleTime›: veri ne kadar süre taze sayılır (bu sürede yeniden istek atılmaz).
- ‹gcTime›: kullanılmayan cache ne kadar süre bellekte kalır.

Mutation sonrası ‹invalidateQueries› ilgili sorguları bayat işaretleyip yeniden çeker.`,
  code: `const { data, isPending, isError, error } = useQuery({
  queryKey: ['orders', { page, status }],
  queryFn: ({ signal }) => api.getOrders({ page, status }, signal),
  staleTime: 30_000,
  placeholderData: keepPreviousData,      // sayfa değişirken eski veriyi göster
});

const qc = useQueryClient();
const cancel = useMutation({
  mutationFn: api.cancelOrder,
  onSuccess: () => qc.invalidateQueries({ queryKey: ['orders'] }),
});`,
  tip: `“Redux'ta tuttuğumuz verinin çoğu aslında sunucu cache'iydi; React Query'ye geçince store küçüldü” gibi bir deneyim cümlesi etkileyicidir.`,
  rel: ['fe-integ-states', 'fe-vue-state-management', 'fe-react-useeffect', 'fe-next-data-fetching'] },

{ id: 'fe-integ-states', c: 'integ', p: 'P0', s: 0,
  q: `Bir API çağrısının loading, error, empty ve success durumlarını nasıl ele alırsın? Optimistic update nedir?`,
  a: `Her uzak veri dört durumdan birindedir. Bunlar ayrı boolean'larla değil, discriminated union ile modellenmelidir; böylece aynı anda “hem loading hem error” gibi imkânsız durumlar tipte engellenir. UI tarafında:
- loading: layout'u koruyan skeleton
- error: anlaşılır mesaj ve “tekrar dene”
- empty: yönlendirici bir boş ekran
- success: veri

Optimistic update, sunucu yanıtını beklemeden UI'ı hemen günceller; hata olursa önceki state'e geri alınır (rollback). Like, todo tamamlama gibi düşük riskli ve yüksek başarı oranlı işlemler için uygundur; ödeme gibi kritik işlemler için uygun değildir.`,
  code: `type Remote<T> =
  | { status: 'loading' }
  | { status: 'error'; error: ApiError }
  | { status: 'success'; data: T };

useMutation({
  mutationFn: api.toggleTodo,
  onMutate: async (id) => {
    await qc.cancelQueries({ queryKey: ['todos'] });
    const prev = qc.getQueryData<Todo[]>(['todos']);
    qc.setQueryData<Todo[]>(['todos'], t => t?.map(x => x.id === id ? { ...x, done: !x.done } : x));
    return { prev };
  },
  onError: (_e, _id, ctx) => qc.setQueryData(['todos'], ctx?.prev),   // rollback
  onSettled: () => qc.invalidateQueries({ queryKey: ['todos'] }),
});`,
  tip: `Spinner'ların kısa sürelerde titremesini önlemek için gecikmeli gösterme (ör. 200 ms sonra) gibi UX detayları puan kazandırır.`,
  rel: ['fe-ts-discriminated-union', 'fe-integ-data-fetching', 'fe-react-lazy-suspense'] },

{ id: 'fe-integ-api-layer', c: 'integ', p: 'P1', s: 0,
  q: `Frontend'de API katmanını nasıl tasarlarsın? Backend ile tip güvenliğini (OpenAPI codegen) nasıl sağlarsın?`,
  a: `Bileşenler ‹fetch›'i doğrudan çağırmaz. Katmanlar:
- ‹shared/lib/http›: base URL, auth, hata normalizasyonu
- ‹features/x/api›: endpoint fonksiyonları ve DTO → UI modeli adapter'ları
- hook'lar: ‹useOrdersQuery›

Tip güvenliği için Spring backend'in ürettiği OpenAPI şemasından TypeScript tipleri ve client üretilir (openapi-typescript, orval, openapi-generator); bu üretim CI'da çalışır ve sözleşme değişince build kırılır. TS monorepo'larda tRPC veya paylaşılan Zod şemaları kullanılabilir. Runtime'da kritik yanıtlar ayrıca Zod ile doğrulanabilir.`,
  code: `// openapi-typescript + openapi-fetch
import createClient from 'openapi-fetch';
import type { paths } from './generated/api';
const api = createClient<paths>({ baseUrl: '/api' });
const { data, error } = await api.GET('/orders/{id}', { params: { path: { id } } }); // path/yanıt tipli`,
  tip: `Java + TS bilen fullstack biri için “springdoc → OpenAPI → TS client” zincirini anlatmak çok güçlü bir koz.`,
  rel: ['fe-ts-type-safe-api', 'fe-integ-fetch-axios', 'fe-arch-error-validation', 'fe-integ-rest-contract'] },

{ id: 'fe-integ-auth', c: 'integ', p: 'P0', s: 1,
  q: `Frontend'de JWT ile kimlik doğrulama nasıl yapılır? Token nerede saklanır, refresh nasıl çalışır?`,
  a: `JWT imzalıdır, şifreli değildir: payload base64url ile kodlanır ve herkes okuyabilir. Bu yüzden içine hassas veri konmaz; doğrulama sunucuda imza kontrolüyle yapılır.

Saklama seçenekleri:
- En güvenli yaygın yaklaşım: access ve refresh token'ı ‹HttpOnly; Secure; SameSite› cookie'de tutmak. JS erişemez, dolayısıyla XSS ile çalınamaz; CSRF'e karşı SameSite ve CSRF token eklenir.
- Alternatif: kısa ömürlü access token'ı bellekte (değişkende) tutmak ve refresh'i HttpOnly cookie'de saklamak.
- localStorage, XSS'te token'ın çalınmasına açıktır.

Refresh akışı:
- 401 gelince tek bir refresh isteği yapılır; eşzamanlı istekler kuyruğa alınıp bu refresh promise'ini bekler.
- Refresh token rotation uygulanır.
- Logout'ta sunucu tarafında token geçersiz kılınır.

Frontend'deki route guard sadece UX içindir; gerçek yetkilendirme API'dedir.`,
  code: `let refreshing: Promise<void> | null = null;
async function withAuth<T>(call: () => Promise<T>): Promise<T> {
  try { return await call(); }
  catch (e) {
    if (!(e instanceof ApiError) || e.status !== 401) throw e;
    refreshing ??= http('/auth/refresh', { method: 'POST' }).finally(() => { refreshing = null; });
    await refreshing;                      // eşzamanlı 401'ler tek refresh'i bekler
    return call();
  }
}`,
  tip: `“JWT şifrelidir” demek klasik bir hatadır. “İmzalı, şifreli değil” demek ve saklama trade-off'unu tehdit modeliyle anlatmak seni ayırır.`,
  imp: { cur: `JWT'nin header.payload.signature yapısı ve stateless kimlik doğrulama için kullanıldığı doğru.`,
    miss: `Token'ın şifreli olduğu izlenimi veriliyor (imzalıdır, payload okunabilir). localStorage'da saklamanın XSS riski, refresh akışı ve eşzamanlı 401 yönetimi eksik.`,
    better: `“İmza bütünlüğü sağlar, gizlilik sağlamaz; token'ı HttpOnly cookie'de tutar, refresh'i tek uçuşta yaparım.”` },
  rel: ['fe-browser-storage', 'fe-browser-csrf', 'fe-browser-security', 'fe-next-middleware'] },

{ id: 'fe-integ-rest-contract', c: 'integ', p: 'P1', s: 1,
  q: `REST API'yi frontend gözünden değerlendir: HTTP metotları, status kodları ve idempotency neden önemli?`,
  a: `Metotlar:
- GET: okuma; güvenli ve idempotent.
- POST: oluşturma; idempotent değildir.
- PUT: tamamen değiştirme; idempotent.
- PATCH: kısmi güncelleme.
- DELETE: silme; idempotent.

Frontend'in tepki verdiği status kodları:
- 200/201/204: başarılı (201'de ‹Location›)
- 400/422: doğrulama hatası; alan bazlı hataları forma bas
- 401: oturum yok; refresh veya login
- 403: yetki yok; bilgilendir
- 404
- 409: çakışma, ör. optimistic locking; kullanıcıya “veri değişti” göster
- 429: rate limit; ‹Retry-After› ile bekle
- 5xx: retry/backoff

Idempotency, retry'ın güvenli olup olmadığını belirler. POST'u tekrar denerken çift sipariş oluşmasını ‹Idempotency-Key› header'ı önler. Tutarlı bir hata formatı (Problem Details) frontend'de tek bir hata katmanı yazmayı sağlar.`,
  tip: `Backend tarafını da bildiğin için “frontend'in ihtiyacına göre API sözleşmesini birlikte tasarladım” (pagination formatı, hata şeması) örneğini ver.`,
  imp: { cur: `REST'in kaynak odaklı yapısı ve HTTP metotlarının tanımları doğru.`,
    miss: `Frontend açısından status kodlarına göre davranış, idempotency'nin retry ile ilişkisi ve hata formatı sözleşmesi eksik.`,
    better: `Her status kodu için UI'ın ne yaptığını söyle.` },
  rel: ['fe-integ-api-layer', 'fe-integ-auth', 'fe-integ-pagination', 'fe-cs-cache-http'] },

{ id: 'fe-integ-batching', c: 'integ', p: 'P2', s: 1,
  q: `Request batching nedir? Çok sayıda küçük isteği nasıl azaltırsın?`,
  a: `Batching, kısa bir zaman penceresinde biriken istekleri tek istekte birleştirmektir. Örneğin 50 kullanıcı avatarı için 50 istek yerine ‹/users?ids=1,2,3…› ile tek istek atılır. DataLoader deseni, aynı tick içindeki ‹load(id)› çağrılarını toplayıp tek bir batch fonksiyonu çağırır ve sonuçları cache'ler.

Diğer azaltma yolları:
- deduplication: aynı istek uçuştayken tekrar atılmaz
- arama kutusunda debounce
- GraphQL veya BFF ile ekrana özel tek endpoint
- HTTP/2 multiplexing: bağlantı maliyetini düşürür ama istek sayısını düşürmez`,
  code: `function createBatcher<K, V>(fetchMany: (keys: K[]) => Promise<Map<K, V>>) {
  let queue: { key: K; resolve: (v: V | undefined) => void; reject: (e: unknown) => void }[] = [];
  return (key: K) => new Promise<V | undefined>((resolve, reject) => {
    queue.push({ key, resolve, reject });
    if (queue.length === 1) queueMicrotask(async () => {
      const batch = queue; queue = [];
      try { const res = await fetchMany([...new Set(batch.map(b => b.key))]); batch.forEach(b => b.resolve(res.get(b.key))); }
      catch (e) { batch.forEach(b => b.reject(e)); }
    });
  });
}`,
  tip: `Batching ile debounce'u karıştırma: debounce isteği erteler ve sadece sonuncuyu gönderir, batching ise hepsini birleştirir.`,
  imp: { cur: `Birden fazla isteği tek istekte toplamanın ağ yükünü azalttığı doğru.`,
    miss: `Uygulama deseni (DataLoader, microtask penceresi), dedupe ve backend'in toplu endpoint sunması gerektiği eksik.`,
    better: `Bir zaman penceresi + toplu endpoint + sonuçları çağıranlara dağıtma akışını anlat.` },
  rel: ['fe-coding-debounce', 'fe-js-event-loop', 'fe-integ-data-fetching'] },

{ id: 'fe-integ-realtime', c: 'integ', p: 'P1', s: 0,
  q: `Gerçek zamanlı veri için polling, long polling, SSE ve WebSocket arasında nasıl seçim yaparsın?`,
  a: `- Polling: belirli aralıklarla istek atılır; basittir ama gecikmeli ve israflıdır. Düşük frekanslı güncellemeler için yeterlidir (TanStack Query ‹refetchInterval›).
- Long polling: sunucu veri gelene kadar yanıtı bekletir.
- SSE (Server-Sent Events): sunucudan istemciye tek yönlü, HTTP üzerinden metin akışıdır; otomatik yeniden bağlanır. Bildirim, canlı log ve LLM token akışı için idealdir.
- WebSocket: çift yönlü, düşük gecikmeli bağlantıdır; chat, ortak düzenleme ve oyun için uygundur. Yeniden bağlanma, heartbeat ve mesaj sıralaması kendin (veya Socket.IO/STOMP ile) yönetilir.

Spring tarafında SSE için ‹SseEmitter›/WebFlux, WebSocket için STOMP kullanılır. Gelen gerçek zamanlı olaylarla Query cache'i güncellemek (‹setQueryData›) iyi bir entegrasyon desenidir.`,
  code: `useEffect(() => {
  const es = new EventSource('/api/notifications/stream', { withCredentials: true });
  es.onmessage = (e) => qc.setQueryData(['notifications'], (old: N[] = []) => [JSON.parse(e.data), ...old]);
  return () => es.close();
}, [qc]);`,
  tip: `Ölçekleme sorusuna hazır ol: çok instance'lı backend'de WebSocket için sticky session veya pub/sub (Redis) gerekir.`,
  rel: ['fe-react-useeffect', 'fe-integ-data-fetching', 'fe-cs-system-design-fe'] },

{ id: 'fe-integ-pagination', c: 'integ', p: 'P1', s: 0,
  q: `Offset ve cursor pagination farkı nedir? Infinite scroll'u nasıl uygularsın?`,
  a: `Offset pagination (‹?page=3&size=20›): sayfa numarası gösterip istenen sayfaya atlamak kolaydır. Dezavantajları: büyük offset'lerde DB yavaşlar; araya kayıt eklenince satırlar kayar veya tekrar eder.

Cursor (keyset) pagination (‹?after=<lastId>›): tutarlı ve hızlıdır, feed ve infinite scroll için idealdir; dezavantajı rastgele sayfaya atlanamamasıdır.

Infinite scroll için:
- ‹useInfiniteQuery› + ‹IntersectionObserver› ile sentinel eleman kullanılır.
- Uzun listede virtualization yapılır.
- Erişilebilirlik için “daha fazla yükle” butonu alternatifi sunulur.
- Scroll konumu geri dönüşte korunur.

Filtre ve sayfa bilgisini URL query'de tutmak paylaşılabilirlik ve geri tuşu için önemlidir.`,
  code: `const { data, fetchNextPage, hasNextPage, isFetchingNextPage } = useInfiniteQuery({
  queryKey: ['feed'],
  queryFn: ({ pageParam }) => api.getFeed({ after: pageParam }),
  initialPageParam: undefined as string | undefined,
  getNextPageParam: (last) => last.nextCursor ?? undefined,
});
const ref = useRef<HTMLDivElement>(null);
useEffect(() => {
  const io = new IntersectionObserver(([e]) => e.isIntersecting && hasNextPage && fetchNextPage());
  if (ref.current) io.observe(ref.current);
  return () => io.disconnect();
}, [hasNextPage, fetchNextPage]);`,
  tip: `Backend'de keyset sorgusunu (‹WHERE id < :cursor ORDER BY id DESC LIMIT 20›) yazabildiğini söylemek fullstack derinliği gösterir.`,
  rel: ['fe-integ-data-fetching', 'fe-integ-rest-contract', 'fe-arch-performance'] },

{ id: 'fe-integ-file-upload', c: 'integ', p: 'P2', s: 0,
  q: `Büyük dosya yüklemeyi frontend'de nasıl tasarlarsın?`,
  a: `Küçük dosya ‹FormData› ile multipart olarak gönderilir. Büyük dosyalarda:
- Backend'in ürettiği presigned URL ile dosya doğrudan S3 gibi bir depolamaya yüklenir; uygulama sunucusu bu yükü taşımaz.
- Çok büyük dosyalar parçalı (multipart/chunked) yüklenir; resumable yükleme ve parça başına retry yapılır.
- İlerleme gösterilir: XHR ‹upload.onprogress› veya axios ‹onUploadProgress› (fetch upload progress'i yaygın desteklemez).
- İptal için AbortController kullanılır.
- İstemcide tip ve boyut ön kontrolü yapılır, ama asıl doğrulama sunucuda yapılır (MIME sniffing, virüs taraması).
- Görseller isteğe bağlı olarak istemcide sıkıştırılabilir.`,
  tip: `“Dosyayı uygulama sunucusundan geçirmem, presigned URL kullanırım” cümlesi sistem tasarımı farkındalığını gösterir.`,
  rel: ['fe-integ-fetch-axios', 'fe-browser-web-workers', 'fe-cs-system-design-fe'] }
);
