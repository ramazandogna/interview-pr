/* FRONTEND — React, Next.js, Vue & State Management */
QB.fe.qs.push(
/* ---------------- REACT ---------------- */
{ id: 'fe-react-what', c: 'react', p: 'P0', s: 1,
  q: `React nedir, nasıl çalışır? SPA, MPA ve SSR farkları nelerdir?`,
  a: `React, UI'yi state'in bir fonksiyonu olarak (‹UI = f(state)›) bildirimsel (declarative) şekilde tanımlayan bir kütüphanedir: state değişince bileşen yeniden render edilir, React yeni çıktıyı öncekiyle karşılaştırır (reconciliation) ve DOM'a sadece gereken değişiklikleri uygular. SPA tek HTML yükler, sonraki gezinmeleri JS ile istemcide yapar; MPA her sayfada sunucudan yeni HTML alır; SSR HTML'i sunucuda üretip gönderir, ardından JS ile hydrate eder — daha hızlı ilk görüntü ve SEO sağlar.`,
  d: `React sadece view katmanıdır: routing, data fetching, form ve global state için ekosistem (React Router/Next.js, TanStack Query, React Hook Form, Zustand/Redux) kullanılır. React 18 concurrent rendering, React 19 Actions, ‹use›, Server Components ve React Compiler'ı getirdi.`,
  tip: `“React bir framework değil kütüphane; Next.js onun üzerinde framework” ayrımını net yap.`,
  imp: { cur: `React'in SPA odaklı UI kütüphanesi olduğu, SPA/MPA/SSR tanımları ve örnekleri doğru.`,
    miss: `React'in temel zihinsel modeli (UI = f(state), declarative render, reconciliation) anlatılmamış; SSR'ın hydration adımı eksik.`,
    better: `Önce “state değişir → render → diff → commit” döngüsünü söyle, sonra render stratejilerini karşılaştır.` },
  rel: ['fe-react-vdom-reconciliation', 'fe-next-rendering'] },

{ id: 'fe-react-jsx', c: 'react', p: 'P1', s: 1,
  q: `JSX nedir ve neye derlenir? JSX kuralları nelerdir?`,
  a: `JSX, JavaScript içinde HTML benzeri sözdizimidir; derleyici (Babel/SWC/TS) onu fonksiyon çağrılarına çevirir. React 17+ yeni JSX transform ile ‹_jsx("h1", {...})› çağrısına derlenir — bu yüzden her dosyada ‹import React› gerekmez. Kurallar: tek kök eleman (veya Fragment ‹<>...</>›), ‹class› yerine ‹className›, ‹for› yerine ‹htmlFor›, camelCase olay isimleri (‹onClick›), kendi bileşenler büyük harfle başlar, ‹{}› içinde ifade (statement değil) yazılır, JSX içindeki değerler otomatik escape edilir (XSS koruması).`,
  code: `const el = <h1 className="title">Merhaba, {user.name}</h1>;
// derlenmiş hali (React 17+)
import { jsx as _jsx } from 'react/jsx-runtime';
const el2 = _jsx('h1', { className: 'title', children: ['Merhaba, ', user.name] });`,
  tip: `Koşullu render'da ‹{count && <Badge/>}› tuzağını söyle: count 0 ise ekrana “0” basılır; ‹count > 0 &&› kullan.`,
  imp: { cur: `JSX'in createElement'a dönüştüğü ve temel kurallar doğru.`,
    miss: `Notta “React kullanırken bu import zorunludur” deniyor; React 17'deki yeni JSX transform'dan beri JSX için ‹import React› gerekmez (sadece hook gibi API'leri import edersin).`,
    better: `“Eskiden JSX React.createElement'a derlendiği için import gerekiyordu; yeni transform ile gerekmiyor.”` },
  rel: ['fe-react-components', 'fe-browser-security'] },

{ id: 'fe-react-components', c: 'react', p: 'P1', s: 1,
  q: `Component nedir? Function ve class component farkı; presentational/container ayrımı ve composition.`,
  a: `Component, props alıp UI döndüren yeniden kullanılabilir birimdir. Modern React'te function component + hook'lar standarttır; class component'ler (lifecycle metotları, ‹this.state›) legacy kodda kalmıştır (Error Boundary hariç hâlâ class gerekir). Presentational bileşen sadece veriyi gösterir, container veri/iş mantığını yönetir — bugün bu ayrım genelde custom hook'larla yapılır. React kalıtım yerine composition'ı önerir: ‹children› ve render prop'larla bileşenler birleştirilir.`,
  code: `function Card({ title, children, footer }: { title: string; children: React.ReactNode; footer?: React.ReactNode }) {
  return (<section className="card"><h2>{title}</h2>{children}{footer && <footer>{footer}</footer>}</section>);
}
<Card title="Siparişler" footer={<Button>Tümü</Button>}><OrderList /></Card>`,
  tip: `“Composition over inheritance” prensibini backend'deki OOP bilginle köprüle.`,
  rel: ['fe-react-state-props', 'fe-react-prop-drilling'] },

{ id: 'fe-react-state-props', c: 'react', p: 'P0', s: 1,
  q: `Props ve state farkı nedir? State güncellemeleri neden asenkron/batch'lidir? Lifting state up nedir?`,
  a: `Props, parent'tan gelen salt okunur girdilerdir; bileşen props'u değiştiremez. State, bileşenin kendi yönettiği ve zamanla değişen verisidir; setter ile güncellenir ve yeniden render tetikler. Set çağrısı state'i hemen değiştirmez, bir sonraki render'ı planlar; React 18 tüm güncellemeleri (event, timeout, promise) otomatik batch'ler. Önceki değere dayanan güncellemede functional update kullanılır. İki kardeş bileşen aynı veriyi paylaşıyorsa state ortak parent'a taşınır (lifting state up) ve props ile aşağı, callback'lerle yukarı akar (tek yönlü veri akışı).`,
  code: `const [count, setCount] = useState(0);
function addThree() {
  setCount(count + 1); setCount(count + 1); setCount(count + 1); // sonuç: +1
  setCount(c => c + 1); setCount(c => c + 1); setCount(c => c + 1); // sonuç: +3
}`,
  d: `Türetilebilen veriyi state'e koyma (ör. ‹fullName›, filtrelenmiş liste) — render sırasında hesapla; aksi halde senkronizasyon hataları çıkar. State'i ihtiyaç duyulan en alt seviyede tut (colocation).`,
  tip: `Batch örneği (count+1 üç kez = +1) çok sık sorulan bir mini sorudur.`,
  imp: { cur: `Props/state farkı, “props değiştirilemez” kuralı ve örnekler doğru.`,
    miss: `“Her setCount çağrısında bileşen yeniden çalışır” ifadesi eksik: güncellemeler batch'lenir ve state bir sonraki render'da değişir; aynı handler'daki ‹count› değeri eski kalır. Türetilmiş state ve lifting state up eksik.`,
    better: `“setState bir sonraki render'ı planlar; önceki değere dayalı güncellemede functional update kullanırım.”` },
  rel: ['fe-react-hooks-rules', 'fe-js-copy-immutability', 'fe-react-prop-drilling'] },

{ id: 'fe-react-hooks-rules', c: 'react', p: 'P0', s: 0,
  q: `Hook nedir? Hook kuralları neden var?`,
  a: `Hook'lar function component'lerin state, effect, context, ref gibi React özelliklerini kullanmasını sağlayan fonksiyonlardır. Kurallar: sadece en üst seviyede çağır (koşul, döngü, erken return içinde değil) ve sadece component veya custom hook içinde çağır. Sebep: React hook state'ini bileşen başına bir liste olarak çağrı sırasına göre eşler; sıra render'dan render'a değişirse state yanlış hook'a bağlanır.`,
  tip: `ESLint ‹react-hooks› eklentisinin (rules-of-hooks, exhaustive-deps) bu kuralları zorladığını belirt.`,
  rel: ['fe-react-useeffect', 'fe-react-custom-hooks'] },

{ id: 'fe-react-useeffect', c: 'react', p: 'P0', s: 1,
  q: `useEffect ne işe yarar? Dependency array ve cleanup nasıl çalışır? Ne zaman useEffect'e ihtiyacın yoktur?`,
  a: `useEffect, render commit edildikten sonra bileşeni dış sistemlerle senkronize etmek için kullanılır (abonelik, timer, DOM API, ağ isteği). Dependency array: yoksa her render'dan sonra, ‹[]› ise mount'ta bir kez, ‹[a, b]› ise a veya b değiştiğinde çalışır. Cleanup fonksiyonu effect tekrar çalışmadan önce ve unmount'ta çalışır (listener/timer/abonelik temizliği, iptal). Türetilmiş veri hesaplamak, event'e bağlı mantık veya props'tan state kopyalamak için useEffect gerekmez.`,
  code: `useEffect(() => {
  const controller = new AbortController();
  fetch(\`/api/users/\${id}\`, { signal: controller.signal })
    .then(r => r.json()).then(setUser)
    .catch(e => { if (e.name !== 'AbortError') setError(e); });
  return () => controller.abort();   // id değişirse eski istek iptal -> race condition yok
}, [id]);`,
  d: `- React 18 StrictMode development'ta effect'leri mount → cleanup → mount şeklinde iki kez çalıştırır; cleanup'ı eksik effect'leri ortaya çıkarmak içindir.
- Dependency'leri eksik yazmak stale closure, fazla/nesne referansı yazmak sonsuz döngü üretir.
- Veri çekmek için production'da genelde TanStack Query/SWR veya framework loader'ları/Server Components tercih edilir (cache, dedupe, retry, race koşulları).
- ‹useLayoutEffect› paint'ten önce senkron çalışır (ölçüm yapıp titremeyi önlemek için).`,
  tip: `“You might not need an effect” bakışını göstermek (türetilmiş state'i render'da hesaplamak) 3 yıllık bir React geliştiricisini ayırır.`,
  imp: { cur: `Mount/update/unmount eşlemesi ve interval cleanup örneği doğru ve faydalı.`,
    miss: `useEffect'i lifecycle metotlarının birebir karşılığı gibi anlatmak eksik bir zihinsel model: effect “senkronizasyon” içindir ve paint'ten sonra çalışır; StrictMode'daki çift çalışma ve fetch'te race condition/iptal anlatılmamış.`,
    better: `“useEffect bileşeni dış bir sistemle senkronize eder; dependency değişince önce cleanup, sonra yeni effect çalışır.”` },
  rel: ['fe-react-lifecycle', 'fe-js-closure', 'fe-integ-data-fetching'] },

{ id: 'fe-react-lifecycle', c: 'react', p: 'P1', s: 1,
  q: `React component lifecycle'ı nedir? Class lifecycle metotlarının hook karşılıkları nelerdir?`,
  a: `Bir bileşen mount (ilk kez DOM'a eklenir), update (props/state/context değişimiyle yeniden render) ve unmount (DOM'dan kaldırılır) evrelerinden geçer. Her güncellemede render fazı (saf hesaplama, kesilebilir) ve commit fazı (DOM'a uygulama, effect'ler) vardır. Kabaca: ‹componentDidMount› ≈ ‹useEffect(fn, [])›, ‹componentDidUpdate› ≈ ‹useEffect(fn, [deps])›, ‹componentWillUnmount› ≈ effect cleanup; ‹shouldComponentUpdate› ≈ ‹React.memo›.`,
  tip: `Eşlemeyi verdikten sonra “hook'lar lifecycle yerine senkronizasyon düşüncesini teşvik eder” notunu ekle.`,
  imp: { cur: `Mount/update/unmount evreleri ve class karşılıkları doğru.`, miss: `Render ve commit fazı ayrımı eksik; render fazının saf olması gerektiği (yan etki yok) belirtilmemiş.`, better: `Render = hesapla, commit = uygula ayrımını ekle.` },
  rel: ['fe-react-useeffect', 'fe-react-vdom-reconciliation'] },

{ id: 'fe-react-useref', c: 'react', p: 'P1', s: 0,
  q: `useRef ne için kullanılır? useState'ten farkı nedir?`,
  a: `useRef render'lar arasında kalıcı, değiştirilebilir bir kutu (‹{ current }›) döner; değiştirmek render tetiklemez. Kullanım: DOM elementine erişim (focus, ölçüm, scroll), timer/abort controller id'si, önceki değeri saklama, render'ı etkilemeyen mutable değerler. useState değişince UI güncellenir; UI'yi etkilemeyen veri için ref yeterlidir. Render sırasında ref okumak/yazmak saflığı bozar.`,
  code: `const inputRef = useRef<HTMLInputElement>(null);
useEffect(() => { inputRef.current?.focus(); }, []);
return <input ref={inputRef} />;   // React 19: ref function component'e normal prop olarak geçebilir (forwardRef gerekmez)`,
  tip: `Uncontrolled form input'larının ref ile okunduğunu ve React Hook Form'un bu yaklaşımla performans kazandığını bağla.`,
  rel: ['fe-react-forms'] },

{ id: 'fe-react-memo', c: 'react', p: 'P1', s: 0,
  q: `useMemo, useCallback ve React.memo ne zaman gerçekten işe yarar? Gereksiz render'ları nasıl önlersin?`,
  a: `React.memo bileşeni, props'u sığ olarak değişmediyse yeniden render etmez. useMemo pahalı hesaplamanın sonucunu, useCallback fonksiyon referansını dependency'ler değişmedikçe sabit tutar. Asıl kullanım: memo'lanmış child'a referans kararlı props geçmek, effect dependency'lerini kararlı tutmak ve gerçekten pahalı hesaplamalar. Her yere eklemek maliyetlidir (karşılaştırma + bellek + okunurluk); önce Profiler ile ölç. Daha etkili yöntemler: state'i aşağı taşımak, children olarak geçmek (composition), context'i bölmek, büyük listeleri sanallaştırmak. React Compiler (React 19 dönemi) memoization'ı otomatikleştirir.`,
  code: `const Row = React.memo(function Row({ item, onSelect }: RowProps) { ... });

function List({ items }: { items: Item[] }) {
  const [selected, setSelected] = useState<string>();
  const onSelect = useCallback((id: string) => setSelected(id), []);   // kararlı referans
  const sorted = useMemo(() => [...items].sort(byDate), [items]);
  return sorted.map(i => <Row key={i.id} item={i} onSelect={onSelect} />);
}`,
  tip: `“Bileşen neden render olur?” sorusunun cevabı: kendi state'i değişti, parent render oldu veya kullandığı context değişti. Props değişimi tek başına sebep değil — parent render'ı sebeptir.`,
  rel: ['fe-arch-performance', 'fe-react-context', 'fe-react-vdom-reconciliation'] },

{ id: 'fe-react-context', c: 'react', p: 'P1', s: 0,
  q: `Context API ne için kullanılır? Global state yönetimi için neden her zaman yeterli değildir?`,
  a: `Context, veriyi ara bileşenlerden props geçirmeden alt ağaca iletir (tema, dil, oturum kullanıcısı, feature flag). Bir state yönetim kütüphanesi değil, bir taşıma mekanizmasıdır. Sınırı: provider'ın value'su değişince o context'i kullanan tüm bileşenler yeniden render olur; seçici abonelik (selector) yoktur. Sık değişen ve büyük global state için Zustand/Redux/Jotai gibi selector'lı store'lar, sunucu verisi için TanStack Query daha uygundur.`,
  code: `const AuthContext = createContext<AuthState | null>(null);
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
// value'yu memoize et, gereksiz render'ı azalt
const value = useMemo(() => ({ user, login, logout }), [user]);`,
  tip: `“State'i türüne göre ayırırım: sunucu state'i (Query), URL state'i (router), form state'i, local UI state'i ve az miktarda gerçek global client state'i” — olgun bir cevap.`,
  rel: ['fe-vue-state-management', 'fe-react-prop-drilling', 'fe-react-memo'] },

{ id: 'fe-react-custom-hooks', c: 'react', p: 'P1', s: 0,
  q: `Custom hook nedir? Ne zaman yazarsın, iyi bir custom hook nasıl tasarlanır?`,
  a: `Custom hook, ‹use› ile başlayan ve diğer hook'ları kullanan fonksiyondur; durum içeren mantığı (state, effect, abonelik) bileşenler arasında yeniden kullanmayı sağlar — her kullanım kendi bağımsız state'ine sahiptir (state paylaşmaz, mantık paylaşır). İyi bir hook tek bir sorumluluğa sahip, kararlı dönüş değeri veren ve dış sistemle senkronizasyonu kapsülleyen bir API sunar.`,
  code: `function useDebouncedValue<T>(value: T, delay = 300) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return debounced;
}
const q = useDebouncedValue(search);   // arama kutusu`,
  tip: `Vue'daki composable'ların custom hook'ların karşılığı olduğunu söyle; iki ekosistemi bildiğini gösterir.`,
  rel: ['fe-vue-vs-react', 'fe-coding-debounce'] },

{ id: 'fe-react-vdom-reconciliation', c: 'react', p: 'P0', s: 1,
  q: `Virtual DOM ve reconciliation nasıl çalışır? Virtual DOM gerçekten “daha hızlı” mı?`,
  a: `Render, UI'nin hafif bir JS nesne ağacını (React element'leri) üretir. React yeni ağacı öncekiyle karşılaştırır (diffing) ve minimum DOM işlemini commit eder. Heuristik: farklı tipte element → alt ağacı tamamen yeniden oluştur; aynı tip → props'ları güncelle; listelerde ‹key› ile eşleştir. Virtual DOM doğası gereği elle yazılmış optimal DOM güncellemesinden hızlı değildir; değeri bildirimsel model ile “yeterince hızlı” güncellemeyi otomatik yapmasıdır. Fiber mimarisi işi küçük birimlere bölüp önceliklendirmeyi ve kesilebilir render'ı sağlar.`,
  tip: `Svelte/Solid/Vue Vapor gibi VDOM kullanmayan yaklaşımlardan haberdar olduğunu göstermek, VDOM'u bir trade-off olarak gördüğünü kanıtlar.`,
  imp: { cur: `Real DOM'un tarayıcının belgede tuttuğu yapı olduğu doğru.`,
    miss: `“Real DOM yavaştır, her değişiklik doğrudan sayfaya yansır” ifadesi abartılı: asıl maliyet sık ve gereksiz layout/paint tetiklemektir. Virtual DOM'un kendisi ek iş yapar; kazancı toplu ve minimum güncellemeden gelir. Reconciliation ve key mantığı eksik.`,
    better: `“VDOM, bildirimsel kod yazarken DOM işlemlerini minimumda tutmanın bir yoludur; hızın kaynağı diff + batch'lenmiş commit'tir.”` },
  rel: ['fe-react-keys', 'fe-browser-rendering', 'fe-react-concurrent'] },

{ id: 'fe-react-keys', c: 'react', p: 'P0', s: 0,
  q: `Listelerde ‹key› neden gereklidir? Index'i key olarak kullanmak ne zaman sorun çıkarır?`,
  a: `Key, reconciliation'da liste elemanlarını render'lar arasında eşleştirmek için kullanılır; kararlı ve kardeşler arasında benzersiz olmalıdır (genelde veritabanı id'si). Index key, liste yeniden sıralandığında, başa eleman eklendiğinde veya silindiğinde yanlış eşleşmeye yol açar: bileşen state'i (input değeri, açık/kapalı durumu) yanlış elemanda kalır ve gereksiz DOM güncellemesi olur. Statik ve hiç değişmeyen listelerde index kabul edilebilir. Key değiştirmek bir bileşeni bilinçli olarak sıfırlamanın da yoludur.`,
  code: `{todos.map(t => <TodoItem key={t.id} todo={t} />)}

// Kullanıcı değişince formu tamamen sıfırla:
<ProfileForm key={userId} userId={userId} />`,
  tip: `“key ile state sıfırlama” tekniğini söylemek, key'in sadece uyarıyı susturmak için olmadığını anladığını gösterir.`,
  rel: ['fe-react-vdom-reconciliation'] },

{ id: 'fe-react-forms', c: 'react', p: 'P1', s: 1,
  q: `Controlled ve uncontrolled component farkı nedir? Büyük formları nasıl yönetirsin?`,
  a: `Controlled'da input değeri React state'inden gelir ve her değişiklik ‹onChange› ile state'e yazılır — tek doğruluk kaynağı React'tir; anlık doğrulama ve formatlama kolaydır ama her tuşta render olur. Uncontrolled'da değer DOM'da tutulur, gerektiğinde ref veya ‹FormData› ile okunur. Büyük formlarda React Hook Form (uncontrolled tabanlı, az render) + Zod şema doğrulaması yaygındır; React 19'da form ‹action›'ları ve ‹useActionState› de bir seçenektir.`,
  code: `const schema = z.object({ email: z.string().email(), password: z.string().min(8) });
const { register, handleSubmit, formState: { errors, isSubmitting } } =
  useForm<z.infer<typeof schema>>({ resolver: zodResolver(schema) });

<form onSubmit={handleSubmit(onSubmit)}>
  <input {...register('email')} aria-invalid={!!errors.email} />
  {errors.email && <p role="alert">{errors.email.message}</p>}
</form>`,
  tip: `Aynı Zod şemasını frontend ve (Node backend ise) backend'de paylaşmak; Java backend'de ise kuralların Bean Validation ile tekrarlandığını ve son sözün sunucuda olduğunu söyle.`,
  imp: { cur: `Controlled component tanımı doğru.`, miss: `Uncontrolled yaklaşım, performans farkı ve büyük form çözümleri eksik.`, better: `İkisini karşılaştırıp ne zaman hangisini seçtiğini söyle.` },
  rel: ['fe-react-useref', 'fe-arch-error-validation'] },

{ id: 'fe-react-prop-drilling', c: 'react', p: 'P1', s: 0,
  q: `Prop drilling nedir ve nasıl çözülür?`,
  a: `Bir verinin, ona ihtiyaç duymayan ara bileşenlerden props olarak aşağıya taşınmasıdır; bileşenleri gereksiz bağımlı kılar. Çözümler (sırayla): composition — ihtiyaç duyan bileşeni ‹children› veya prop olarak üstte oluşturup geçmek; state'i ihtiyaç duyulan yere yakın tutmak; Context; global store (Zustand/Redux); sunucu verisi için Query cache. 2–3 seviyelik drilling çoğu zaman sorun değildir ve açıklık sağlar.`,
  tip: `İlk çözüm olarak Context değil composition'ı önermek React'i iyi anladığını gösterir.`,
  rel: ['fe-react-context', 'fe-react-components'] },

{ id: 'fe-react-lazy-suspense', c: 'react', p: 'P1', s: 0,
  q: `React.lazy ve Suspense nasıl çalışır? Code splitting için nasıl kullanılır?`,
  a: `‹React.lazy(() => import('./Page'))› bileşeni ilk render edildiğinde ayrı bir JS chunk olarak yükler. Suspense, alt ağaçtaki bir bileşen henüz hazır değilken (lazy bileşen yükleniyor, Suspense uyumlu veri bekleniyor) fallback gösterir. Route seviyesinde lazy loading ilk bundle'ı küçültür. Suspense veri beklemede de kullanılır (Next.js streaming, TanStack Query suspense modu, React 19 ‹use(promise)›).`,
  code: `const Settings = lazy(() => import('./pages/Settings'));
<Suspense fallback={<PageSkeleton />}>
  <Routes><Route path="/settings" element={<Settings />} /></Routes>
</Suspense>`,
  tip: `Suspense ile Error Boundary'nin birlikte kullanıldığını (yüklenme vs hata) söyle.`,
  rel: ['fe-arch-code-splitting', 'fe-react-error-boundary', 'fe-next-streaming'] },

{ id: 'fe-react-error-boundary', c: 'react', p: 'P1', s: 0,
  q: `Error Boundary nedir? Hangi hataları yakalar, hangilerini yakalamaz?`,
  a: `Error Boundary, alt ağaçtaki render, lifecycle ve constructor hatalarını yakalayıp tüm uygulamanın beyaz ekrana düşmesi yerine fallback UI gösteren bileşendir (hâlâ class ile yazılır: ‹getDerivedStateFromError›, ‹componentDidCatch›; pratikte ‹react-error-boundary› kütüphanesi). Yakalamadıkları: event handler'lardaki hatalar, async kod (setTimeout, promise), SSR hataları ve boundary'nin kendi hataları. Bunlar try/catch veya state ile yönetilir.`,
  code: `<ErrorBoundary FallbackComponent={ErrorFallback} onReset={() => queryClient.resetQueries()}>
  <Dashboard />
</ErrorBoundary>`,
  tip: `Boundary'leri granular yerleştirmek (tüm sayfa yerine widget bazında) ve hataları Sentry'ye raporlamak production pratiğidir.`,
  rel: ['fe-js-errors', 'fe-react-lazy-suspense'] },

{ id: 'fe-react-concurrent', c: 'react', p: 'P2', s: 0,
  q: `Concurrent rendering nedir? useTransition ve useDeferredValue ne zaman kullanılır?`,
  a: `React 18 ile render kesilebilir ve önceliklendirilebilir hale geldi: acil güncellemeler (yazma, tıklama) acil olmayanları (büyük liste filtreleme, sayfa geçişi) bölebilir. ‹useTransition› bir state güncellemesini “acil değil” olarak işaretler ve ‹isPending› verir; ‹useDeferredValue› bir değerin gecikmeli kopyasını döner, ağır alt ağaç eski değerle render olmaya devam ederken input akıcı kalır.`,
  code: `const [query, setQuery] = useState('');
const deferredQuery = useDeferredValue(query);
const results = useMemo(() => filterHuge(list, deferredQuery), [list, deferredQuery]);
<input value={query} onChange={e => setQuery(e.target.value)} />`,
  tip: `Debounce'tan farkı: sabit gecikme yok; cihaz hızlıysa hemen, yavaşsa React önceliklendirir.`,
  rel: ['fe-react-vdom-reconciliation', 'fe-arch-performance'] },

{ id: 'fe-react-rsc-hydration', c: 'react', p: 'P1', s: 0,
  q: `React Server Components nedir? Hydration nedir ve hydration mismatch neden olur?`,
  a: `Server Components yalnızca sunucuda çalışır: doğrudan DB/servis erişebilir, JS bundle'ına girmez, state/effect/olay kullanamaz; çıktı istemciye serileştirilmiş bir ağaç olarak gönderilir. Client Components (‹"use client"›) etkileşim için tarayıcıda da çalışır. Hydration, sunucuda üretilmiş HTML'e istemcide React'in bağlanması (olay dinleyicileri ekleme, state'i kurma) işlemidir. Mismatch, sunucu ve istemci ilk render'ı farklı çıktı ürettiğinde olur: ‹Date.now()›, ‹Math.random()›, ‹window›/‹localStorage› okumak, saat dilimi/locale farkları, geçersiz HTML iç içeliği.`,
  tip: `Mismatch çözümü: tarayıcıya özgü değerleri useEffect içinde okumak veya bileşeni client-only yüklemek. Bunu SSR kullandığın Next.js projesinden örnekle.`,
  rel: ['fe-next-rsc', 'fe-next-rendering'] },

/* ---------------- NEXT ---------------- */
{ id: 'fe-next-what', c: 'next', p: 'P1', s: 0,
  q: `Next.js nedir, React'e ne ekler? App Router ile Pages Router farkı nedir?`,
  a: `Next.js, React üzerine kurulu full-stack bir framework'tür: dosya tabanlı routing, çoklu render stratejileri (SSR, SSG, ISR, streaming), Server Components, route handler'lar (API), server actions, middleware, görsel/font optimizasyonu, code splitting ve built-in cache katmanları sunar. Pages Router (‹pages/›, ‹getServerSideProps›/‹getStaticProps›) eski modeldir; App Router (‹app/›) varsayılan olarak Server Components, iç içe layout'lar, ‹loading.tsx›/‹error.tsx› ile Suspense/Error Boundary entegrasyonu ve fetch tabanlı veri/cache modeli sunar.`,
  tip: `Scrape & Compare gibi Next.js + NestJS projende hangi sayfayı hangi stratejiyle render ettiğini anlatmaya hazır ol.`,
  rel: ['fe-next-rendering', 'fe-next-routing'] },

{ id: 'fe-next-rendering', c: 'next', p: 'P0', s: 1,
  q: `CSR, SSR, SSG ve ISR farkı nedir? Hangi sayfa için hangisini seçersin?`,
  a: `CSR: HTML neredeyse boş gelir, veri ve UI tarayıcıda üretilir — giriş arkası dashboard'lar için uygun, SEO ve ilk yükleme zayıf. SSR: her istekte sunucuda HTML üretilir — kişiye özel ve güncel veri, SEO iyi, sunucu maliyeti ve TTFB yüksek. SSG: build zamanında HTML üretilir, CDN'den sunulur — en hızlı, ama veri build anında donar. ISR: SSG + belirli aralıkla veya talep üzerine (on-demand revalidation) arka planda yeniden üretim — ürün/blog sayfaları için ideal.`,
  d: `App Router'da strateji ayrı fonksiyonlarla değil, veri erişiminin cache ayarlarıyla belirlenir: statik (varsayılan prerender), ‹revalidate›, dinamik API'ler (‹cookies()›, ‹headers()›) veya ‹dynamic = 'force-dynamic'› ile dinamik render. Next 15+ ile fetch varsayılan olarak cache'lenmez; Next 16'da “Cache Components” ve ‹'use cache'› ile açık cache modeli geliyor. Partial Prerendering statik kabuk + dinamik delikleri birleştirir.`,
  tip: `Kararı sayfa sayfa ver: “Landing SSG, ürün ISR, sepet/hesap dinamik SSR veya CSR.”`,
  imp: { cur: `Notta SPA, MPA ve SSR tanımları ve SEO bağlantısı doğru.`,
    miss: `SSG ve ISR gibi ara stratejiler ve her birinin trade-off'u (TTFB, maliyet, veri tazeliği) eksik.`,
    better: `Stratejileri “veri ne sıklıkla değişiyor ve kişiye özel mi?” sorusuyla seç.` },
  rel: ['fe-next-caching', 'fe-react-what', 'fe-next-seo'] },

{ id: 'fe-next-rsc', c: 'next', p: 'P0', s: 0,
  q: `Next.js App Router'da Server Component ve Client Component sınırı nasıl belirlenir? “use client” ne yapar?`,
  a: `App Router'da bileşenler varsayılan olarak Server Component'tir. ‹"use client"› bir dosyayı istemci sınırı yapar: o dosya ve import ettiği her şey client bundle'ına girer. Client gerekir: state/effect, olay handler'ları, tarayıcı API'leri, context provider'ları. Kural: sınırı ağacın olabildiğince aşağısına koy (yaprak etkileşimli bileşenler), veri çekmeyi server'da yap. Server Component, Client Component'e serileştirilebilir props (fonksiyon değil) veya ‹children› olarak başka Server Component geçebilir.`,
  code: `// app/products/[id]/page.tsx  (Server Component)
export default async function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const product = await db.product.findUnique({ where: { id } }); // doğrudan DB, bundle'a girmez
  return (<><ProductInfo product={product} /><AddToCartButton productId={id} /></>);
}

// AddToCartButton.tsx
'use client';
export function AddToCartButton({ productId }: { productId: string }) {
  const [pending, start] = useTransition();
  return <button disabled={pending} onClick={() => start(() => addToCart(productId))}>Sepete ekle</button>;
}`,
  tip: `Secret'ların (API key) Server Component'te kalıp client'a sızmaması için ‹server-only› paketi ve ‹NEXT_PUBLIC_› ön ekinin anlamını bil.`,
  rel: ['fe-react-rsc-hydration', 'fe-next-server-actions', 'fe-next-data-fetching'] },

{ id: 'fe-next-routing', c: 'next', p: 'P1', s: 0,
  q: `Next.js'te file-based routing, dynamic route, layout ve özel dosyalar (loading, error, not-found) nasıl çalışır?`,
  a: `‹app/› altındaki klasörler URL segmentleridir; ‹page.tsx› segmenti erişilebilir yapar. Dinamik segment ‹[id]›, catch-all ‹[...slug]›, opsiyonel ‹[[...slug]]›. ‹layout.tsx› alt route'lar arasında korunan (yeniden mount olmayan) ortak UI'dir; ‹loading.tsx› Suspense fallback'i, ‹error.tsx› Error Boundary (client), ‹not-found.tsx› 404. Route group ‹(marketing)› URL'yi etkilemeden düzenler; parallel ve intercepting route'lar modal gibi gelişmiş desenler sağlar.`,
  tip: `Layout'un gezinmede state'ini koruduğunu ve bunun sidebar/menü için avantaj olduğunu söyle.`,
  rel: ['fe-next-what', 'fe-next-streaming'] },

{ id: 'fe-next-data-fetching', c: 'next', p: 'P1', s: 0,
  q: `App Router'da veri çekme nasıl yapılır? Paralel ve sıralı fetch, request deduplication.`,
  a: `Server Component'te doğrudan ‹async/await› ile veri çekilir (fetch, ORM, servis). Bağımsız istekler ‹Promise.all› ile paralel başlatılmalı; aksi halde “waterfall” oluşur. Aynı render'daki aynı fetch istekleri memoize edilir; ORM çağrıları için React ‹cache()› kullanılır. İstemci tarafında etkileşimli/sık güncellenen veri için TanStack Query/SWR kullanılır.`,
  code: `export default async function Dashboard() {
  const [user, orders] = await Promise.all([getUser(), getOrders()]); // paralel
  return <View user={user} orders={orders} />;
}
export const getUser = cache(async () => db.user.findFirst());  // render başına tek çağrı`,
  tip: `Waterfall'u (bileşen içinde art arda await) fark edip Promise.all veya Suspense sınırlarıyla çözmek sık sorulur.`,
  rel: ['fe-next-caching', 'fe-integ-data-fetching'] },

{ id: 'fe-next-caching', c: 'next', p: 'P1', s: 0,
  q: `Next.js'te caching ve revalidation nasıl çalışır? Veri güncellendiğinde sayfa nasıl tazelenir?`,
  a: `Katmanlar: request memoization (tek render içinde), data cache (fetch sonuçları, sunucuda kalıcı), full route cache (prerender edilmiş HTML/RSC payload) ve istemcideki router cache. Zaman tabanlı revalidation: ‹fetch(url, { next: { revalidate: 60 } })› veya segment ‹export const revalidate = 60›. Talep üzerine: veri değiştiğinde ‹revalidatePath('/products')› veya etiketle ‹revalidateTag('products')›. Next 15'ten itibaren fetch ve GET route handler'lar varsayılan olarak cache'lenmez (açıkça istenir).`,
  code: `const products = await fetch(API + '/products', { next: { tags: ['products'] } }).then(r => r.json());

'use server';
export async function updateProduct(form: FormData) {
  await api.put(\`/products/\${form.get('id')}\`, form);
  revalidateTag('products');      // ilgili cache'i geçersiz kıl
}`,
  tip: `Next sürümleri arasında cache varsayılanlarının değiştiğini bilmek ve “önce hangi sürüm?” diye sormak güncel olduğunu gösterir.`,
  rel: ['fe-next-rendering', 'fe-next-server-actions', 'fe-cs-cache-http'] },

{ id: 'fe-next-server-actions', c: 'next', p: 'P1', s: 0,
  q: `Route handler ile server action farkı nedir? Server action güvenliği nasıl sağlanır?`,
  a: `Route handler (‹app/api/x/route.ts›) HTTP endpoint'idir: dış istemciler, webhook'lar, mobil uygulama veya genel API için. Server action (‹'use server'›) form/olaydan doğrudan çağrılan, Next'in POST ile tetiklediği sunucu fonksiyonudur; mutation + revalidation için kısa yol sağlar ve JS yüklenmeden form çalışabilir (progressive enhancement). Güvenlik: server action herkese açık bir POST endpoint'i gibidir — her action içinde kimlik doğrulama, yetkilendirme ve girdi doğrulama (Zod) yapılmalı; client'tan gelen id'lere güvenilmemeli.`,
  tip: `“Server action'ı public API endpoint'i gibi korurum” cümlesi güvenlik farkındalığını gösterir.`,
  rel: ['fe-next-caching', 'fe-integ-auth'] },

{ id: 'fe-next-middleware', c: 'next', p: 'P2', s: 0,
  q: `Next.js middleware (proxy) ne için kullanılır? Sınırları nelerdir?`,
  a: `Middleware, istek route'a ulaşmadan önce çalışır: auth yönlendirmesi (oturum cookie'si yoksa /login), i18n locale yönlendirmesi, A/B test, header ekleme, bot engelleme. Hafif olmalıdır; ağır DB işleri yapılmamalı (Edge runtime'da Node API'leri kısıtlı; Next 16'da ‹proxy.ts› adıyla Node runtime'a geçiyor). Middleware'deki kontrol tek başına güvenlik sağlamaz; veriye erişen yerde (server component, action, route handler) yetki tekrar kontrol edilmelidir.`,
  tip: `2025'teki middleware bypass açığını (CVE-2025-29927) hatırlatmak, “savunmayı tek katmana bırakmam” mesajını güçlendirir.`,
  rel: ['fe-next-server-actions', 'fe-integ-auth'] },

{ id: 'fe-next-streaming', c: 'next', p: 'P2', s: 0,
  q: `Streaming SSR nedir? loading.tsx ve Suspense sınırları kullanıcı deneyimini nasıl iyileştirir?`,
  a: `Streaming'de sunucu HTML'i parça parça gönderir: hazır olan kabuk (layout, statik kısım) hemen gider, yavaş veri bekleyen bölümler Suspense fallback'iyle gösterilir ve veri gelince aynı yanıt içinde akıtılır. Böylece TTFB ve FCP iyileşir, tek bir yavaş sorgu tüm sayfayı bekletmez. ‹loading.tsx› route seviyesinde, ‹<Suspense>› bileşen seviyesinde sınır oluşturur.`,
  tip: `Suspense sınırlarını veri bağımlılığına göre yerleştirmeyi (her yavaş widget kendi sınırında) anlat.`,
  rel: ['fe-react-lazy-suspense', 'fe-next-routing'] },

{ id: 'fe-next-seo', c: 'next', p: 'P1', s: 1,
  q: `Next.js'te SEO nasıl sağlanır? Metadata, image ve font optimizasyonu ne yapar?`,
  a: `SEO için içeriğin sunucuda render edilmesi (SSR/SSG), anlamlı ‹title›/description, canonical URL, Open Graph etiketleri, sitemap/robots, yapılandırılmış veri (JSON-LD) ve iyi Core Web Vitals önemlidir. App Router'da ‹export const metadata› veya ‹generateMetadata› ile sayfa bazlı meta. ‹next/image› boyutlandırma, modern formatlar (WebP/AVIF), lazy loading ve CLS'i önleyen sabit boyut sağlar. ‹next/font› fontları self-host eder, layout shift'i önler ve harici istek yapmaz.`,
  code: `export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getProduct((await params).id);
  return { title: p.name, description: p.summary, openGraph: { images: [p.imageUrl] } };
}`,
  tip: `Accessibility/WCAG odaklı (Efilli) deneyimin, semantik HTML ve SEO arasındaki örtüşmeyi anlatmak için güçlü bir koz.`,
  imp: { cur: `SEO tanımı ve SSR ile ilişkisi doğru.`, miss: `Somut teknikler (metadata, image/font optimizasyonu, Core Web Vitals) eksik.`, better: `SEO'yu render stratejisi + metadata + performans üçlüsüyle anlat.` },
  rel: ['fe-next-rendering', 'fe-arch-a11y', 'fe-arch-web-vitals'] },

/* ---------------- VUE & STATE ---------------- */
{ id: 'fe-vue-vs-react', c: 'vue', p: 'P1', s: 0,
  q: `Vue 3 ile React arasındaki temel farklar nelerdir? İkisini de kullanmış biri olarak nasıl karşılaştırırsın?`,
  a: `Reaktivite modeli: Vue Proxy tabanlı ince taneli reaktivite kullanır — bağımlılıklar otomatik izlenir ve sadece etkilenen bileşenler güncellenir; React'te state değişince bileşen fonksiyonu yeniden çalışır ve alt ağaç (memo yoksa) yeniden render olur. Şablon: Vue SFC (template + script setup + scoped style) ve derleyici optimizasyonları; React JSX (tamamen JS). Mantık paylaşımı: Vue composable'ları vs React hook'ları (Vue'da çağrı sırası kuralı yok, setup bir kez çalışır). Ekosistem: Vue resmi çözümler (Vue Router, Pinia, Nuxt); React'te daha geniş ama parçalı ekosistem (Next.js, çok sayıda state kütüphanesi).`,
  code: `<!-- Vue 3 -->
<script setup lang="ts">
import { ref, computed } from 'vue';
const count = ref(0);
const double = computed(() => count.value * 2);
</script>
<template><button @click="count++">{{ count }} / {{ double }}</button></template>

// React
const [count, setCount] = useState(0);
const double = count * 2;           // her render'da hesaplanır
<button onClick={() => setCount(c => c + 1)}>{count} / {double}</button>`,
  tip: `Taraf tutma; “Vue'da memoization'ı daha az düşünürüm, React'te render modelini daha bilinçli yönetirim; ikisinde de state tasarımı aynı prensiplere dayanır” gibi dengeli bir cevap ver.`,
  rel: ['fe-vue-reactivity', 'fe-react-custom-hooks', 'fe-vue-state-management'] },

{ id: 'fe-vue-reactivity', c: 'vue', p: 'P1', s: 0,
  q: `Vue 3 reaktivite sistemi nasıl çalışır? ref, reactive, computed ve watch farkları nelerdir?`,
  a: `Vue 3 reaktiviteyi Proxy ile sağlar: okumada bağımlılık kaydedilir (track), yazmada bağımlı effect'ler tetiklenir (trigger). ‹ref› herhangi bir değeri ‹.value› ile sarar (template'te otomatik açılır); ‹reactive› nesneyi derinlemesine reaktif proxy yapar ama destructure edilince reaktivite kaybolur (‹toRefs› gerekir). ‹computed› bağımlılıkları değişince yeniden hesaplanan, cache'li türetilmiş değerdir; ‹watch›/‹watchEffect› değişikliklere yan etkiyle tepki verir (React'teki useEffect'e benzer).`,
  tip: `“computed için yan etki yazmam, watch'ı sadece dış sistem senkronizasyonu için kullanırım” — React'teki türetilmiş state vs effect kuralının aynısı.`,
  rel: ['fe-vue-vs-react'] },

{ id: 'fe-vue-state-management', c: 'vue', p: 'P1', s: 0,
  q: `Redux, Zustand ve Pinia'yı karşılaştır. Sunucu state'i ile client state'ini neden ayırırsın?`,
  a: `Redux (Toolkit ile): tek store, saf reducer'lar, action'lar, güçlü devtools ve middleware; büyük ekiplerde öngörülebilir ama daha fazla tören. Zustand: hook tabanlı, minimal, selector ile ince abonelik; çoğu React uygulaması için yeterli. Pinia: Vue'nun resmi store'u, Vuex'in yerini aldı; store'lar modüler, TS dostu, composable'a benzer API. Sunucu state'i (API verisi) cache, yeniden doğrulama, dedupe, retry ve senkronizasyon gerektirir — bunu TanStack Query/SWR (Vue'da da TanStack Query) yapar; global store'lar sadece gerçek client state'i (UI tercihleri, sepet taslağı) için kullanılmalıdır.`,
  code: `// Zustand
const useCart = create<CartState>()(set => ({
  items: [],
  add: (item) => set(s => ({ items: [...s.items, item] })),
}));
const count = useCart(s => s.items.length);   // sadece bu değişince render

// Pinia
export const useCartStore = defineStore('cart', () => {
  const items = ref<Item[]>([]);
  const count = computed(() => items.value.length);
  function add(i: Item) { items.value.push(i); }
  return { items, count, add };
});`,
  tip: `“Redux kullanan çoğu uygulamadaki verinin aslında sunucu cache'i olduğunu” söylemek modern bir bakış açısıdır.`,
  rel: ['fe-react-context', 'fe-integ-data-fetching', 'fe-vue-vs-react'] },

{ id: 'fe-vue-flux', c: 'vue', p: 'P2', s: 1,
  q: `MVC, MVVM ve Flux/tek yönlü veri akışı arasındaki fark nedir? Frontend framework'leri bunlara nasıl oturur?`,
  a: `MVC'de controller kullanıcı girdisini alıp modeli günceller, view modeli gösterir (sunucu tarafı web uygulamalarında yaygın, Spring MVC). MVVM'de ViewModel view'a veri bağlama (data binding) ile bağlanır; Vue ve Angular'ın iki yönlü binding'i (‹v-model›) bu modele yakındır. Flux/Redux'ta veri tek yönde akar: action → store → view; state tek merkezde ve değişiklikler öngörülebilirdir. React kendi başına tek yönlü veri akışını (props aşağı, olaylar yukarı) benimser.`,
  tip: `Backend'deki Spring MVC deneyimiyle frontend'deki tek yönlü akışı karşılaştırmak fullstack bakış açını gösterir.`,
  rel: ['fe-vue-state-management', 'fe-react-state-props'] }
);
