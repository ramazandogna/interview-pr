/* BACKEND — Architecture & Distributed Systems */
QB.be.qs.push(
{ id: 'be-arch-monolith-micro', c: 'arch', p: 'P0', s: 1,
  q: `Monolith, modular monolith ve microservice mimarilerini karşılaştır. Ne zaman mikroservise geçersin?`,
  a: `Monolith tek deploy birimidir: geliştirme, debug, transaction ve deploy basittir; büyüdükçe sıkı bağlılık, uzun build, tümünü birlikte ölçekleme ve takımlar arası çakışma sorun olur. Modular monolith tek deploy ama sınırları net modüllerdir (paket/modül seviyesinde bağımsızlık, modüller arası sadece public API). Mikroservisler bağımsız deploy, ölçekleme, teknoloji ve takım sahipliği sağlar; ama ağ gecikmesi, dağıtık transaction, eventual consistency, gözlemlenebilirlik ve DevOps yükü getirir. Mikroservise, organizasyonel ölçek (birden çok bağımsız takım) ve gerçekten farklı ölçeklenen/değişen domain'ler olduğunda geçilir.`,
  d: `Geçişte zorluklar: bounded context'leri doğru belirlemek, paylaşılan veritabanını ayırmak (database-per-service), dağıtık transaction (Saga), servisler arası iletişim, gözlemlenebilirlik, güvenlik/token propagation, ekip yapısı (Conway yasası). Strangler Fig pattern ile monolith'i parça parça ayırmak yaygın yöntemdir. Yanlış sınırlarla bölünmüş sistem “distributed monolith” olur: hem dağıtık sistemin hem monolith'in kötü yanları.`,
  tip: `“Çoğu ürün modular monolith ile başlamalı; mikroservis bir organizasyon ölçekleme aracıdır” demek olgun bir mimari görüştür.`,
  imp: { cur: `Avantaj/dezavantaj tabloları ve geçiş zorlukları kapsamlı.`, miss: `Modular monolith ara seçeneği ve “distributed monolith” riski anlatılmamış.`, better: `Karar kriterlerini (takım sayısı, bağımsız ölçekleme ihtiyacı, domain sınırları) somut söyle.` },
  rel: ['be-arch-ddd', 'be-arch-saga', 'be-arch-fallacies'] },

{ id: 'be-arch-layered', c: 'arch', p: 'P0', s: 1,
  q: `Katmanlı mimari (Controller-Service-Repository) nedir? Her katmanın sorumluluğu ve DTO'nun yeri?`,
  a: `Controller HTTP'yi bilir: isteği alır, doğrular, DTO'yu servise iletir ve yanıtı şekillendirir. Service iş kurallarını ve transaction sınırlarını yönetir. Repository veri erişimini soyutlar. Bağımlılık yukarıdan aşağı akar; DTO'lar API sınırında, entity'ler persistence/domain tarafında kalır. Amaç Separation of Concerns, test edilebilirlik ve değişikliğin yerel kalması.`,
  d: `Yaygın hatalar: iş kuralının controller'a sızması, servisin HttpServletRequest gibi web nesnelerini bilmesi, “anemic domain” (tüm mantık serviste, entity sadece getter/setter), her şey için tek dev servis. Feature/paket bazlı organizasyon (‹order/›, ‹payment/›) teknik katman paketlerinden (‹controllers/›, ‹services/›) genelde daha iyi ölçeklenir.`,
  tip: `Repository pattern ile DAO farkını sorabilirler: DAO tablo/veri odaklı, Repository domain (aggregate) odaklı koleksiyon soyutlamasıdır.`,
  rel: ['be-arch-clean-hexagonal', 'be-spring-dto'] },

{ id: 'be-arch-clean-hexagonal', c: 'arch', p: 'P1', s: 1,
  q: `Clean Architecture, Hexagonal (Ports & Adapters) ve Onion mimarisinin ortak fikri nedir? Katmanlı mimariden farkı?`,
  a: `Ortak fikir: iş kuralları (domain/use case) merkezdedir ve dış dünyaya (framework, DB, HTTP, mesajlaşma) bağımlı değildir; bağımlılıklar dıştan içe doğru akar (Dependency Rule). Domain, ihtiyaç duyduğu dış yetenekleri port (interface) olarak tanımlar; adapter'lar (JPA repository, REST controller, Kafka producer) bu portları implement eder. Klasik katmanlıda servis repository implementasyonuna bağımlıdır ve DB genelde merkezdedir; hexagonal'da DB sadece değiştirilebilir bir adaptördür.`,
  code: `// domain/port
public interface PaymentGateway { PaymentResult charge(Money amount, CardToken token); }
// application
public class PlaceOrderUseCase {
  private final OrderRepository orders; private final PaymentGateway payments; // portlar
}
// infrastructure/adapter
@Component class StripePaymentGateway implements PaymentGateway { ... }`,
  tip: `Maliyetini de söyle: küçük CRUD servislerinde fazla katman ve mapping boilerplate'i getirir; karmaşık domain'de değer üretir.`,
  rel: ['be-arch-layered', 'be-arch-ddd', 'be-oop-patterns-structural'] },

{ id: 'be-arch-ddd', c: 'arch', p: 'P1', s: 1,
  q: `Domain-Driven Design'ın temel kavramları nelerdir? Entity, Value Object, Aggregate, Bounded Context.`,
  a: `DDD, karmaşık iş problemini domain uzmanlarıyla ortak bir dil (ubiquitous language) üzerinden modellemektir. Entity kimliğiyle tanımlanır (Order#42). Value Object kimliksiz, değerleriyle eşit ve immutable'dır (Money, Address). Aggregate, tutarlılık sınırı olan nesne kümesidir; dışarıdan sadece aggregate root üzerinden değiştirilir ve bir transaction genelde tek aggregate'i değiştirir. Bounded Context, bir modelin ve terimlerin geçerli olduğu sınırdır (“Product” katalogda ve depoda farklı anlamlar taşır); mikroservis sınırları için iyi bir adaydır.`,
  d: `- Domain Service: tek entity'ye ait olmayan iş kuralı. Application Service: use case'i orkestre eder, transaction yönetir, domain'i çağırır.
- Context Map ilişkileri: Shared Kernel, Customer-Supplier, Conformist, Anti-Corruption Layer (dış/legacy modelin seninkini bozmasını engelleyen çeviri katmanı).
- Aggregate'ler arası referans id ile yapılır, nesne ile değil; aggregate'ler arası tutarlılık domain event'lerle eventual sağlanır.
- Rich model (davranış entity içinde) vs anemic model.`,
  tip: `DDD'yi “her projede” savunma; karmaşık iş kuralları olan core domain için değerli, basit CRUD için ağırdır.`,
  rel: ['be-arch-monolith-micro', 'be-lang-immutability', 'be-data-cascade'] },

{ id: 'be-arch-eda', c: 'arch', p: 'P1', s: 1,
  q: `Event-driven architecture nedir? Event notification, event-carried state transfer ve event sourcing farkı?`,
  a: `Bileşenler doğrudan çağırmak yerine olay yayınlayıp dinleyerek haberleşir; üretici tüketicileri bilmez (loose coupling), asenkron ve ölçeklenebilirdir. Event notification: “OrderPlaced(id)” — tüketici detay için geri sorgu atabilir. Event-carried state transfer: olay gerekli veriyi taşır, tüketici kendi kopyasını tutar. Event sourcing: durum tablo yerine olayların sıralı akışı olarak saklanır, mevcut durum olayların replay'i ile elde edilir (tam audit, zaman yolculuğu; ama karmaşık şema evrimi ve sorgu için projection/CQRS gerekir).`,
  tip: `EDA'nın zorluklarını söyle: olay sıralaması, tekrarlanan olaylar, şema versiyonlama ve “bu olayı kim dinliyor?” görünürlüğü.`,
  rel: ['be-api-message-broker', 'be-arch-cqrs', 'be-arch-outbox'] },

{ id: 'be-arch-saga', c: 'arch', p: 'P1', s: 1,
  q: `Mikroservislerde dağıtık transaction nasıl yönetilir? 2PC ve Saga (choreography vs orchestration) farkı?`,
  a: `Her servisin kendi DB'si olduğundan tek bir ACID transaction kullanılamaz. 2PC (prepare + commit) koordinatörle atomiklik sağlar ama bloklayıcıdır, koordinatör tek hata noktasıdır ve broker/NoSQL'lerde genelde desteklenmez. Saga, işlemi her biri local transaction olan adımlara böler; bir adım başarısız olursa önceki adımlar compensating transaction ile geri alınır (iade, iptal). Choreography: servisler olayları dinleyip sıradaki adımı tetikler (merkezsiz, gevşek bağlı ama akışı izlemek zor). Orchestration: merkezi orkestratör adımları sırayla çağırır ve durumu tutar (izlemesi kolay, orkestratöre bağımlılık).`,
  code: `// Orchestration (sadeleştirilmiş)
try {
  paymentClient.charge(orderId);
  stockClient.reserve(orderId);
  orderRepo.markConfirmed(orderId);
} catch (StockException e) {
  paymentClient.refund(orderId);   // compensation
  orderRepo.markCancelled(orderId);
}`,
  d: `Saga eventual consistency sağlar; ara durumlar dışarıya görünebilir (izolasyon yok) → “PENDING” gibi durumlar ve semantic lock kullanılır. Compensation'lar idempotent olmalı. Araçlar: Temporal, Camunda, Axon, Spring State Machine.`,
  tip: `“Compensation her zaman tam geri alma değildir; gönderilmiş bir maili geri alamazsın, düzeltme maili gönderirsin” örneği gerçekçilik katar.`,
  rel: ['be-arch-outbox', 'be-arch-consistency', 'be-arch-monolith-micro'] },

{ id: 'be-arch-outbox', c: 'arch', p: 'P1', s: 1,
  q: `Outbox pattern hangi problemi çözer? DB'ye yazıp Kafka'ya mesaj göndermek neden risklidir?`,
  a: `‹repo.save(order); kafka.send(event);› atomik değildir: DB commit olup mesaj gönderilemeyebilir (veya tersi), sistemler tutarsızlaşır (dual write problemi). Outbox'ta olay, iş verisiyle aynı DB transaction'ında bir outbox tablosuna yazılır. Ayrı bir relay (polling publisher veya Debezium gibi CDC aracı) bu tabloyu okuyup broker'a yayınlar ve gönderildi olarak işaretler. Teslimat at-least-once olur; tüketiciler idempotent olmalıdır.`,
  code: `@Transactional
public void place(Order o) {
  orderRepo.save(o);
  outboxRepo.save(new OutboxEvent("Order", o.getId(), "OrderPlaced", toJson(o)));
} // ikisi aynı commit

@Scheduled(fixedDelay = 1000)
void relay() {
  outboxRepo.findTop100ByPublishedFalseOrderByIdAsc().forEach(e -> {
    kafka.send("orders", e.aggregateId().toString(), e.payload()).join();
    e.markPublished();
  });
}`,
  tip: `Inbox pattern'i (tüketicide işlenen mesaj id'lerini saklama) ile birlikte anlatmak tam bir resim verir.`,
  rel: ['be-arch-saga', 'be-api-message-semantics', 'be-api-idempotency'] },

{ id: 'be-arch-cap', c: 'arch', p: 'P1', s: 1,
  q: `CAP teoremi nedir? Gerçek sistemlerde nasıl yorumlanır? PACELC nedir?`,
  a: `Dağıtık bir sistemde network partition (P) oluştuğunda Consistency (her okuma en son yazmayı görür) ile Availability (her istek hata olmayan yanıt alır) arasında seçim yapmak zorundasın. Partition dağıtık sistemlerde kaçınılmazdır, bu yüzden gerçek seçim CP veya AP'dir; “CA” sadece tek node'lu sistemler içindir. PACELC bunu genişletir: Partition varsa A vs C; Else (normal durumda) Latency vs Consistency.`,
  d: `- CP örnek: bakiye/ödeme, dağıtık kilit, ZooKeeper/etcd; çoğunluk (quorum) yoksa yazmayı reddeder.
- AP örnek: ürün kataloğu, beğeni sayısı, sepet, DNS; bayat veri gösterebilir.
- Birçok sistem işlem bazında ayarlanabilir (Cassandra tutarlılık seviyesi, MongoDB read/write concern) — “bu sistem AP'dir” etiketi kaba bir genellemedir.`,
  tip: `CAP'i veri türü bazında karar olarak anlat: “Aynı uygulamada ödeme CP, öneri listesi AP olabilir.”`,
  imp: { cur: `C, A, P tanımları ve gerçek dünya örnekleri (bankacılık CP, mesajlaşma AP) iyi.`,
    miss: `“Sistem üçünden ikisini garanti edebilir” ifadesi yaygın ama yanıltıcı: seçim yalnızca partition anında C ve A arasındadır. Ayrıca MongoDB'yi “A+P” olarak sınıflandırmak doğru değil; varsayılan ayarlarda (tek primary'ye yazma, majority) CP gibi davranır.`,
    better: `“P kaçınılmaz; partition olduğunda tutarlılık mı erişilebilirlik mi? Normal zamanda ise latency mi tutarlılık mı (PACELC)?”` },
  rel: ['be-arch-consistency', 'be-data-sql-nosql', 'be-data-acid'] },

{ id: 'be-arch-consistency', c: 'arch', p: 'P1', s: 1,
  q: `Strong consistency ve eventual consistency farkı nedir? Kullanıcı deneyiminde eventual consistency nasıl yönetilir?`,
  a: `Strong consistency: yazma tamamlandıktan sonra tüm okumalar yeni değeri görür. Eventual consistency: güncellemeler zamanla tüm kopyalara yayılır; arada bayat (stale) veri görülebilir. Mikroservis ve replikasyonlu sistemlerde performans ve erişilebilirlik için çoğunlukla eventual tercih edilir. UX tarafında: “read-your-writes” (kullanıcının kendi yazdığını primary'den oku), işlem durumunu “işleniyor” göstermek, optimistic UI ve tutarsızlık penceresini küçük tutmak.`,
  tip: `Replica lag yüzünden “kaydettim ama listede yok” şikayetini read-your-writes ile çözmek somut bir örnektir.`,
  rel: ['be-arch-cap', 'be-arch-replication-sharding', 'be-arch-saga'] },

{ id: 'be-arch-api-gateway', c: 'arch', p: 'P1', s: 1,
  q: `API Gateway ve service discovery ne işe yarar? BFF (Backend for Frontend) nedir?`,
  a: `API Gateway tüm istemci trafiğinin tek giriş noktasıdır: routing, kimlik doğrulama/JWT doğrulama, rate limiting, TLS sonlandırma, CORS, request aggregation, loglama. Service discovery, dinamik IP/port'lu servis instance'larının birbirini bulmasını sağlar: client-side (Eureka + Spring Cloud LoadBalancer) veya server-side (Kubernetes Service/DNS, load balancer). BFF, her istemci türü (web, mobil) için ona özel ihtiyaçları birleştiren ince bir gateway katmanıdır.`,
  d: `Kubernetes kullanıyorsan Eureka'ya genelde gerek kalmaz: K8s Service + DNS discovery'yi, Ingress/Gateway API ise dış giriş noktasını sağlar. Gateway'in tek hata noktası ve darboğaz olmaması için yatay ölçeklenmeli; içine iş mantığı konmamalı.`,
  tip: `Next.js route handler'larını BFF olarak kullandıysan bunu bir köprü olarak anlat.`,
  imp: { cur: `Gateway sorumlulukları, Eureka ve self-preservation açıklamaları doğru.`, miss: `Kubernetes ortamında Eureka'nın çoğu zaman gereksiz olduğu ve BFF kavramı eksik.`, better: `Discovery çözümünü platforma göre seç: K8s'te DNS tabanlı, VM tabanlı ortamlarda Eureka/Consul.` },
  rel: ['be-arch-resilience', 'be-ops-nginx', 'be-api-rate-limit'] },

{ id: 'be-arch-resilience', c: 'arch', p: 'P0', s: 1,
  q: `Circuit breaker, retry, timeout, bulkhead ve fallback desenlerini açıkla. Cascading failure nasıl önlenir?`,
  a: `Timeout: sonsuz beklemeyi engeller. Retry: geçici hatalarda sınırlı ve backoff'lu yeniden deneme. Circuit breaker: hata oranı eşiği aşınca devre açılır (OPEN), çağrılar hemen reddedilir/fallback döner; bekleme sonrası HALF_OPEN'da birkaç deneme yapılır, başarılıysa CLOSED'a döner — çöken servise yük bindirmeyi ve thread tükenmesini engeller. Bulkhead: kaynakları (thread/bağlantı) servis bazında ayırarak bir bağımlılığın tüm sistemi kilitlemesini önler. Fallback: cache'ten veri, varsayılan değer veya azaltılmış işlev (graceful degradation).`,
  code: `@CircuitBreaker(name = "recommendation", fallbackMethod = "popularItems")
@Bulkhead(name = "recommendation")
@TimeLimiter(name = "recommendation")
public CompletableFuture<List<Item>> recommend(Long userId) { ... }

private CompletableFuture<List<Item>> popularItems(Long userId, Throwable t) {
  return CompletableFuture.completedFuture(cache.popular());
}`,
  tip: `Hystrix'in maintenance moduna geçtiğini, güncel standardın Resilience4j olduğunu söyle. Desenleri tek tek değil birlikte nasıl katmanlandığını anlat.`,
  rel: ['be-api-retry-timeout', 'be-conc-sync-tools', 'be-arch-fallacies'] },

{ id: 'be-arch-fallacies', c: 'arch', p: 'P2', s: 1,
  q: `Dağıtık sistemlerin 8 yanılgısı (Fallacies of Distributed Computing) nelerdir ve tasarımı nasıl etkiler?`,
  a: `Ağ güvenilirdir; gecikme sıfırdır; bant genişliği sonsuzdur; ağ güvenlidir; topoloji değişmez; tek bir yönetici vardır; taşıma maliyeti sıfırdır; ağ homojendir. Bunları varsaymak timeout'suz çağrılara, sohbetli (chatty) servis iletişimine, şifresiz iç trafiğe, sabit IP'lere ve beklenmeyen bulut maliyetlerine yol açar. Tasarım karşılıkları: timeout/retry/circuit breaker, batching ve coarse-grained API'ler, mTLS, service discovery, gözlemlenebilirlik.`,
  tip: `Her yanılgıya bir karşı önlem eşleyerek anlatmak listeyi ezber olmaktan çıkarır.`,
  rel: ['be-arch-resilience', 'be-arch-monolith-micro'] },

{ id: 'be-arch-scaling', c: 'arch', p: 'P0', s: 1,
  q: `Vertical ve horizontal scaling farkı nedir? Bir uygulamayı yatay ölçeklenebilir yapmak için ne gerekir?`,
  a: `Vertical (scale-up): makineye daha fazla CPU/RAM eklemek — basit, kod değişmez ama donanım sınırı ve tek hata noktası var. Horizontal (scale-out): daha fazla instance eklemek ve load balancer ile dağıtmak — sınırsıza yakın ölçek ve dayanıklılık, ama uygulama stateless olmalı. Gereksinimler: session'ı uygulamadan çıkarmak (JWT veya Redis session), dosyaları lokal diske değil object storage'a yazmak, lokal cache tutarlılığını yönetmek, zamanlanmış işleri tek instance'ta çalıştırmak (dağıtık kilit), idempotent işlemler ve DB'nin de ölçeklenmesi.`,
  d: `- Sticky session stateful uygulamaları ayakta tutar ama node düşünce oturum kaybolur ve yük dengesizleşir.
- Auto scaling: metriğe (CPU, kuyruk uzunluğu, istek sayısı) göre instance sayısını otomatik ayarlar (K8s HPA, AWS ASG).
- Darboğaz genelde DB'ye kayar → read replica, cache, sharding, kuyrukla yük düzleştirme.`,
  tip: `“Uygulama katmanını yatay ölçeklemek kolay, zor olan state'tir (DB)” cümlesi sistem tasarımı olgunluğunu gösterir.`,
  rel: ['be-arch-load-balancer', 'be-arch-replication-sharding', 'be-api-redis'] },

{ id: 'be-arch-load-balancer', c: 'arch', p: 'P1', s: 1,
  q: `Load balancer nasıl çalışır? L4 ve L7 farkı, algoritmalar, health check ve SSL termination.`,
  a: `Load balancer gelen trafiği sağlıklı backend instance'larına dağıtır. L4 (TCP/UDP) IP/port seviyesinde çalışır, hızlıdır ama içeriği görmez; L7 (HTTP) path, header, cookie'ye göre yönlendirebilir (‹/api› → backend, ‹/› → frontend). Algoritmalar: round robin, weighted, least connections, IP hash (yapışkanlık). Health check ile sağlıksız instance'lar havuzdan çıkarılır. SSL termination: TLS LB'de çözülür, arka tarafa HTTP gider (gerekirse yeniden şifrelenir — end-to-end TLS).`,
  tip: `Nginx'i reverse proxy + L7 load balancer olarak kullandığın deneyimi buraya bağla.`,
  rel: ['be-ops-nginx', 'be-ops-health-checks', 'be-arch-scaling'] },

{ id: 'be-arch-replication-sharding', c: 'arch', p: 'P1', s: 1,
  q: `Database replication ve sharding farkı nedir? Hangi problemleri çözer, hangi yeni problemleri getirir?`,
  a: `Replication verinin kopyalarını birden çok node'da tutar: primary-replica modelinde yazmalar primary'ye, okumalar replica'lara gider → okuma ölçeği ve yüksek erişilebilirlik (failover). Asenkron replikasyonda replica lag yüzünden bayat okuma olur. Sharding (yatay bölümleme) veriyi bir anahtara göre (user_id, bölge) farklı node'lara dağıtır → yazma ve depolama ölçeği. Yeni problemler: shard key seçimi (hot shard), shard'lar arası JOIN/transaction yokluğu, yeniden dengeleme (consistent hashing yardımcı olur), operasyonel karmaşıklık.`,
  d: `Partitioning (tek DB içinde tabloyu tarih/aralığa göre bölmek, PostgreSQL declarative partitioning) sharding'den önce denenebilecek daha basit bir adımdır.`,
  tip: `Sharding'i son çare olarak konumla: önce index/sorgu optimizasyonu, cache, read replica, partitioning.`,
  rel: ['be-arch-scaling', 'be-arch-consistency', 'be-data-sql-nosql'] },

{ id: 'be-arch-cqrs', c: 'arch', p: 'P2', s: 0,
  q: `CQRS nedir? Ne zaman kullanmak mantıklıdır?`,
  a: `Command Query Responsibility Segregation: yazma modeli (komutlar, iş kuralları, normalize veri) ile okuma modeli (sorgular için optimize, denormalize projection'lar) ayrılır. Okuma ve yazma yükleri/şekilleri çok farklıysa, karmaşık okuma ekranları veya event sourcing kullanılıyorsa faydalıdır. Ayrı store'lar kullanıldığında okuma modeli eventual consistent olur ve sistem karmaşıklığı artar; basit CRUD'da gereksizdir.`,
  tip: `Hafif bir CQRS örneği: aynı DB'de yazmada entity/JPA, okumada DTO projection veya materialized view kullanmak.`,
  rel: ['be-arch-eda', 'be-data-normalization'] },

{ id: 'be-arch-rest-grpc', c: 'arch', p: 'P2', s: 1,
  q: `REST, gRPC ve Protocol Buffers karşılaştırması: servisler arası iletişimde hangisini seçersin?`,
  a: `REST/JSON: yaygın, insan tarafından okunabilir, tarayıcı ve araç desteği güçlü, HTTP cache uyumlu; ama metin tabanlı, daha büyük payload ve zayıf sözleşme. gRPC: HTTP/2 üzerinde Protobuf ile binary, küçük ve hızlı mesajlar, .proto'dan çok dilli kod üretimi, güçlü tipli sözleşme, streaming (server, client, bidirectional); ama tarayıcıdan doğrudan kullanılamaz (gRPC-Web gerekir) ve debug daha zordur. Dış/public API'lerde REST, yüksek hacimli iç servis iletişiminde gRPC tercih edilir.`,
  tip: `Protobuf'ta alan numaralarının değiştirilmemesi ve silinen alanların ‹reserved› yapılması geriye uyumluluğun temelidir.`,
  rel: ['be-api-rest', 'be-lang-serialization'] },

{ id: 'be-arch-tracing', c: 'arch', p: 'P2', s: 1,
  q: `Distributed tracing nedir? Trace id ve span id nasıl çalışır?`,
  a: `Bir isteğin birden çok servisten geçen yolculuğunu izlemektir. İlk serviste bir trace id üretilir ve HTTP header'ları (W3C ‹traceparent›) veya mesaj header'larıyla sonraki servislere taşınır; her servis/işlem kendi span id'sini oluşturur (parent-child ilişkisiyle). Toplanan span'ler Zipkin/Jaeger/Tempo'da zaman çizelgesi olarak görüntülenir; hangi serviste ne kadar zaman harcandığı ve hatanın nerede çıktığı görülür. Trace id'yi loglara eklemek log-trace korelasyonu sağlar.`,
  tip: `Asenkron sınırlarda (Kafka, @Async) context propagation'ın ayrıca ayarlanması gerektiğini söyle.`,
  rel: ['be-api-observability', 'be-ops-logging'] },

{ id: 'be-arch-system-design', c: 'arch', p: 'P1', s: 0,
  q: `Sistem tasarımı sorusuna nasıl yaklaşırsın? (Örnek: URL kısaltıcı veya sipariş sistemi tasarla)`,
  a: `1) Gereksinimleri netleştir: fonksiyonel (kısalt, yönlendir, istatistik) ve fonksiyonel olmayan (ölçek, latency, erişilebilirlik, tutarlılık). 2) Kaba hesap: günlük istek, okuma/yazma oranı, depolama. 3) API tasarımı. 4) Veri modeli ve DB seçimi. 5) Yüksek seviyeli mimari (LB, uygulama, cache, DB, kuyruk). 6) Darboğazları derinleştir: cache, sharding, ID üretimi, rate limiting. 7) Trade-off'ları ve hata senaryolarını tartış.`,
  d: `**URL kısaltıcı özet:** okuma ağırlıklı (100:1) → yönlendirmede Redis cache; kısa kod için base62 + benzersiz id (DB sequence, Snowflake veya önceden üretilmiş havuz) — hash çakışmasıyla uğraşmaktan kaçınır; 301 vs 302 (analitik için 302); tıklama istatistiklerini asenkron kuyruğa yaz; kötüye kullanıma karşı rate limit.`,
  tip: `Hemen çizime başlama; ilk 5 dakikada soru sorup varsayımlarını yazmak değerlendirmenin büyük kısmıdır.`,
  rel: ['be-arch-scaling', 'be-api-cache-strategies', 'be-arch-cap'] }
);
