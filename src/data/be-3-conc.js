/* BACKEND — Multithreading & Concurrency */
QB.be.qs.push(
{ id: 'be-conc-thread-process', c: 'conc', p: 'P0', s: 0,
  q: `Process ve thread farkı nedir? Concurrency ile parallelism arasındaki fark?`,
  a: `Process kendi bellek alanına sahip bağımsız çalışan programdır; thread ise process içinde heap'i paylaşan, kendi stack'i olan yürütme birimidir. Thread oluşturmak ve aralarında geçiş yapmak process'e göre ucuzdur ama paylaşılan bellek senkronizasyon gerektirir. Concurrency birden fazla işin aynı zaman aralığında ilerlemesidir (tek çekirdekte bile, sırayla); parallelism ise işlerin gerçekten aynı anda farklı çekirdeklerde çalışmasıdır.`,
  d: `- Context switch maliyeti: register'ların, stack pointer'ın kaydedilmesi, cache'in soğuması.
- **IO-bound** işler (DB, HTTP) çoğunlukla beklediği için concurrency'den, **CPU-bound** işler (hesaplama) parallelism'den kazanç sağlar. Thread pool boyutu da buna göre seçilir: CPU-bound ≈ çekirdek sayısı; IO-bound daha fazla (veya Virtual Threads).`,
  tip: `“Concurrency yapı (dealing with), parallelism yürütme (doing) ile ilgilidir” (Rob Pike) ayrımı akılda kalıcıdır.`,
  rel: ['be-conc-concurrency-parallelism', 'be-conc-executor'] },

{ id: 'be-conc-concurrency-parallelism', c: 'conc', p: 'P1', s: 1,
  q: `IO-bound ve CPU-bound iş nedir? Thread pool boyutunu nasıl seçersin?`,
  a: `IO-bound işler zamanının çoğunu dış kaynak (DB, HTTP, disk, kuyruk) beklemekle geçirir; CPU-bound işler sürekli hesaplama yapar. CPU-bound için pool ≈ çekirdek sayısı (fazlası context switch'e gider). IO-bound için daha büyük pool gerekir; kaba formül: çekirdek × (1 + bekleme süresi / hesaplama süresi). Java 21'de IO-bound işler için Virtual Threads bu ayarı büyük ölçüde gereksiz kılar.`,
  d: `Pool büyüklüğü aynı zamanda alt sistemlerle uyumlu olmalı: 200 Tomcat thread'i ama 10 bağlantılık Hikari havuzu varsa thread'ler DB bağlantısı için bekler. Darboğaz en dar kaynaktadır.`,
  tip: `Pool boyutunu “ölçerek” belirlediğini söyle (load test, metrikler: aktif thread, kuyruk uzunluğu, p99 latency).`,
  imp: { cur: `IO-bound/CPU-bound tanımları doğru.`,
    miss: `Notta “Concurrency örneği: ‹liste.stream().forEach›” deniyor; bu tek thread'de sıralı işlemdir, concurrency örneği değildir. Pool boyutlandırma kuralı da eksik.`,
    better: `Concurrency için ExecutorService'e birden fazla IO görevi göndermeyi, parallelism için parallelStream/ForkJoin'i örnek ver.` },
  rel: ['be-conc-thread-process', 'be-conc-virtual-threads', 'be-data-connection-pool'] },

{ id: 'be-conc-create-lifecycle', c: 'conc', p: 'P1', s: 1,
  q: `Java'da thread nasıl oluşturulur? start() ile run() farkı nedir? Thread lifecycle durumları nelerdir?`,
  a: `Thread'i extend ederek, Runnable/Callable implement ederek (tercih edilen) veya lambda ile oluşturabilirsin; production kodunda ise doğrudan thread yerine ExecutorService kullanılır. ‹start()› yeni bir thread açıp run'ı onun içinde çalıştırır; ‹run()›'ı doğrudan çağırmak mevcut thread'de normal metot çağrısıdır. Durumlar (Thread.State): NEW, RUNNABLE, BLOCKED, WAITING, TIMED_WAITING, TERMINATED.`,
  d: `- BLOCKED: monitor lock (synchronized) bekliyor. WAITING: ‹wait()›, ‹join()›, ‹LockSupport.park()› ile süresiz bekliyor. TIMED_WAITING: ‹sleep(ms)›, ‹wait(ms)›.
- ‹join()› başka thread'in bitmesini bekler. ‹interrupt()› iş birliğine dayalı durdurma sinyalidir; ‹InterruptedException› yakalanınca ‹Thread.currentThread().interrupt()› ile flag geri set edilmelidir.
- Thread dump'ta (‹jstack›) bu durumları okuyarak deadlock ve takılmaları teşhis edersin.`,
  tip: `‹Thread.stop()›'un neden deprecate olduğunu (tutarsız state bırakır) ve interrupt ile kooperatif durdurmayı anlatmak iyi puan getirir.`,
  imp: { cur: `Oluşturma yöntemleri ve start/run farkı doğru.`,
    miss: `Lifecycle'da “RUNNING” diye bir durum yazılmış; ‹Thread.State› enum'unda RUNNING yoktur — çalışan thread de RUNNABLE durumundadır (işletim sistemi seviyesinde çalışıyor veya CPU bekliyor olabilir).`,
    better: `“Java'da 6 durum var: NEW, RUNNABLE, BLOCKED, WAITING, TIMED_WAITING, TERMINATED; RUNNABLE hem çalışan hem çalışmaya hazır thread'i kapsar.”` },
  rel: ['be-conc-executor', 'be-conc-problems'] },

{ id: 'be-conc-sync-volatile', c: 'conc', p: 'P0', s: 1,
  q: `synchronized ve volatile arasındaki fark nedir? volatile bir sayaç thread-safe olur mu?`,
  a: `synchronized hem karşılıklı dışlama (aynı monitor'de aynı anda tek thread) hem de görünürlük (lock bırakılırken yazılanlar sonraki alana görünür) sağlar. volatile sadece görünürlük ve sıralama (happens-before) garantisi verir; atomiklik sağlamaz. Bu yüzden ‹volatile int count; count++› thread-safe değildir çünkü oku-arttır-yaz üç ayrı adımdır; AtomicInteger veya lock gerekir.`,
  code: `class Worker {
  private volatile boolean running = true;     // durdurma bayrağı: volatile yeterli
  void stop() { running = false; }
  void loop() { while (running) { /* iş */ } } // volatile olmazsa döngü hiç bitmeyebilir
}

class Counter {
  private final AtomicInteger count = new AtomicInteger();
  void inc() { count.incrementAndGet(); }      // atomik (CAS)
  private int plain;
  synchronized void incSync() { plain++; }     // monitor lock ile
}`,
  d: `- synchronized metot ‹this›'i, static synchronized metot ‹Class› nesnesini, blok ise verilen nesneyi kilitler. Kilit reentrant'tır.
- **Double-checked locking** singleton'da alan ‹volatile› olmalıdır; aksi halde başka thread yarım kurulmuş nesneyi görebilir.
- Java 21 öncesi Virtual Threads, synchronized içinde bloklanırsa carrier thread'i “pin”liyordu; JDK 24 ile bu sorun büyük ölçüde giderildi.`,
  tip: `“volatile = görünürlük, synchronized = görünürlük + atomiklik + dışlama” özeti tek cümlede farkı verir.`,
  imp: { cur: `Kavramlar doğru, volatile flag örneği iyi.`,
    miss: `“volatile her zaman main memory'den okur” anlatımı donanım açısından basitleştirilmiş; asıl garanti Java Memory Model'deki happens-before ilişkisidir. En önemlisi, volatile'ın atomiklik sağlamadığı (count++) belirtilmemiş.`,
    better: `volatile'ın neden tek yazar/çok okuyucu bayraklar için uygun, sayaçlar için yetersiz olduğunu örnekle göster.` },
  rel: ['be-conc-jmm', 'be-conc-cas-atomic', 'be-conc-locks'] },

{ id: 'be-conc-jmm', c: 'conc', p: 'P2', s: 0,
  q: `Java Memory Model ve happens-before ilişkisi nedir?`,
  a: `JMM, bir thread'in yaptığı yazmanın başka bir thread tarafından ne zaman ve hangi sırayla görüleceğini tanımlar. Derleyici ve CPU, tek thread'in sonucunu değiştirmeyen yeniden sıralamalar yapabilir; bu yüzden senkronizasyon olmadan başka thread eski veya yarım değer görebilir. Happens-before kuralları (monitor unlock → sonraki lock, volatile yazma → sonraki okuma, ‹Thread.start()›, ‹join()›, final alanların constructor sonunda yayınlanması) görünürlük garantisi sağlar.`,
  tip: `Bunu “safe publication” kavramına bağla: nesneyi başka thread'lere final alan, volatile, synchronized veya concurrent koleksiyon üzerinden yayınlamak gerekir.`,
  rel: ['be-conc-sync-volatile', 'be-jvm-memory'] },

{ id: 'be-conc-wait-notify', c: 'conc', p: 'P1', s: 1,
  q: `wait(), notify() ve notifyAll() nasıl çalışır? Neden synchronized içinde ve while döngüsünde çağrılır?`,
  a: `Bu metotlar Object'e aittir ve nesnenin monitor'ü üzerinden thread'ler arası koordinasyon sağlar. ‹wait()› lock'u bırakıp thread'i bekletir; ‹notify()› bekleyenlerden birini, ‹notifyAll()› hepsini uyandırır, uyanan thread lock'u tekrar almak için yarışır. Monitor'e sahip olmadan çağrılırsa ‹IllegalMonitorStateException› fırlar. Koşul while ile kontrol edilir çünkü spurious wakeup olabilir ve uyandığında koşul başka bir thread tarafından tekrar bozulmuş olabilir.`,
  code: `class BoundedBuffer<T> {
  private final Queue<T> q = new ArrayDeque<>(); private final int cap;
  BoundedBuffer(int cap) { this.cap = cap; }
  public synchronized void put(T x) throws InterruptedException {
    while (q.size() == cap) wait();
    q.add(x); notifyAll();
  }
  public synchronized T take() throws InterruptedException {
    while (q.isEmpty()) wait();
    T x = q.poll(); notifyAll(); return x;
  }
}
// Production'da bunun yerine: BlockingQueue<T> q = new ArrayBlockingQueue<>(cap);`,
  tip: `Bu low-level API'yi bildiğini gösterip “gerçek projede BlockingQueue veya Condition kullanırım” demek olgun bir cevaptır.`,
  rel: ['be-conc-concurrent-collections', 'be-conc-locks'] },

{ id: 'be-conc-executor', c: 'conc', p: 'P0', s: 1,
  q: `ExecutorService neden kullanılır? Runnable, Callable ve Future farkı nedir? Thread pool türleri ve tehlikeleri?`,
  a: `ExecutorService thread oluşturma/yeniden kullanmayı yönetir; her görev için yeni thread açmak pahalı ve kontrolsüzdür. Runnable sonuç döndürmez ve checked exception fırlatamaz; Callable<V> sonuç döner ve exception fırlatabilir. ‹submit()› bir Future döner: ‹get()› (bloklar, timeout'lu sürümü var), ‹cancel()›, ‹isDone()›. Havuzlar: fixed, cached, single, scheduled, work-stealing (ForkJoin), Java 21+ virtual-thread-per-task.`,
  d: `**Tehlikeler (asıl sorulan kısım):**
- ‹Executors.newFixedThreadPool› sınırsız (unbounded) LinkedBlockingQueue kullanır → yük altında kuyruk büyür, OOM.
- ‹newCachedThreadPool› sınırsız thread açabilir.
- Production'da ‹ThreadPoolExecutor›'ı açık parametrelerle kur: core/max size, **bounded queue**, isimli ThreadFactory, ‹RejectedExecutionHandler› (ör. CallerRunsPolicy ile back-pressure).
- ‹shutdown()› + ‹awaitTermination()› ile düzgün kapat; Spring'de ‹ThreadPoolTaskExecutor› bean'i bunu lifecycle ile yapar.
- ‹submit› ile gönderilen görevin exception'ı Future içinde saklanır; ‹get()› çağrılmazsa sessizce kaybolur.`,
  code: `ExecutorService pool = new ThreadPoolExecutor(
    8, 16, 60, TimeUnit.SECONDS,
    new ArrayBlockingQueue<>(500),                 // bounded
    Thread.ofPlatform().name("report-", 0).factory(),
    new ThreadPoolExecutor.CallerRunsPolicy());    // doluysa çağıran çalıştırır

Future<Report> f = pool.submit(() -> reportService.build(id));
Report r = f.get(5, TimeUnit.SECONDS);`,
  sc: `Toplu rapor üretiminde fixed pool + sınırsız kuyruk kullanınca bir kampanya günü kuyruk milyonlarca göreve şişti ve servis OOM oldu; çözüm bounded queue + reddedilen işleri mesaj kuyruğuna geri yazmaktı.`,
  tip: `‹Executors› factory metotlarının üretimde neden riskli olduğunu bilmek 4 yıllık seviyeyi ayıran bir detaydır.`,
  imp: { cur: `Executor, Runnable/Callable/Future ve pool türleri doğru anlatılmış.`,
    miss: `Unbounded kuyruk riski, reddetme politikası, düzgün kapanış ve kaybolan exception'lar anlatılmamış.`,
    better: `Pool türlerini saydıktan sonra “production'da ThreadPoolExecutor'ı bounded queue ve reject policy ile kurarım” de.` },
  rel: ['be-conc-completablefuture', 'be-conc-virtual-threads', 'be-spring-async'] },

{ id: 'be-conc-completablefuture', c: 'conc', p: 'P1', s: 0,
  q: `CompletableFuture nedir? Future'dan farkı ve birden fazla servis çağrısını paralel birleştirme örneği?`,
  a: `CompletableFuture, bloklamadan sonuç zincirlemeyi (‹thenApply›, ‹thenCompose›, ‹thenCombine›), hata yönetimini (‹exceptionally›, ‹handle›) ve birden fazla async işi birleştirmeyi (‹allOf›, ‹anyOf›) sağlar. Future'da sonucu almak için ‹get()› ile bloklamak gerekir ve zincirleme yoktur.`,
  code: `CompletableFuture<User> user = CompletableFuture.supplyAsync(() -> userClient.get(id), ioPool);
CompletableFuture<List<Order>> orders = CompletableFuture.supplyAsync(() -> orderClient.list(id), ioPool);

ProfileDto dto = user.thenCombine(orders, ProfileDto::new)
    .orTimeout(2, TimeUnit.SECONDS)
    .exceptionally(ex -> ProfileDto.fallback(id))
    .join();`,
  d: `- Executor vermezsen ortak ForkJoinPool kullanılır; IO işleri için **kendi executor'ını** ver.
- ‹thenApply› senkron dönüşüm, ‹thenCompose› başka bir CompletableFuture döndüren işi düzleştirir (Stream'deki map/flatMap gibi).
- Java 21 ile Virtual Threads + basit bloklayan kod çoğu durumda daha okunur bir alternatiftir; Structured Concurrency (preview) de bu alanda.`,
  tip: `İki bağımsız downstream çağrısını sıralı yerine paralel yapmanın latency'yi toplamdan maksimuma indirdiğini söyle.`,
  rel: ['be-conc-executor', 'be-conc-virtual-threads'] },

{ id: 'be-conc-problems', c: 'conc', p: 'P0', s: 1,
  q: `Race condition, deadlock, livelock ve starvation nedir? Deadlock nasıl önlenir ve tespit edilir?`,
  a: `Race condition: sonucun thread'lerin zamanlamasına bağlı olması (ör. iki thread aynı bakiyeyi aynı anda azaltır, bir güncelleme kaybolur). Deadlock: thread'ler birbirinin tuttuğu kilidi bekleyerek sonsuza kadar bloklanır. Livelock: thread'ler çalışır ama birbirine yol vermekten ilerleme kaydedemez. Starvation: bir thread kaynağa hiç erişemez (adil olmayan kilitler, uzun tutulan lock'lar).`,
  d: `**Deadlock'un 4 koşulu (Coffman):** karşılıklı dışlama, tut-ve-bekle, zorla geri alınamama, döngüsel bekleme. Birini kır:
- Kilitleri **her zaman aynı sırayla** al (ör. hesap id'sine göre).
- ‹tryLock(timeout)› kullan, alamazsan geri çekil.
- Lock kapsamını küçült, lock içinde dış çağrı (HTTP, DB) yapma.
**Tespit:** ‹jstack <pid>› thread dump'ı “Found one Java-level deadlock” yazar; JFR/VisualVM. Veritabanında da deadlock olur (iki transaction satırları ters sırayla kilitler) ve DB birini kurban seçip rollback eder.`,
  code: `void transfer(Account a, Account b, BigDecimal amt) {
  Account first = a.id() < b.id() ? a : b;   // sabit sıra -> döngüsel bekleme yok
  Account second = first == a ? b : a;
  synchronized (first) { synchronized (second) { a.debit(amt); b.credit(amt); } }
}`,
  tip: `Thread interference'ı race condition'ın bir türü olarak anlat; asıl önemli olan check-then-act ve read-modify-write desenlerini tanıyabilmektir.`,
  rel: ['be-conc-locks', 'be-data-locking'] },

{ id: 'be-conc-locks', c: 'conc', p: 'P1', s: 1,
  q: `ReentrantLock, ReadWriteLock ve StampedLock synchronized'a göre ne sağlar?`,
  a: `ReentrantLock: ‹tryLock› (timeout'lu), kesilebilir bekleme (‹lockInterruptibly›), adil (fair) mod ve birden fazla Condition sağlar; ama ‹unlock› finally içinde manuel çağrılmalıdır. ReentrantReadWriteLock: çok okuyucu aynı anda, yazıcı tek başına — okuma ağırlıklı veride verim artırır. StampedLock: iyimser okuma (optimistic read) ile daha da hafif okuma sağlar, reentrant değildir.`,
  code: `private final ReentrantLock lock = new ReentrantLock();
void update() throws InterruptedException {
  if (!lock.tryLock(200, TimeUnit.MILLISECONDS)) throw new BusyException();
  try { /* kritik bölge */ } finally { lock.unlock(); }
}`,
  tip: `“Basit dışlama için synchronized yeterli ve daha az hataya açık; timeout, fairness veya birden fazla koşul gerektiğinde ReentrantLock seçerim” dengeli bir cevaptır.`,
  rel: ['be-conc-sync-volatile', 'be-conc-sync-tools'] },

{ id: 'be-conc-cas-atomic', c: 'conc', p: 'P1', s: 1,
  q: `CAS (Compare-And-Swap) ve Atomic sınıflar nasıl çalışır? Lock-free programlamanın avantaj ve dezavantajları?`,
  a: `CAS, “değer hâlâ beklediğim X ise Y yap” işlemini CPU seviyesinde atomik yapar; başarısız olursa thread tekrar dener (spin). AtomicInteger, AtomicLong, AtomicReference CAS ile kilitsiz güncelleme sağlar. Avantaj: bloklama ve deadlock yok, düşük çekişmede çok hızlı. Dezavantaj: yüksek çekişmede sürekli yeniden deneme CPU yakar, ABA problemi (çözüm: AtomicStampedReference) ve karmaşık algoritmalar.`,
  code: `AtomicInteger counter = new AtomicInteger();
counter.incrementAndGet();
counter.updateAndGet(x -> Math.min(x + 1, MAX));

// Yüksek çekişmeli sayaçlar için:
LongAdder hits = new LongAdder(); // hücrelere bölerek çekişmeyi azaltır
hits.increment(); long total = hits.sum();`,
  tip: `Metrik sayaçları gibi çok yazılan/az okunan değerlerde LongAdder'ın AtomicLong'dan iyi olduğunu söylemek ileri seviye bir detaydır.`,
  rel: ['be-conc-chm', 'be-conc-sync-volatile'] },

{ id: 'be-conc-chm', c: 'conc', p: 'P0', s: 1,
  q: `ConcurrentHashMap nasıl thread-safe olur? Collections.synchronizedMap ve Hashtable'dan farkı nedir?`,
  a: `Hashtable ve synchronizedMap tüm map'i tek kilitle korur; her işlem sıraya girer. Java 8+ ConcurrentHashMap okumaları kilitsiz (volatile okuma) yapar; boş bucket'a yazmayı CAS ile, dolu bucket'a yazmayı sadece o bucket'ın ilk node'unu synchronized ile kilitleyerek yapar. Böylece farklı bucket'lara eşzamanlı yazma mümkündür. Java 7'de segment tabanlı kilitleme vardı. null key/value kabul etmez.`,
  code: `ConcurrentHashMap<String, LongAdder> hits = new ConcurrentHashMap<>();
hits.computeIfAbsent(path, k -> new LongAdder()).increment(); // atomik

// YANLIŞ: check-then-act iki ayrı işlem -> race condition
if (!map.containsKey(k)) map.put(k, v);
// DOĞRU:
map.putIfAbsent(k, v);`,
  d: `- Tekil işlemler atomiktir ama **bileşik işlemler değildir**; ‹compute›, ‹merge›, ‹putIfAbsent› kullan.
- ‹computeIfAbsent› içinde uzun/IO işi yapma: o bucket kilitli kalır; aynı map'e recursive güncelleme yapma.
- Iterator'lar weakly consistent'tir: ConcurrentModificationException fırlatmaz ama anlık görüntü garantisi yoktur.
- ‹size()› yaklaşık bir değerdir.`,
  tip: `Null kabul etmemesinin sebebi: ‹get(k)› null döndüğünde “yok mu, değer mi null?” belirsizliğinin eşzamanlı ortamda çözülememesi.`,
  imp: { cur: `CAS + bucket bazlı synchronized açıklaması doğru ve detaylı.`,
    miss: `Bileşik işlemlerin atomik olmadığı ve ‹compute/merge› kullanımı vurgulanmamış; bu en sık yapılan hatadır.`,
    better: `İç yapıyı anlattıktan sonra check-then-act tuzağını örnekle göster.` },
  rel: ['be-dsa-hashmap', 'be-conc-concurrent-collections'] },

{ id: 'be-conc-concurrent-collections', c: 'conc', p: 'P1', s: 1,
  q: `Thread-safe koleksiyonlar: CopyOnWriteArrayList, BlockingQueue, ConcurrentLinkedQueue ne zaman kullanılır?`,
  a: `CopyOnWriteArrayList her yazmada diziyi kopyalar; okumalar kilitsizdir — çok okuma/az yazma (listener listeleri, konfigürasyon) için. BlockingQueue (ArrayBlockingQueue, LinkedBlockingQueue) dolu/boş durumda bloklayan ‹put/take› ile producer-consumer için. ConcurrentLinkedQueue kilitsiz, bloklamayan kuyruk. Collections.synchronizedList tek kilitli wrapper'dır; iterasyonda manuel ‹synchronized(list)› gerekir.`,
  tip: `Tek JVM içindeki BlockingQueue ile dağıtık kuyruk (RabbitMQ/Kafka/BullMQ) arasındaki farkı (dayanıklılık, birden çok instance) belirtmek bağlam kurar.`,
  rel: ['be-conc-wait-notify', 'be-api-message-broker'] },

{ id: 'be-conc-sync-tools', c: 'conc', p: 'P2', s: 1,
  q: `Semaphore, CountDownLatch, CyclicBarrier ve Phaser ne işe yarar?`,
  a: `Semaphore: bir kaynağa aynı anda en fazla N thread'in erişmesine izin verir (‹acquire/release›) — ör. dış API'ye eşzamanlı çağrı sınırı. CountDownLatch: N iş bitene kadar bekletir; tek kullanımlıktır (başlangıçta bağımlılıkların hazır olmasını beklemek). CyclicBarrier: N thread birbirini bir bariyerde bekler ve tekrar kullanılabilir. Phaser: katılımcı sayısı dinamik, çok fazlı bariyer.`,
  code: `Semaphore permits = new Semaphore(5);   // dış servise en fazla 5 eşzamanlı istek
permits.acquire();
try { return partnerClient.call(req); } finally { permits.release(); }

CountDownLatch ready = new CountDownLatch(3);
// her worker: ready.countDown();
ready.await(10, TimeUnit.SECONDS);`,
  tip: `Semaphore'u bulkhead pattern ile ilişkilendir: Resilience4j'nin SemaphoreBulkhead'i tam olarak budur.`,
  rel: ['be-conc-locks', 'be-arch-resilience'] },

{ id: 'be-conc-virtual-threads', c: 'conc', p: 'P1', s: 0,
  q: `Java 21 Virtual Threads nedir? Platform thread'lerden farkı ve ne zaman kullanılmamalı?`,
  a: `Virtual thread'ler JVM tarafından yönetilen çok hafif thread'lerdir; az sayıda platform (carrier) thread üzerine binerler. Bloklayan bir IO çağrısında virtual thread carrier'dan ayrılır (unmount), carrier başka işi çalıştırır. Böylece “istek başına thread” modeliyle, reaktif kod yazmadan yüz binlerce eşzamanlı IO işlemi yapılabilir. CPU-bound işleri hızlandırmaz.`,
  code: `try (var executor = Executors.newVirtualThreadPerTaskExecutor()) {
  List<Future<Price>> futures = skus.stream()
      .map(sku -> executor.submit(() -> priceClient.fetch(sku)))
      .toList();
}

// Spring Boot 3.2+
// spring.threads.virtual.enabled=true`,
  d: `**Dikkat edilecekler:**
- Pool'lama: virtual thread'leri havuzlamazsın; eşzamanlılığı sınırlamak gerekiyorsa Semaphore kullan.
- **Pinning:** JDK 21–23'te synchronized blok içinde bloklanmak carrier'ı kilitliyordu (JDK 24'te çözüldü); native çağrılar hâlâ pin'ler.
- ThreadLocal: milyonlarca thread × büyük ThreadLocal = bellek sorunu; ScopedValue alternatifi.
- Downstream kaynaklar (DB connection pool) sınırlı kalır; 10.000 virtual thread 20 bağlantıyı bekler.`,
  sc: `Scraping/automation işlerinde (yüzlerce sayfayı paralel çekmek) virtual thread'ler, karmaşık async kod yerine düz bloklayan kodla yüksek eşzamanlılık sağlar.`,
  tip: `“Virtual threads throughput'u artırır, latency'yi değil; CPU-bound işte fayda yok” cümlesi doğru beklentiyi gösterir.`,
  rel: ['be-conc-executor', 'be-conc-concurrency-parallelism'] }
);
