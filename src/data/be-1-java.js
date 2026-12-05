/* BACKEND — Java Fundamentals, JVM, dil özellikleri
   Alanlar: id (sabit), c (kategori), p (P0/P1/P2), s (1=kaynakta var, 0=Eklenen Soru),
   q, a (kısa cevap), d (detay), code, sc (senaryo), tip, imp {cur,miss,better}, rel [id]
   Metin içinde ‹kod› satır içi kod, **kalın** vurgu, "- " liste. */
QB.be.profile = `**Öncelik kalibrasyonu:** 4 yıllık, ağırlıklı Java/Spring geliştiricisi, hafif frontend.
- **P0:** Bu seviyede açıklayamamak kırmızı bayrak (HashMap iç yapısı, Spring proxy/@Transactional, JPA N+1, isolation, concurrency temelleri).
- **P1:** Mid-senior beklentisi; derinlik gösterir.
- **P2:** Fark yaratan / mimari derinlik. Syntax düzeyi konular (döngü, if/else, JAR) tek soruda toplandı; 4 yıllık birine nadiren sorulur.`;

QB.be.cats.push(
  { id: 'jvm', name: 'Java Fundamentals & JVM', icon: 'J' },
  { id: 'lang', name: 'Java Dili & Modern Java', icon: 'λ' },
  { id: 'oop', name: 'OOP, SOLID & Design Patterns', icon: 'OO' },
  { id: 'dsa', name: 'Collections & Algoritmalar', icon: '{}' },
  { id: 'conc', name: 'Multithreading & Concurrency', icon: '⇉' },
  { id: 'spring', name: 'Spring Framework & Boot', icon: 'S' },
  { id: 'sec', name: 'Spring Security & Web Güvenliği', icon: 'SEC' },
  { id: 'data', name: 'Database, JPA & Hibernate', icon: 'DB' },
  { id: 'api', name: 'Backend Engineering (HTTP, Cache, Queue)', icon: 'API' },
  { id: 'arch', name: 'Architecture & Distributed Systems', icon: 'ARC' },
  { id: 'ops', name: 'DevOps & Production', icon: 'OPS' },
  { id: 'test', name: 'Testing & Süreç', icon: 'T' }
);

QB.be.qs.push(
/* ---------------- JVM ---------------- */
{ id: 'be-jvm-why-java', c: 'jvm', p: 'P1', s: 1,
  q: `Neden Java? Bir backend projesi için Java'yı nasıl savunursun?`,
  a: `Bytecode + JVM sayesinde platform bağımsızlığı, JIT ile yüksek runtime performansı, statik tipleme ile hataların derleme zamanında yakalanması, otomatik bellek yönetimi ve Spring gibi olgun bir ekosistem. Java 8'den 21'e kadar gelen Stream, Record, pattern matching ve Virtual Threads ile dil modern kalıyor.`,
  d: `Mülakatta bu soru aslında “teknoloji seçimini gerekçelendirebiliyor musun?” sorusudur. Özellikleri saymak yerine **trade-off** ile anlat:
- **Artılar:** geriye dönük uyumluluk, güçlü tooling (IntelliJ, JFR, profiler'lar), Spring Boot/Data/Security, büyük işe alım havuzu, uzun vadeli LTS sürümleri (17, 21, 25).
- **Eksiler:** JVM başlangıç süresi ve bellek tüketimi (serverless/CLI için dezavantaj; GraalVM native image çözüm olabilir), Kotlin/Go'ya göre daha fazla boilerplate (Record ve Lombok azaltır).`,
  tip: `“Java'yı seçerim” deme; “Uzun ömürlü, çok ekipli, transaction-yoğun bir sistemse Java/Spring; kısa ömürlü serverless fonksiyonsa Go veya Node daha uygun olabilir” gibi bağlama göre cevap ver.`,
  imp: { cur: `Genel olarak doğru ve kapsamlı.`,
    miss: `Notta “Java tamamen nesne yönelimlidir” deniyor; bu doğru değil. Java'da primitive tipler (int, double…) nesne değildir ve static metotlar nesneye bağlı değildir.`,
    better: `“Java nesne yönelimli bir dildir ama performans için primitive tipleri korur; bu yüzden ‘saf’ OOP dili sayılmaz.”` },
  rel: ['be-jvm-jdk-jre', 'be-jvm-jit-aot'] },

{ id: 'be-jvm-jdk-jre', c: 'jvm', p: 'P0', s: 1,
  q: `JDK, JRE ve JVM arasındaki fark nedir? Bir .java dosyası çalışana kadar ne olur?`,
  a: `JVM bytecode'u çalıştıran sanal makinedir. JRE = JVM + standart kütüphaneler (sadece çalıştırma). JDK = JRE + geliştirme araçları (javac, jdb, jar, jshell…). Akış: javac → .class (bytecode) → ClassLoader belleğe yükler → bytecode verifier → interpreter çalıştırır, sık çalışan kodu JIT makine koduna çevirir.`,
  d: `Adım adım:
- **javac** kaynak kodu platformdan bağımsız bytecode'a (.class) derler.
- **ClassLoader** sınıfları ihtiyaç anında (lazy) yükler; ardından **linking** (verify, prepare, resolve) ve **initialization** (static blok/alanlar) gelir.
- **Execution engine:** önce interpreter; çok çağrılan (hot) metotlar JIT (C1/C2) tarafından derlenir.
- **JAR** birden fazla .class ve kaynak dosyayı paketleyen zip formatıdır; Spring Boot “fat jar” tüm bağımlılıkları içerir.

Not: Java 11'den itibaren Oracle ayrı bir JRE dağıtmıyor; ‹jlink› ile uygulamaya özel küçük runtime üretilebiliyor (Docker imajlarını küçültmek için kullanışlı).`,
  code: `javac HelloWorld.java   # HelloWorld.class üretir
java HelloWorld          # JVM'i başlatır, sınıfı yükler ve main'i çalıştırır
jlink --add-modules java.base,java.sql --output custom-runtime  # küçük runtime`,
  tip: `“Initialization order” sorulabilir: üst sınıfın static blokları → alt sınıfın static blokları → üst sınıf instance alanları/blokları + constructor → alt sınıf instance alanları/blokları + constructor.`,
  imp: { cur: `Doğru.`,
    miss: `Initialization sırası notta “statik bloklar → statik değişkenler” diye ayrılmış; gerçekte static alan atamaları ve static bloklar **kaynak koddaki yazılış sırasıyla** çalışır. Ayrıca kalıtımda önce üst sınıfın static kısmı çalışır.`,
    better: `Static init tek sefer, sınıf ilk kullanıldığında ve yazılış sırasıyla; instance init her ‹new›'de, constructor'dan önce, yine yazılış sırasıyla.` },
  rel: ['be-jvm-classloader', 'be-jvm-jit-aot'] },

{ id: 'be-jvm-classloader', c: 'jvm', p: 'P1', s: 1,
  q: `ClassLoader nasıl çalışır? Parent delegation modeli nedir?`,
  a: `ClassLoader .class dosyalarını belleğe yükler. Hiyerarşi: Bootstrap (java.base vb.) → Platform (Java 9 öncesi Extension) → Application (classpath). Bir sınıf istendiğinde loader önce ebeveynine sorar; bulunamazsa kendisi yükler. Bu, ‹java.lang.String› gibi çekirdek sınıfların sahte sürümlerle değiştirilmesini engeller.`,
  d: `- Sınıflar **lazy** yüklenir: ilk kullanıldıklarında.
- Aynı sınıf farklı loader'larla yüklenirse JVM için **farklı tip** sayılır → ‹ClassCastException: X cannot be cast to X› hatasının klasik sebebi (uygulama sunucuları, hot reload, Spring DevTools).
- ‹ClassNotFoundException› (dinamik yüklemede bulunamadı, ör. ‹Class.forName›) ile ‹NoClassDefFoundError› (derlemede vardı, runtime'da yok/static init patladı) farkı sık sorulur.`,
  tip: `Spring Boot DevTools'un hızlı restart'ı iki ClassLoader kullanır: bağımlılıklar için “base”, senin kodun için “restart” loader. Bunu söylemek pratik deneyim gösterir.`,
  imp: { cur: `Bootstrap/Extension/Application ayrımı doğru.`,
    miss: `Java 9 (module system) ile Extension ClassLoader yerini **Platform ClassLoader**'a bıraktı; ‹lib/ext› mekanizması kaldırıldı. Parent delegation modelinden de bahsedilmemiş.`,
    better: `“Loader'lar parent-first çalışır; bu güvenlik ve tutarlılık sağlar. Java 9+ hiyerarşi Bootstrap → Platform → Application'dır.”` },
  rel: ['be-jvm-jdk-jre', 'be-lang-reflection'] },

{ id: 'be-jvm-jit-aot', c: 'jvm', p: 'P1', s: 1,
  q: `JIT ve AOT derleme arasındaki fark nedir? javac ile JIT'in rolü nasıl ayrılır?`,
  a: `javac compile-time'da kaynak kodu bytecode'a çevirir. JIT runtime'da, profil verisine göre sık çalışan (hot) bytecode'u makine koduna derler ve optimize eder. AOT ise derlemeyi çalıştırmadan önce yapar (GraalVM native image): çok hızlı başlangıç ve düşük bellek, ama JIT'in runtime profil optimizasyonlarından ve bazı dinamik özelliklerden (reflection) feragat edilir.`,
  d: `- **Tiered compilation:** interpreter → C1 (hızlı, az optimizasyon) → C2 (agresif optimizasyon: inlining, escape analysis, loop unrolling).
- **Warm-up:** Bu yüzden Java servisleri ilk dakikalarda daha yavaştır; benchmark'ı warm-up olmadan yapmak yanıltıcıdır (JMH kullan).
- **Deoptimization:** JIT varsayımı bozulursa (ör. yeni bir alt sınıf yüklendi) kod tekrar yorumlanır.
- **AOT kullanım alanı:** serverless, CLI, hızlı scale-out gereken container'lar. Spring Boot 3 native image desteği sunar ama reflection/proxy için “hint” gerekir.
- Java 24+ **Project Leyden / AOT cache** ile JIT'li JVM'de de başlangıç hızlandırılıyor.`,
  tip: `“JIT uzun süre çalışan servislerde throughput'ta genelde AOT'tan iyidir; AOT başlangıç süresi ve bellekte kazandırır” cümlesi trade-off'u net gösterir.`,
  rel: ['be-jvm-jdk-jre', 'be-jvm-memory'] },

{ id: 'be-jvm-memory', c: 'jvm', p: 'P0', s: 1,
  q: `JVM bellek alanlarını anlat: Heap, Stack, Metaspace, PC Register, Native Stack.`,
  a: `Heap: tüm thread'lerin paylaştığı, nesnelerin yaşadığı ve GC'nin yönettiği alan (Young/Old). Stack: her thread'e özel; metot çağrı frame'leri, local değişkenler ve referanslar burada, metot bitince otomatik temizlenir. Metaspace: sınıf metadata'sı (native bellekte). PC Register: thread'in çalıştırdığı bytecode adresi. Native Stack: JNI/native kod çağrıları.`,
  d: `**Sonuçları (mülakatta asıl beklenen kısım):**
- Stack thread'e özel olduğu için **local değişkenler doğal olarak thread-safe**'tir; heap paylaşıldığı için ortak nesnelerde race condition olur → senkronizasyon gerekir.
- Çok derin recursion → ‹StackOverflowError›; heap dolması ve GC'nin yer açamaması → ‹OutOfMemoryError: Java heap space›; çok sınıf üretimi (ör. dinamik proxy sızıntısı) → ‹OutOfMemoryError: Metaspace›.
- Ayarlar: ‹-Xms/-Xmx› heap, ‹-Xss› thread stack boyutu, ‹-XX:MaxMetaspaceSize›.
- Container'da JVM, cgroup limitini okur; ‹-XX:MaxRAMPercentage=75› ile heap'i container belleğine göre ayarlamak yaygın pratiktir.`,
  sc: `Kubernetes'te pod sürekli OOMKilled oluyorsa sebep çoğu zaman heap değil, heap dışı bellek (metaspace, thread stack'leri, direct buffer'lar) ile birlikte limitin aşılmasıdır. ‹-Xmx›'i container limitine eşitlemek hatadır.`,
  tip: `Bir nesne heap'te, ona işaret eden referans (local değişkense) stack'te — bu ayrımı net söylemek önemli.`,
  imp: { cur: `Alanların tanımları büyük ölçüde doğru ve thread-safety sonuçları güzel açıklanmış.`,
    miss: `İki hata var: (1) “Primitive tipler stack'te saklanır” her zaman doğru değil; bir nesnenin primitive alanı (ör. ‹class User { int age; }›) nesneyle birlikte **heap**'te durur. Sadece local primitive'ler stack'tedir. (2) Java 8+ **static değişkenler Metaspace'te değil heap'te** (Class nesnesiyle birlikte) tutulur; Metaspace yalnızca sınıf metadata'sını tutar.`,
    better: `“Local primitive'ler ve referanslar stack'te; nesneler ve nesne alanları heap'te; sınıf metadata'sı Metaspace'te; static alanlar da Java 8'den beri heap'tedir.”` },
  rel: ['be-jvm-gc', 'be-jvm-pass-by-value', 'be-conc-jmm'] },

{ id: 'be-jvm-gc', c: 'jvm', p: 'P0', s: 1,
  q: `Garbage Collection nasıl çalışır? Hangi GC'ler var ve ne zaman hangisini seçersin?`,
  a: `GC, GC root'lardan (stack'teki referanslar, static alanlar, aktif thread'ler) erişilemeyen nesneleri bulur ve belleği geri kazanır. Heap generational'dır: yeni nesneler Eden'e, minor GC'den sağ çıkanlar Survivor'a, yeterince yaşlananlar Old Gen'e taşınır. Java 9+ varsayılan G1'dir; çok düşük pause gereken büyük heap'lerde ZGC/Shenandoah, batch throughput için Parallel GC.`,
  d: `- **Mark → Sweep → (Compact):** erişilebilir nesneler işaretlenir, gerisi temizlenir, parçalanma için sıkıştırma yapılır.
- **Weak generational hypothesis:** nesnelerin çoğu genç ölür; bu yüzden Young Gen sık ve ucuz toplanır.
- **Stop-the-world:** GC'nin uygulama thread'lerini durdurduğu an; latency hedefi buradan gelir.
- **GC'ler:** Serial (küçük heap, tek çekirdek), Parallel (throughput), G1 (bölge tabanlı, pause hedefi ‹-XX:MaxGCPauseMillis›), ZGC (Java 15+ production, generational ZGC 21+, milisaniye altı pause), Shenandoah. **CMS Java 14'te kaldırıldı.**
- **Memory leak Java'da da olur:** erişilebilir ama kullanılmayan nesneler (statik Map cache, kaldırılmayan listener, ThreadLocal temizlenmemesi) GC tarafından toplanamaz.`,
  sc: `Spring servisinde zamanla artan heap ve sık Full GC görüyorsan: heap dump al (‹jcmd <pid> GC.heap_dump›), Eclipse MAT ile “dominator tree”'ye bak; çoğunlukla sınırsız büyüyen bir in-memory cache veya ‹ThreadLocal› temizlenmeyen bir filter çıkar.`,
  tip: `GC seçimini “latency mi throughput mu?” sorusuna bağla. Ayrıca ‹System.gc()› çağrısının sadece bir öneri olduğunu belirt.`,
  imp: { cur: `Young/Old generation ve GC türleri doğru anlatılmış.`,
    miss: `“GC metodun scope'u bitince devreye girer” ifadesi yanlış: scope bitince sadece stack frame silinir; GC heap doluluğu ve JVM'in kendi heuristic'lerine göre çalışır. ‹finalize()› ise Java 9'da deprecate, Java 18'de kaldırılmak üzere işaretlendi; kaynak temizliği için try-with-resources veya ‹Cleaner› kullanılır. Ayrıca CMS artık yok.`,
    better: `“Nesne, GC root'lardan erişilemez olduğunda toplanmaya uygun hale gelir; ne zaman toplanacağına JVM karar verir. Kaynak temizliğini GC'ye değil try-with-resources'a bırakırım.”` },
  rel: ['be-jvm-memory', 'be-lang-references'] },

{ id: 'be-jvm-pass-by-value', c: 'jvm', p: 'P0', s: 1,
  q: `Java pass-by-value mı pass-by-reference mı?`,
  a: `Java her zaman pass-by-value'dur. Primitive'lerde değerin kopyası, nesnelerde ise referansın (adresin) kopyası geçer. Bu yüzden metot içinde nesnenin alanını değiştirmek çağıranı etkiler, ama parametreye yeni bir nesne atamak etkilemez.`,
  code: `void rename(User u) { u.setName("Ali"); }   // çağıranın nesnesi değişir
void replace(User u) { u = new User("Veli"); } // sadece local kopya değişir

User user = new User("Ayşe");
rename(user);   // user.getName() -> "Ali"
replace(user);  // user.getName() hâlâ "Ali"`,
  tip: `“Referansın kopyası geçer” ifadesini mutlaka kullan; ‹replace› örneği farkı en net gösteren örnektir.`,
  rel: ['be-jvm-memory', 'be-lang-immutability'] },

/* ---------------- LANG ---------------- */
{ id: 'be-lang-basics-recap', c: 'lang', p: 'P2', s: 1,
  q: `Hızlı tekrar: primitive tipler, wrapper/autoboxing, koşullar, döngüler, metotlar ve JAR (birleştirilmiş temel soru)`,
  a: `8 primitive tip var (byte, short, int, long, float, double, char, boolean). Wrapper sınıflar (Integer…) primitive'i nesne olarak kullanmayı sağlar; autoboxing/unboxing otomatik dönüşümdür. Koşullar (if/else, ternary, switch), döngüler (for, for-each, while, do-while, break/continue) ve metotlar (overloading, static metot) temel yapı taşlarıdır.`,
  d: `Bu konular kaynakta ayrı başlıklardı; 4 yıllık bir geliştiriciye tek tek sorulma olasılığı düşük olduğu için birleştirildi. Mülakatta yine de şu **tuzaklar** sorulur:
- ‹Integer a = 127, b = 127; a == b› → true (Integer cache −128..127); 128 için false. Wrapper'ları her zaman ‹equals› ile karşılaştır.
- ‹Integer x = null; int y = x;› → NullPointerException (unboxing).
- ‹boolean›'ın boyutu JVM'e bağlıdır; “1 bit” spesifikasyonda tanımlı değildir.
- ‹0.1 + 0.2 != 0.3› → para hesaplarında ‹BigDecimal› kullan (‹new BigDecimal("0.1")›, double constructor değil).`,
  code: `Integer a = 128, b = 128;
System.out.println(a == b);      // false (cache dışında, farklı nesneler)
System.out.println(a.equals(b)); // true

BigDecimal total = new BigDecimal("0.1").add(new BigDecimal("0.2")); // 0.3`,
  tip: `Para hesaplarında double kullanmadığını söylemek backend deneyimini gösterir.`,
  imp: { cur: `Tablo ve tanımlar doğru.`,
    miss: `“boolean 1-bit” bilgisi spesifikasyonda yok; Integer cache ve BigDecimal tuzakları eksik.`,
    better: `Tanımları kısa geçip wrapper karşılaştırma ve kayan nokta tuzaklarını anlatmak daha çok puan getirir.` },
  rel: ['be-lang-static-final', 'be-lang-string'] },

{ id: 'be-lang-static-final', c: 'lang', p: 'P1', s: 1,
  q: `static, final ve varargs ne işe yarar? final bir referans nesneyi immutable yapar mı?`,
  a: `static: üye sınıfa aittir, tüm instance'lar tek kopyayı paylaşır; static metotta ‹this› yoktur ve override edilemez (sadece hiding). final: değişken tekrar atanamaz, metot override edilemez, sınıf extend edilemez. varargs (‹String... args›) değişken sayıda argüman alır, içeride dizi olarak gelir. final referans nesneyi immutable yapmaz; sadece referansın başka nesneye atanmasını engeller.`,
  code: `final List<String> names = new ArrayList<>();
names.add("Ali");          // OK — nesne değişebilir
// names = new ArrayList<>(); // derleme hatası — referans değişemez

static final int MAX_RETRY = 3; // sabit: tek kopya + değişmez`,
  tip: `Constructor injection'da alanları ‹private final› yapmak hem immutability hem de “bağımlılık eksik nesne oluşamaz” garantisi verir — Spring bağlantısı kur.`,
  imp: { cur: `Tanımlar doğru.`,
    miss: `‹finalize()› için “GC nesneleri bu metotla sonlandırır” deniyor; finalize deprecate edildi ve çağrılması garanti değil. final ile immutability ilişkisi de net değil.`,
    better: `“final referansı sabitler, nesneyi değil. Gerçek immutability için alanlar private final + setter yok + defensive copy gerekir.”` },
  rel: ['be-lang-immutability', 'be-spring-di'] },

{ id: 'be-lang-string', c: 'lang', p: 'P0', s: 1,
  q: `String neden immutable? String Pool, ‹==› vs ‹equals›, StringBuilder ve StringBuffer farkı nedir?`,
  a: `String final ve immutable'dır: her değişiklik yeni nesne üretir. Literal'ler heap içindeki String Pool'da tutulur ve aynı içerik tek nesneyi paylaşır; ‹new String("abc")› ise pool dışında yeni nesne yaratır. ‹==› referansı, ‹equals› içeriği karşılaştırır. StringBuilder mutable ve hızlıdır (thread-safe değil); StringBuffer aynı ama synchronized olduğu için yavaştır.`,
  d: `**Immutability'nin sebepleri:** pool'da güvenle paylaşılabilmesi, hashCode'un cache'lenebilmesi (HashMap key'i olarak ideal), thread-safety ve güvenlik (dosya yolu, URL, kullanıcı adı gibi değerler doğrulandıktan sonra değiştirilemez).

- Döngü içinde ‹+=› ile birleştirme O(n²) kopya üretebilir → StringBuilder kullan. (Tek satırlık ‹a + b + c›'yi derleyici zaten optimize eder; Java 9+ ‹invokedynamic› ile.)
- Java 9 **Compact Strings:** Latin-1 karakterlerde char başına 1 byte.
- ‹intern()› pool'a ekler ama aşırı kullanımı pool'u şişirebilir.`,
  code: `String a = "abc", b = "abc";
String c = new String("abc");
a == b;        // true  (aynı pool nesnesi)
a == c;        // false (farklı nesne)
a.equals(c);   // true
a == c.intern(); // true

StringBuilder sb = new StringBuilder();
for (String s : parts) sb.append(s).append(',');`,
  tip: `StringBuffer'ı günümüzde neredeyse hiç kullanmadığını, thread'ler arası paylaşılan bir builder'a nadiren ihtiyaç olduğunu söylemek gerçekçi bir cevaptır.`,
  rel: ['be-lang-immutability', 'be-dsa-equals-hashcode'] },

{ id: 'be-lang-exceptions', c: 'lang', p: 'P0', s: 1,
  q: `Checked ve unchecked exception farkı nedir? Error ile Exception arasındaki fark? Exception propagation nasıl işler?`,
  a: `Checked exception'lar (IOException, SQLException) derleme zamanında kontrol edilir: ya yakalanmalı ya da ‹throws› ile bildirilmeli. Unchecked (RuntimeException alt sınıfları: NPE, IllegalArgumentException) zorunlu değildir; genelde programlama hatası veya iş kuralı ihlalini temsil eder. Error (OutOfMemoryError, StackOverflowError) JVM düzeyindedir ve genelde kurtarılmaz. Yakalanmayan exception çağrı zincirinde yukarı yayılır; en üstte de yakalanmazsa thread sonlanır.`,
  d: `- Hiyerarşi: ‹Throwable› → ‹Error› ve ‹Exception› → ‹RuntimeException›.
- **Spring bağlantısı:** ‹@Transactional› varsayılan olarak sadece unchecked exception ve Error'da rollback yapar; checked exception için ‹rollbackFor = Exception.class› gerekir. Bu yüzden domain exception'larını (‹InsufficientStockException›) RuntimeException'dan türetmek yaygındır.
- **Best practice:** exception'ı yutma (boş catch), cause'u koru (‹new BusinessException("...", e)›), akış kontrolü için exception kullanma (pahalıdır: stack trace üretir).
- **try-with-resources** (Java 7): ‹AutoCloseable› kaynakları otomatik kapatır, suppressed exception'ları da korur.
- Java 14+ **helpful NullPointerException** mesajları hangi referansın null olduğunu gösterir.`,
  code: `public class InsufficientStockException extends RuntimeException {
  public InsufficientStockException(String sku, int requested) {
    super("Insufficient stock for " + sku + ", requested=" + requested);
  }
}

try (var conn = dataSource.getConnection();
     var ps = conn.prepareStatement(SQL)) {
  ps.executeUpdate();
} // conn ve ps otomatik kapanır`,
  tip: `“Checked exception'lar lambda/stream ile kötü çalışır; modern Java/Spring kodunda unchecked tercih edilir” demek güncel bir bakış açısıdır.`,
  rel: ['be-spring-exception-handling', 'be-data-transactional-rollback'] },

{ id: 'be-lang-generics', c: 'lang', p: 'P1', s: 1,
  q: `Java Generics nedir? Type erasure, wildcard'lar ve PECS kuralını açıkla.`,
  a: `Generics, tip güvenliğini derleme zamanına taşır ve cast ihtiyacını kaldırır. Tip bilgisi runtime'da silinir (type erasure); bu yüzden ‹new T()›, ‹instanceof T›, ‹new T[]› yapılamaz. Wildcard'lar: ‹? extends T› (okuma/üretici), ‹? super T› (yazma/tüketici). PECS: Producer Extends, Consumer Super.`,
  code: `// Producer: listeden OKUYORUZ -> extends
double sum(List<? extends Number> nums) {
  double s = 0; for (Number n : nums) s += n.doubleValue(); return s;
}
// Consumer: listeye YAZIYORUZ -> super
void fill(List<? super Integer> target) { target.add(42); }

// Bounded type parameter
<T extends Comparable<T>> T max(List<T> list) { ... }`,
  d: `- ‹List<Integer>›, ‹List<Number>›'ın alt tipi **değildir** (generics invariant'tır); diziler ise covariant'tır ve bu yüzden ‹ArrayStoreException› riski taşır.
- Erasure nedeniyle ‹List<String>› ve ‹List<Integer>› için aynı imzalı iki overload yazılamaz.
- Jackson'da generic tipi deserialize ederken ‹TypeReference<List<UserDto>>› kullanmamızın sebebi erasure'dır.`,
  tip: `Collections.copy imzası (‹List<? super T> dest, List<? extends T> src›) PECS'in en bilinen örneğidir.`,
  imp: { cur: `Wildcard ve erasure kısıtları doğru.`,
    miss: `PECS kuralı ve invariance açıklaması eksik; bunlar bu sorunun en çok sorulan kısmıdır.`,
    better: `Kısıtları saydıktan sonra PECS ile neden ‹extends›'in okuma, ‹super›'in yazma için kullanıldığını örnekle anlat.` },
  rel: ['be-lang-reflection'] },

{ id: 'be-lang-functional', c: 'lang', p: 'P0', s: 1,
  q: `Lambda, functional interface ve method reference nedir? Java'daki temel functional interface'ler hangileri?`,
  a: `Lambda, tek abstract metotlu bir arayüzün (functional interface) anonim implementasyonunu kısa yazmanın yoludur. ‹@FunctionalInterface› bunu derleyiciye doğrulatır. Temel arayüzler: Function<T,R> (dönüştür), Consumer<T> (tüket), Supplier<T> (üret), Predicate<T> (test et), BiFunction, UnaryOperator. Method reference (‹String::toUpperCase›) lambdanın kısaltmasıdır.`,
  d: `- Lambda içinden erişilen local değişkenler **effectively final** olmalıdır (lambda değeri yakalar, değişkeni değil).
- Lambda, anonim sınıftan farklı olarak yeni bir ‹this› kapsamı oluşturmaz ve ‹invokedynamic› ile üretilir (her seferinde yeni sınıf dosyası yok).
- **Fonksiyonel programlama ilkeleri:** pure function, immutability, higher-order function, declarative stil. Java bunları kısmen destekler (Stream, Optional, Record).`,
  code: `Predicate<User> isActive = User::isActive;
Function<User, String> toEmail = User::getEmail;

List<String> emails = users.stream()
    .filter(isActive)
    .map(toEmail)
    .toList();

Runnable r = () -> log.info("çalıştı"); // eski stil: new Runnable(){ public void run(){...} }`,
  tip: `Fonksiyonel stilin dezavantajını da söyle: uzun stream zincirlerinde debug zorlaşır, checked exception'lar lambda içinde zahmetlidir.`,
  rel: ['be-lang-stream', 'be-lang-optional'] },

{ id: 'be-lang-stream', c: 'lang', p: 'P0', s: 1,
  q: `Stream API nasıl çalışır? Intermediate ve terminal operasyon farkı, lazy evaluation ve parallel stream ne zaman kullanılır?`,
  a: `Stream, koleksiyon üzerinde declarative bir işlem hattıdır. Intermediate operasyonlar (filter, map, sorted, distinct) lazy'dir ve yeni stream döner; terminal operasyon (collect, forEach, reduce, count) çağrılana kadar hiçbir şey çalışmaz. Stream tek kullanımlıktır. parallelStream ortak ForkJoinPool'u kullanır; sadece CPU-yoğun, büyük, bağımsız ve paylaşılan state'i olmayan işlerde mantıklıdır.`,
  code: `Map<String, Long> countByCity = users.stream()
    .filter(u -> u.getAge() >= 18)
    .collect(Collectors.groupingBy(User::getCity, Collectors.counting()));

int total = orders.stream().mapToInt(Order::getAmount).sum(); // boxing'den kaçın

// Lazy: findFirst bulduğu an durur, tüm liste işlenmez
users.stream().filter(User::isAdmin).findFirst();`,
  d: `- **map vs flatMap:** flatMap iç içe yapıları düzleştirir (‹List<List<T>>› → ‹Stream<T>›).
- Java 16+ ‹toList()› değiştirilemez liste döner; ‹Collectors.toList()› değiştirilebilir.
- **parallelStream tuzakları:** web isteği içinde I/O yapmak (ortak pool'u kilitler), sıralama gerektiren işler, küçük koleksiyonlar (overhead > kazanç), thread-safe olmayan bir koleksiyona yazmak.`,
  tip: `Spring servisinde parallelStream ile DB/HTTP çağrısı yapmanın ortak ForkJoinPool'u tıkayabileceğini söylemek güçlü bir detaydır; I/O için ExecutorService veya Virtual Threads öner.`,
  imp: { cur: `Metot listesi doğru.`,
    miss: `Lazy evaluation, tek kullanımlık olması ve parallelStream riskleri anlatılmamış. Notta “Concurrency örneği: stream().forEach” deniyor; sıralı stream concurrency değil, tek thread'de sıralı işlemdir.`,
    better: `“Sequential stream tek thread'de çalışır; parallelStream veri paralelliği sağlar ama ortak pool kullandığı için I/O işlerinde kullanmam.”` },
  rel: ['be-lang-functional', 'be-conc-concurrency-parallelism'] },

{ id: 'be-lang-optional', c: 'lang', p: 'P1', s: 1,
  q: `Optional ne için kullanılır? Nerede kullanılmamalı?`,
  a: `Optional, “değer olmayabilir” durumunu tip sisteminde açıkça ifade eden bir container'dır; özellikle metot dönüş tipinde null yerine kullanılır (‹findById› gibi). ‹map›, ‹flatMap›, ‹orElse›, ‹orElseThrow›, ‹ifPresentOrElse› ile zincirlenir. Alan (field), metot parametresi veya koleksiyon elemanı olarak kullanılmamalı; serileştirilemez ve gereksiz nesne üretir.`,
  code: `User user = userRepository.findById(id)
    .orElseThrow(() -> new UserNotFoundException(id));

String city = findUser(id)
    .map(User::getAddress)
    .map(Address::getCity)
    .orElse("unknown");

// orElse her zaman argümanı değerlendirir; pahalı ise orElseGet kullan
.orElseGet(() -> loadDefaultFromDb());`,
  tip: `‹optional.get()›'i ‹isPresent()› kontrolü olmadan çağırmak Optional'ın amacını bozar; ‹orElse› vs ‹orElseGet› farkı sık sorulan bir detaydır.`,
  rel: ['be-lang-functional'] },

{ id: 'be-lang-modern', c: 'lang', p: 'P0', s: 1,
  q: `Java 8'den 21'e önemli yenilikler nelerdir? Hangilerini projede kullandın?`,
  a: `Java 8: lambda, Stream, Optional, default metot, yeni Date/Time API. Java 9: modüller, ‹List.of›. Java 10: ‹var›. Java 11 (LTS): String metotları (‹isBlank›, ‹strip›), HttpClient. Java 14–16: switch expression, helpful NPE, record. Java 15: text block. Java 17 (LTS): sealed class, pattern matching for instanceof. Java 21 (LTS): Virtual Threads, record pattern, pattern matching for switch, Sequenced Collections.`,
  code: `// Record (Java 16): immutable DTO, equals/hashCode/toString otomatik
public record OrderDto(Long id, BigDecimal total) {}

// Switch expression (Java 14) + pattern matching (Java 21)
String describe(Shape s) {
  return switch (s) {
    case Circle c when c.radius() > 10 -> "big circle";
    case Circle c -> "circle";
    case Square sq -> "square";
  }; // sealed hiyerarşi sayesinde default gerekmez
}

// Text block (Java 15)
String sql = """
    SELECT * FROM orders
    WHERE status = 'PAID'
    """;`,
  d: `- **sealed** (‹permits›): hangi sınıfların kalıtım alabileceğini kısıtlar; switch'te exhaustiveness kontrolü sağlar (DDD'de domain durumlarını modellemek için ideal).
- **Record:** alanlar final, extend edemez ama interface implement edebilir; compact constructor ile doğrulama yapılabilir. JPA entity olarak kullanılamaz (mutable + no-arg constructor gerekir) ama DTO/projection için idealdir.
- **Virtual Threads** ayrı bir soruda (concurrency).`,
  tip: `Sadece listeleme yapma: “Spring Boot 3'e geçerken Java 17 zorunlu oldu; DTO'ları record'a çevirdik, Lombok bağımlılığı azaldı” gibi somut bir hikaye anlat.`,
  imp: { cur: `Kapsamlı bir liste, Java 8 vs 17 notları faydalı.`,
    miss: `“Java 17 ile switch formatı ‘case L:’ şekline dönmüştür” ifadesi yanlış. Arrow (‹case X ->›) formu Java 14'te kalıcı oldu ve hâlâ geçerli; klasik ‹case X:› formu da switch expression'da ‹yield› ile kullanılabilir. Ayrıca Java 21 yenilikleri (Virtual Threads, pattern matching for switch) eksik.`,
    better: `Her LTS sürümünden 1-2 özellik söyle ve bir tanesini projede nasıl kullandığını anlat.` },
  rel: ['be-conc-virtual-threads', 'be-lang-immutability'] },

{ id: 'be-lang-immutability', c: 'lang', p: 'P1', s: 0,
  q: `Immutable bir sınıf nasıl tasarlanır ve neden tercih edilir?`,
  a: `Sınıfı final yap (veya record kullan), tüm alanları private final yap, setter koyma, constructor'da mutable girdilerin defensive copy'sini al ve getter'da mutable alanları kopyalayarak veya değiştirilemez görünümle döndür. Immutable nesneler thread-safe'tir, HashMap key'i olarak güvenlidir, cache'lenebilir ve hata ayıklaması kolaydır.`,
  code: `public final class Money {
  private final BigDecimal amount;
  private final Currency currency;
  public Money(BigDecimal amount, Currency currency) {
    this.amount = Objects.requireNonNull(amount);
    this.currency = Objects.requireNonNull(currency);
  }
  public Money add(Money other) { // değişiklik = yeni nesne
    return new Money(amount.add(other.amount), currency);
  }
}

public record Order(List<Item> items) {
  public Order { items = List.copyOf(items); } // defensive copy
}`,
  tip: `DDD'deki Value Object kavramına (Money, Address) bağlamak cevabı mimari seviyeye taşır.`,
  rel: ['be-lang-string', 'be-arch-ddd'] },

{ id: 'be-lang-reflection', c: 'lang', p: 'P1', s: 1,
  q: `Reflection nedir, Spring ve Hibernate onu nasıl kullanır? Dezavantajları nelerdir?`,
  a: `Reflection, runtime'da sınıfların yapısını (field, method, constructor, annotation) incelemeyi ve bunları çağırmayı sağlayan API'dir (‹Class.forName›, ‹getDeclaredMethod›, ‹invoke›, ‹setAccessible›). Spring bean'leri ve annotation'ları, Hibernate entity alanlarını, Jackson JSON eşlemesini, JUnit test metotlarını reflection ile bulur. Dezavantajları: yavaşlık, derleme zamanı tip güvenliğinin kaybı, encapsulation'ın delinmesi ve Java 9+ modül kısıtları.`,
  d: `- ‹Unsafe.allocateInstance()› constructor çağırmadan nesne oluşturur; bazı framework'ler proxy/serileştirme için kullanır, uygulama kodunda kullanılmaz.
- **Annotation'lar** reflection ile okunur; ‹@Retention(RUNTIME)› olmayanlar runtime'da görünmez.
- GraalVM native image'da reflection kapalı-dünya varsayımını bozduğu için konfigürasyon (reflection hints) gerekir.
- Modern alternatifler: compile-time kod üretimi (MapStruct, Lombok, Micronaut DI) reflection maliyetini ortadan kaldırır.`,
  code: `Class<?> clazz = Class.forName("com.app.UserService");
Method m = clazz.getDeclaredMethod("findById", Long.class);
m.setAccessible(true);
Object result = m.invoke(clazz.getDeclaredConstructor().newInstance(), 1L);

// Kendi annotation'ını okumak
if (method.isAnnotationPresent(Audited.class)) { ... }`,
  tip: `“Uygulama kodunda reflection kullanmam; framework'lerin nasıl çalıştığını anlamak için bilirim” demek sağlıklı bir duruştur.`,
  rel: ['be-oop-dynamic-proxy', 'be-jvm-classloader'] },

{ id: 'be-lang-references', c: 'lang', p: 'P2', s: 0,
  q: `Strong, Soft, Weak ve Phantom reference farkları nedir? ThreadLocal neden memory leak'e yol açabilir?`,
  a: `Strong referans varken nesne toplanmaz. SoftReference bellek darlığında toplanır (basit cache'ler). WeakReference bir sonraki GC'de toplanabilir (WeakHashMap, canonical mapping). PhantomReference nesne toplandıktan sonra temizlik bildirimi için kullanılır (‹Cleaner›). ThreadLocal değerleri thread'in map'inde tutulur; thread pool'da thread'ler yaşamaya devam ettiği için ‹remove()› çağrılmazsa değer ve ona bağlı nesneler sızar.`,
  code: `private static final ThreadLocal<RequestContext> CTX = new ThreadLocal<>();

try {
  CTX.set(new RequestContext(userId));
  chain.doFilter(req, res);
} finally {
  CTX.remove(); // thread pool'da zorunlu — yoksa sızıntı ve başka isteğe veri taşması
}`,
  sc: `Tomcat thread pool'unda bir filter'da ThreadLocal temizlenmezse bir kullanıcının tenant/user bilgisi, aynı thread'i kullanan bir sonraki isteğe “taşabilir” — bu hem leak hem de güvenlik açığıdır.`,
  tip: `Spring'in SecurityContextHolder ve @Transactional'ın varsayılan olarak ThreadLocal kullandığını belirt; bu yüzden @Async ile başka thread'e geçince context kaybolur.`,
  rel: ['be-jvm-gc', 'be-spring-async'] },

{ id: 'be-lang-serialization', c: 'lang', p: 'P2', s: 1,
  q: `Serializable, transient ve serialVersionUID nedir? Java native serialization neden önerilmez?`,
  a: `Serializable, nesnenin byte dizisine çevrilebileceğini belirten marker interface'tir. transient alanlar serileştirilmez (ör. parola, cache). serialVersionUID sınıf sürümünü temsil eder; uyuşmazsa deserialization ‹InvalidClassException› verir. Native serialization güvenlik açıklarına (deserialization gadget saldırıları) ve kırılgan sürüm uyumuna yol açtığı için JSON/Protobuf gibi açık formatlar tercih edilir.`,
  tip: `Redis'e nesne cache'lerken JDK serializer yerine JSON (‹GenericJackson2JsonRedisSerializer›) tercih etmek hem okunabilirlik hem güvenlik açısından iyi bir örnek.`,
  rel: ['be-arch-rest-grpc'] },

{ id: 'be-lang-enum', c: 'lang', p: 'P2', s: 1,
  q: `Enum'un sabitlere göre avantajı nedir? EnumMap/EnumSet ne zaman kullanılır?`,
  a: `Enum tip güvenli sabitler sağlar: yanlış değer derlenmez, switch'te exhaustiveness kontrolü yapılır, alan/constructor/metot eklenebilir ve her sabit kendi davranışını override edebilir (strategy benzeri). EnumMap/EnumSet dahili olarak dizi/bit vektörü kullandığı için HashMap/HashSet'ten hızlı ve kompakttır.`,
  code: `public enum OrderStatus {
  CREATED { boolean canCancel() { return true; } },
  PAID    { boolean canCancel() { return true; } },
  SHIPPED { boolean canCancel() { return false; } };
  abstract boolean canCancel();
}
// JPA'da ordinal değil isim sakla:
@Enumerated(EnumType.STRING) private OrderStatus status;`,
  tip: `JPA'da ‹EnumType.ORDINAL› kullanmanın, enum'a araya yeni değer eklendiğinde veriyi bozacağını söylemek pratik bir uyarıdır.`,
  rel: ['be-oop-patterns-behavioral'] }
);
