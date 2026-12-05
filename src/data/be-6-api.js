/* BACKEND — Backend Engineering: HTTP, REST, cache, Redis, kuyruklar, gözlemlenebilirlik */
QB.be.qs.push(
{ id: 'be-api-http', c: 'api', p: 'P0', s: 0,
  q: `Bir HTTP isteğinin yaşam döngüsünü anlat. HTTP/1.1, HTTP/2 ve HTTPS farkları nelerdir?`,
  a: `DNS çözümleme → TCP bağlantısı (3-way handshake) → TLS handshake (HTTPS) → istek (method, path, header, body) → sunucu işleme → yanıt (status, header, body) → bağlantı keep-alive ile yeniden kullanılır. HTTP/1.1 bağlantı başına sıralı istek işler (head-of-line blocking); HTTP/2 tek bağlantı üzerinde multiplexing, header sıkıştırma ve binary framing sağlar; HTTP/3 QUIC (UDP) ile TCP seviyesindeki HOL blocking'i de kaldırır. HTTPS, HTTP'nin TLS ile şifrelenmiş halidir: gizlilik, bütünlük ve sunucu kimliği doğrulaması sağlar.`,
  tip: `Bu soruyu kendi altyapı deneyiminle (DNS kaydı, Nginx, Let's Encrypt sertifikası) bağlamak çok güçlü bir cevap üretir.`,
  rel: ['be-ops-dns-tls', 'be-api-rest'] },

{ id: 'be-api-rest', c: 'api', p: 'P0', s: 1,
  q: `REST nedir? RESTful bir API tasarlarken hangi prensiplere uyarsın?`,
  a: `REST, kaynak (resource) odaklı, HTTP semantiğini kullanan bir mimari stildir: kaynaklar isimle (‹/orders/42›), eylemler HTTP metotlarıyla ifade edilir; istemci-sunucu ayrımı, stateless istekler, cache'lenebilirlik ve tek tip arayüz temel kısıtlardır. Pratikte: çoğul isimler, iç içe kaynaklarda mantıklı derinlik (‹/users/7/orders›), doğru status kodları, tutarlı hata formatı, filtreleme/sıralama/sayfalama için query parametreleri, versiyonlama ve dokümantasyon (OpenAPI).`,
  d: `- URL'de fiil kullanma (‹/createOrder› değil ‹POST /orders›); domain eylemi gerçekten kaynağa sığmıyorsa alt kaynak kullan (‹POST /orders/42/cancel›).
- Stateless: her istek kimlik dahil gerekli tüm bilgiyi taşır → yatay ölçekleme kolaylaşır.
- HATEOAS teoride REST'in parçasıdır ama pratikte nadiren uygulanır; bunu bilmek yeterli.
- Alternatifler: GraphQL (istemci ne istediğini seçer, over/under-fetching çözülür), gRPC (servisler arası, yüksek performans).`,
  tip: `“REST bir protokol değil, mimari stildir” cümlesiyle başla; ardından bir sipariş API'si örneği ver.`,
  rel: ['be-api-methods-idempotency', 'be-api-status-codes', 'be-api-versioning', 'be-arch-rest-grpc'] },

{ id: 'be-api-methods-idempotency', c: 'api', p: 'P0', s: 0,
  q: `HTTP metotlarının farkları nelerdir? Safe ve idempotent ne demek? PUT ile PATCH farkı?`,
  a: `GET (okuma), POST (oluşturma/işlem), PUT (kaynağı tamamen değiştir veya belirli id ile oluştur), PATCH (kısmi güncelleme), DELETE (silme). Safe: sunucu durumunu değiştirmez (GET, HEAD, OPTIONS). Idempotent: aynı istek bir veya N kez gönderilse de sonuç durumu aynıdır (GET, PUT, DELETE idempotent; POST değil; PATCH genelde değil). PUT tüm temsili gönderir (eksik alan = null/silinir), PATCH sadece değişen alanları.`,
  tip: `Idempotency'nin neden önemli olduğunu söyle: ağ hatasında istemci veya proxy isteği tekrar deneyebilir; idempotent olmayan POST çift sipariş/ödeme yaratabilir.`,
  rel: ['be-api-idempotency', 'be-api-rest'] },

{ id: 'be-api-idempotency', c: 'api', p: 'P0', s: 1,
  q: `Ödeme gibi idempotent olmayan bir POST işlemini nasıl idempotent hale getirirsin?`,
  a: `İstemci her mantıksal işlem için benzersiz bir ‹Idempotency-Key› header'ı üretir. Sunucu bu anahtarı (kullanıcı + endpoint kapsamında) unique constraint ile saklar: ilk istekte işlemi yapar ve sonucu anahtarla kaydeder; aynı anahtarla gelen tekrar isteklerde işlemi tekrarlamadan kayıtlı sonucu döner. Eşzamanlı aynı anahtarlı istekler için kilit/“işleniyor” durumu tutulur. Mesaj tüketicilerinde de aynı mantık “processed message id” tablosuyla uygulanır (idempotent consumer).`,
  code: `@PostMapping("/payments")
ResponseEntity<PaymentDto> pay(@RequestHeader("Idempotency-Key") String key, @RequestBody PayRequest req) {
  return idempotencyStore.find(key)
      .map(saved -> ResponseEntity.ok(saved))                 // tekrar: aynı sonucu dön
      .orElseGet(() -> {
        idempotencyStore.reserve(key);                        // INSERT, unique constraint
        PaymentDto result = paymentService.charge(req);
        idempotencyStore.complete(key, result);
        return ResponseEntity.status(201).body(result);
      });
}`,
  d: `Anahtarlara TTL ver (ör. 24 saat). Aynı anahtar farklı body ile gelirse 422/409 döndür. Stripe gibi ödeme API'leri bu deseni kullanır; dış ödeme sağlayıcısına da kendi idempotency anahtarını ilet.`,
  sc: `Mobil istemci zayıf ağda “Öde” isteğinin cevabını alamayıp tekrar gönderdiğinde müşteriden iki kez çekim yapılması — idempotency key bunu engeller.`,
  tip: `“At-least-once teslimat + idempotent işlem = pratikte exactly-once etkisi” cümlesi dağıtık sistemler bilgisini gösterir.`,
  imp: { cur: `Idempotent operation tanımı ve e-posta örneği doğru.`,
    miss: `Kaynakta tanım var ama nasıl uygulanacağı (idempotency key, unique constraint, sonuç saklama) yok.`,
    better: `Tanımı verip hemen bir uygulama deseni anlat.` },
  rel: ['be-api-methods-idempotency', 'be-arch-outbox', 'be-api-message-semantics'] },

{ id: 'be-api-status-codes', c: 'api', p: 'P0', s: 0,
  q: `En sık kullanılan HTTP status kodları ve ne zaman kullanıldıkları nedir?`,
  a: `200 OK, 201 Created (+Location), 204 No Content; 301/302/304 (Not Modified, cache); 400 Bad Request (geçersiz girdi), 401 Unauthorized (kimlik yok/geçersiz), 403 Forbidden (yetki yok), 404 Not Found, 409 Conflict (çakışma, ör. optimistic lock veya duplicate), 422 Unprocessable Entity (anlamsal doğrulama), 429 Too Many Requests (rate limit, Retry-After ile); 500 Internal Server Error, 502 Bad Gateway, 503 Service Unavailable, 504 Gateway Timeout.`,
  tip: `502/503/504 ayrımını Nginx/load balancer deneyiminle açıkla: 502 upstream geçersiz yanıt/kapalı, 503 servis hazır değil, 504 upstream zaman aşımı.`,
  rel: ['be-spring-exception-handling', 'be-api-rate-limit'] },

{ id: 'be-api-versioning', c: 'api', p: 'P1', s: 0,
  q: `API versiyonlama stratejileri nelerdir? Geriye uyumluluğu nasıl korursun?`,
  a: `Seçenekler: URL path (‹/api/v1/orders›, en yaygın ve görünür), header (‹Accept: application/vnd.app.v2+json›), query parametresi. Asıl hedef versiyon sayısını az tutmaktır: alan eklemek geriye uyumludur; alan silmek/yeniden adlandırmak, tip değiştirmek veya zorunlu alan eklemek kırıcıdır. Kırıcı değişiklikte yeni versiyon açılır, eski versiyon deprecation (‹Deprecation›/‹Sunset› header) ve süre ile kaldırılır.`,
  tip: `“Tolerant reader” prensibini ekle: istemciler bilmediği alanları yok saymalı; Jackson'da ‹FAIL_ON_UNKNOWN_PROPERTIES=false›.`,
  rel: ['be-api-rest', 'be-api-openapi'] },

{ id: 'be-api-pagination', c: 'api', p: 'P1', s: 0,
  q: `Offset ve cursor (keyset) pagination farkı nedir? Büyük tablolarda hangisini seçersin?`,
  a: `Offset pagination (‹LIMIT 20 OFFSET 10000›) basittir ve sayfa numarasıyla atlamaya izin verir, ama DB atlanan satırları yine okur — büyük offset'lerde yavaşlar; araya kayıt eklenirse elemanlar kayar/tekrar eder. Cursor/keyset pagination son görülen anahtarı kullanır (‹WHERE (created_at, id) < (?, ?) ORDER BY created_at DESC, id DESC LIMIT 20›); index ile sabit hızda çalışır ve kaymaz, ama rastgele sayfaya atlanamaz.`,
  code: `SELECT id, created_at, total FROM orders
WHERE user_id = :uid AND (created_at, id) < (:lastCreatedAt, :lastId)
ORDER BY created_at DESC, id DESC
LIMIT 20;`,
  tip: `Sonsuz scroll ve feed'lerde cursor, admin tablolarında offset — bağlama göre seçim yap. Sıralamaya tekil bir kolon (id) eklemeyi unutma.`,
  rel: ['be-data-query-optimization', 'be-data-spring-data'] },

{ id: 'be-api-rate-limit', c: 'api', p: 'P1', s: 1,
  q: `Rate limiting neden gerekir? Hangi algoritmalar var ve çok instance'lı bir sistemde nasıl uygularsın?`,
  a: `Rate limiting kötüye kullanımı, brute-force'u, maliyet patlamasını ve tek bir istemcinin sistemi boğmasını engeller. Algoritmalar: fixed window (basit, pencere sınırında patlama), sliding window log/counter (daha adil), token bucket (ortalama hızı sınırlarken kısa patlamalara izin verir), leaky bucket (sabit çıkış hızı). Çok instance'ta sayaç paylaşılmalıdır: Redis (atomik INCR + EXPIRE veya Lua script), API gateway/Nginx (‹limit_req›) veya Bucket4j + Redis. Aşımda 429 ve ‹Retry-After› döner.`,
  code: `-- Redis fixed window (Lua ile atomik)
local current = redis.call('INCR', KEYS[1])
if current == 1 then redis.call('EXPIRE', KEYS[1], ARGV[1]) end
return current
-- key: rate:{userId}:{epochMinute}, limit aşıldıysa 429

# Nginx
limit_req_zone $binary_remote_addr zone=api:10m rate=10r/s;
location /api/ { limit_req zone=api burst=20 nodelay; }`,
  tip: `Limitleri kullanıcı/API key bazında ve endpoint'e göre farklılaştırmak (login'e daha sıkı limit) pratik bir detaydır.`,
  rel: ['be-api-redis', 'be-arch-api-gateway', 'be-ops-nginx'] },

{ id: 'be-api-cache-strategies', c: 'api', p: 'P0', s: 1,
  q: `Cache stratejileri nelerdir (cache-aside, write-through, write-behind)? Cache invalidation ve TTL'yi nasıl yönetirsin?`,
  a: `Cache-aside (lazy loading): uygulama önce cache'e bakar, miss'te DB'den okuyup cache'e yazar; güncellemede DB'yi yazıp cache'i siler — en yaygın desen. Write-through: yazma hem cache'e hem DB'ye senkron yapılır. Write-behind: önce cache'e yazılır, DB'ye asenkron aktarılır (hızlı ama veri kaybı riski). Invalidation: TTL ile zamanla, olay tabanlı (güncellemede ‹@CacheEvict›/delete), versiyonlu anahtarlar. Eviction politikaları: LRU, LFU, FIFO.`,
  code: `@Cacheable(cacheNames = "product", key = "#id")
public ProductDto get(Long id) { return mapper.toDto(repo.findById(id).orElseThrow()); }

@CacheEvict(cacheNames = "product", key = "#cmd.id")
@Transactional
public void update(UpdateProductCmd cmd) { ... }

// spring.cache.type=redis
// spring.cache.redis.time-to-live=10m`,
  d: `**Bilinmesi gereken problemler:**
- **Cache stampede (thundering herd):** popüler anahtarın süresi dolunca binlerce istek aynı anda DB'ye gider → mutex/single-flight, TTL'ye jitter, arka planda yenileme.
- **Cache penetration:** var olmayan anahtarlar için sürekli DB'ye gitmek → null sonuçları kısa TTL ile cache'le veya Bloom filter.
- **Tutarlılık:** “önce DB yaz, sonra cache sil” sırası; yarış durumlarında kısa TTL emniyet ağıdır.
- Çok instance'ta lokal cache (Caffeine) node'lar arası tutarsız olur → paylaşılan Redis veya iki seviyeli cache + invalidation mesajı.
- Spring ‹@Cacheable› proxy tabanlıdır (self-invocation'da çalışmaz) ve ‹@CachePut› her zaman metodu çalıştırıp sonucu cache'e yazar.`,
  sc: `Ürün detay sayfası DB'yi zorluyordu; cache-aside + 10 dk TTL + güncellemede evict ile DB okumaları %90 azaldı.`,
  tip: `“Cache doğruluk kaynağı değil, hızlandırıcıdır” cümlesi ve stampede problemi senior seviyede beklenir.`,
  imp: { cur: `Spring Cache annotation'ları, TTL, eviction politikaları ve dağıtık ortamda Redis gerekliliği doğru.`,
    miss: `Cache-aside/write-through/write-behind desenleri ve stampede/penetration gibi production problemleri eksik. Notta lazy/eager loading cache bağlamında anlatılmış ama desen isimleri geçmiyor.`,
    better: `Deseni adlandır, invalidation stratejini söyle ve en az bir production problemini (stampede) çözümüyle anlat.` },
  rel: ['be-api-redis', 'be-data-hibernate-cache', 'be-dsa-tree-set'] },

{ id: 'be-api-redis', c: 'api', p: 'P0', s: 1,
  q: `Redis nedir ve backend'de hangi amaçlarla kullanılır? Neden bu kadar hızlı? Kalıcılık ve yüksek erişilebilirlik nasıl sağlanır?`,
  a: `Redis, bellek içi (in-memory) key-value veri yapısı sunucusudur: string, hash, list, set, sorted set, stream, bitmap vb. Kullanım alanları: cache, session store, rate limiting sayaçları, dağıtık kilit, leaderboard (sorted set), pub/sub, kuyruk/iş kuyrukları (BullMQ gibi kütüphaneler Redis üzerine kurulu), idempotency anahtarları. Hızı: veri RAM'de, komut yürütme tek thread'li event loop (kilit yok), verimli veri yapıları. Kalıcılık: RDB snapshot ve/veya AOF log. HA: Sentinel (otomatik failover), Cluster (sharding + replikasyon).`,
  d: `- Tek thread olduğu için ‹KEYS *› gibi O(n) komutlar tüm sunucuyu bloklar → ‹SCAN› kullan.
- Atomik işlemler: ‹INCR›, ‹SET key val NX EX 30› (kilit), ‹MULTI/EXEC›, Lua script.
- Bellek dolarsa ‹maxmemory-policy› (allkeys-lru vb.) devreye girer; cache olarak kullanılıyorsa TTL şart.
- Dağıtık kilit için basit ‹SET NX EX› çoğu iş için yeterli; kritik doğruluk gerekiyorsa fencing token veya DB kilidi düşün (Redlock tartışmalıdır).`,
  sc: `Scraping/automation sisteminde Redis'i hem iş kuyruğu (BullMQ) hem de “bu URL son 24 saatte işlendi mi?” kontrolü için (SET + TTL) kullanmak, çöken worker'ların işlerinin tekrar kuyruğa alınması gibi gerçek deneyimler anlatılabilir.`,
  tip: `Redis'i sadece “cache” diye tanımlama; veri yapılarını ve atomik işlemleri örnekle anlat.`,
  imp: { cur: `Notta Redis'in in-memory, tek thread'li yapısı, Sentinel ve Cluster modları doğru verilmiş.`,
    miss: `Kullanım alanlarının çeşitliliği (kilit, rate limit, kuyruk, sorted set) ve kalıcılık (RDB/AOF) eksik; ayrıca Redis 6+ ağ I/O için çoklu thread kullanabilir, komut yürütme ise hâlâ tek thread'dir.`,
    better: `“Komut yürütme tek thread olduğu için her komut atomiktir; bu yüzden sayaç ve kilit için idealdir.”` },
  rel: ['be-api-cache-strategies', 'be-api-rate-limit', 'be-api-background-jobs'] },

{ id: 'be-api-message-broker', c: 'api', p: 'P0', s: 1,
  q: `Message broker nedir, hangi problemleri çözer? Queue (point-to-point) ve topic (pub/sub) farkı nedir?`,
  a: `Message broker servisler arasında asenkron mesajlaşmayı sağlar: üretici mesajı broker'a bırakır, tüketici hazır olduğunda işler. Çözdükleri: zamansal ve konumsal bağımlılığı kaldırma (loose coupling), yük dengeleme ve tampon (trafik patlamalarını emme), dayanıklılık (tüketici kapalıyken mesaj kaybolmaz), bir olayı birden çok tüketiciye yayma. Queue'da her mesajı tek tüketici alır (iş dağıtımı); topic/pub-sub'da her abone mesajın kopyasını alır (olay yayını).`,
  d: `- RabbitMQ: exchange (direct, topic, fanout, headers) → binding/routing key → queue; ack/nack, dead-letter queue.
- Kafka: topic → partition (sıralama partition içinde), consumer group (partition başına bir tüketici), offset'i tüketici yönetir, mesajlar okunduktan sonra da tutulur (retention) → replay mümkün.
- Ne zaman REST, ne zaman mesaj? Cevaba hemen ihtiyaç varsa (sorgu) senkron; “olsa iyi olur, sonra da olabilir” işler (mail, rapor, stok senkronizasyonu) asenkron.`,
  sc: `Sipariş servisi “OrderPlaced” olayını yayınlar; stok, bildirim ve fatura servisleri bağımsız olarak dinler. Bildirim servisi çökse bile sipariş alınmaya devam eder, servis ayağa kalkınca birikmiş mesajları işler.`,
  tip: `Asenkronluğun maliyetini de söyle: eventual consistency, mesaj sıralaması, tekrar teslimat ve debug zorluğu.`,
  rel: ['be-api-kafka-rabbit', 'be-api-message-semantics', 'be-arch-eda'] },

{ id: 'be-api-kafka-rabbit', c: 'api', p: 'P1', s: 1,
  q: `Kafka ile RabbitMQ arasındaki fark nedir? Hangi senaryoda hangisini seçersin?`,
  a: `RabbitMQ klasik bir mesaj kuyruğudur: broker mesajları yönlendirir (zengin routing), tüketici ack verince mesaj silinir; görev dağıtımı, RPC benzeri iş akışları, düşük gecikmeli iş kuyrukları için uygundur. Kafka dağıtık, append-only bir commit log'dur: çok yüksek throughput, partition bazlı sıralama, mesajlar retention süresince saklanır ve tüketiciler offset ile istediği noktadan tekrar okuyabilir; event streaming, event sourcing, log/analitik boru hatları ve birden çok bağımsız tüketici için uygundur.`,
  d: `- Kafka'da sıralama sadece partition içinde garantilidir; aynı siparişin olaylarını sıralı işlemek için ‹orderId›'yi key yap.
- Paralellik = partition sayısı; bir consumer group'ta partition'dan fazla tüketici boşta kalır.
- Kafka 4.0 ile ZooKeeper tamamen kaldırıldı; metadata yönetimi KRaft ile yapılıyor.
- Şema yönetimi: Avro/Protobuf + Schema Registry ile üretici-tüketici sözleşmesi ve geriye uyumluluk.`,
  tip: `“RabbitMQ akıllı broker/basit tüketici, Kafka basit broker/akıllı tüketici” özeti akılda kalıcıdır.`,
  imp: { cur: `Karşılaştırma tablosu, terminoloji ve kullanım senaryoları doğru.`,
    miss: `“Zookeeper Kafka 3.x itibariyle opsiyonel” bilgisi güncellenmeli: Kafka 4.0 (2025) ile ZooKeeper desteği tamamen kaldırıldı. Partition key ile sıralama garantisi açıkça belirtilmemiş.`,
    better: `Sıralama gerektiren olaylarda partition key seçimini örnekle anlat.` },
  rel: ['be-api-message-broker', 'be-api-message-semantics'] },

{ id: 'be-api-message-semantics', c: 'api', p: 'P1', s: 1,
  q: `At-most-once, at-least-once ve exactly-once teslimat nedir? Retry, dead-letter queue ve idempotent consumer nasıl birlikte çalışır?`,
  a: `At-most-once: mesaj kaybolabilir ama tekrar edilmez (ack işlemden önce). At-least-once: kaybolmaz ama tekrar gelebilir (ack işlemden sonra) — en yaygın varsayılan. Exactly-once uçtan uca pahalı ve zordur; pratikte at-least-once + idempotent consumer ile “etkin olarak bir kez” sağlanır. Başarısız mesajlar exponential backoff ile birkaç kez tekrar denenir; hâlâ başarısızsa dead-letter queue'ya taşınır, incelenir ve gerekirse yeniden işlenir (poison message'ın kuyruğu tıkamasını önler).`,
  code: `@KafkaListener(topics = "payment-completed")
@Transactional
public void on(PaymentCompleted evt) {
  if (processedRepo.existsById(evt.eventId())) return;     // idempotent consumer
  orderService.markPaid(evt.orderId());
  processedRepo.save(new ProcessedEvent(evt.eventId()));   // aynı transaction'da
}`,
  tip: `Mesaj sıralaması ve tekrar teslimatın birlikte düşünülmesi gerektiğini söyle: “SHIPPED, PAID'den önce gelirse ne olur?” — durum makinesi ile eski olayları yok say.`,
  rel: ['be-api-idempotency', 'be-arch-outbox', 'be-api-retry-timeout'] },

{ id: 'be-api-retry-timeout', c: 'api', p: 'P0', s: 1,
  q: `Dış servis çağrılarında timeout, retry ve backoff nasıl ayarlanır? Retry ne zaman zarar verir?`,
  a: `Her dış çağrıya connect ve read timeout ver (varsayılan sonsuz bekleme thread'leri tüketir). Sadece geçici hatalarda (timeout, 503, bağlantı hatası) ve idempotent işlemlerde retry yap; 4xx'te retry anlamsızdır. Exponential backoff + jitter kullan ve deneme sayısını sınırla. Retry zarar verir: idempotent olmayan işlemleri tekrarlar, zaten zorlanan servise yük bindirir (retry storm), katmanlar arası çarpan etkisi yaratır (her katman 3 kez denerse 3×3×3=27 istek).`,
  code: `RestClient client = RestClient.builder()
    .requestFactory(ClientHttpRequestFactories.get(ClientHttpRequestFactorySettings.DEFAULTS
        .withConnectTimeout(Duration.ofSeconds(1))
        .withReadTimeout(Duration.ofSeconds(3))))
    .build();

@Retry(name = "partner")                 // Resilience4j
@CircuitBreaker(name = "partner", fallbackMethod = "fallback")
public Quote quote(Req r) { return client.post()...; }

# resilience4j.retry.instances.partner.max-attempts=3
# resilience4j.retry.instances.partner.wait-duration=200ms
# resilience4j.retry.instances.partner.enable-exponential-backoff=true`,
  tip: `Timeout bütçesi kavramını kullan: dış isteğin 2 sn SLA'sı varsa, iç çağrıların timeout'ları + retry'leri bu bütçeyi aşmamalı.`,
  rel: ['be-arch-resilience', 'be-api-idempotency'] },

{ id: 'be-api-background-jobs', c: 'api', p: 'P1', s: 0,
  q: `Uzun süren işleri (rapor, toplu import, scraping) API isteği içinde değil arka planda nasıl çalıştırırsın?`,
  a: `İsteği hemen kabul et (202 Accepted + job id), işi kalıcı bir kuyruğa koy (RabbitMQ, Kafka, Redis tabanlı kuyruk veya DB tablosu), ayrı worker'lar işlesin; istemci durumu polling (‹GET /jobs/{id}›), webhook veya WebSocket/SSE ile takip etsin. İşler idempotent ve yeniden başlatılabilir olmalı; ilerleme ve hata durumu saklanmalı; başarısız işler retry + dead-letter ile yönetilmeli; worker sayısı ve eşzamanlılık sınırlandırılmalı.`,
  sc: `Kakehashi tarzı scraping sisteminde: zamanlanmış görev URL'leri kuyruğa atar, worker'lar browser automation ile işler; worker çökerse iş kilidi süresi dolar ve başka worker işi alır (stalled job recovery), sonuçlar idempotent şekilde upsert edilir.`,
  tip: `Kendi Redis/BullMQ/cron deneyimini Java karşılıklarıyla (Spring Batch, RabbitMQ consumer, ShedLock, Quartz) eşleştirmek fullstack profilini güçlendirir.`,
  rel: ['be-api-message-broker', 'be-spring-scheduling', 'be-api-redis'] },

{ id: 'be-ops-logging', c: 'api', p: 'P1', s: 1,
  q: `Production'da iyi loglama nasıl yapılır? Log seviyeleri, structured logging ve correlation id neden önemli?`,
  a: `SLF4J arayüzü + Logback (Spring Boot varsayılanı) ile log seviyeleri: TRACE, DEBUG (geliştirme), INFO (önemli iş olayları), WARN (beklenmeyen ama tolere edilen), ERROR (müdahale gerektiren). Production'da genelde INFO. Structured (JSON) log, log toplama sistemlerinde (ELK, Loki, CloudWatch) aranabilir alanlar sağlar. Her isteğe bir correlation/trace id verip MDC ile tüm loglara eklemek, dağıtık sistemde bir isteği uçtan uca izlemeyi sağlar. Parola, token, kişisel veri loglanmaz.`,
  code: `log.info("Order placed orderId={} userId={} total={}", order.getId(), userId, total); // parametreli, string birleştirme yok
log.error("Payment failed orderId={}", orderId, ex); // exception son parametre: stack trace basılır

# Spring Boot 3.4+ structured logging
logging.structured.format.console=ecs`,
  tip: `System.out.println kullanmadığını, exception'ı mesajla birlikte (stack trace kaybetmeden) logladığını ve log seviyesini runtime'da Actuator ile değiştirebildiğini söyle.`,
  rel: ['be-api-observability', 'be-spring-filter-interceptor'] },

{ id: 'be-api-observability', c: 'api', p: 'P1', s: 1,
  q: `Monitoring ve observability: metrics, logs ve traces'i nasıl kurarsın? (Actuator, Micrometer, Prometheus, Grafana, tracing)`,
  a: `Üç sütun: metrikler (sayısal zaman serileri: istek sayısı, hata oranı, latency yüzdelikleri, JVM heap/GC, DB pool), loglar (olay detayları), trace'ler (bir isteğin servisler arası yolculuğu, span'ler). Spring Boot: Actuator (‹/actuator/health›, ‹/actuator/prometheus›), Micrometer (metrik soyutlaması) → Prometheus (pull ile toplar) → Grafana (dashboard + alarm). Tracing: Micrometer Tracing + OpenTelemetry → Zipkin/Jaeger/Tempo; trace id loglara da eklenir.`,
  d: `- Alarm için **RED** (Rate, Errors, Duration) servis metrikleri ve **USE** (Utilization, Saturation, Errors) kaynak metrikleri.
- Ortalama değil yüzdelik (p95/p99) latency izle.
- SLI/SLO: “isteklerin %99.9'u 300ms altında” gibi hedefler ve hata bütçesi.`,
  tip: `Spring Boot 3'te Spring Cloud Sleuth'un yerini Micrometer Tracing'in aldığını bilmek güncel olduğunu gösterir.`,
  imp: { cur: `Prometheus/Grafana, Sleuth/Zipkin, ELK açıklamaları doğru.`,
    miss: `Spring Cloud Sleuth Spring Boot 3 ile desteklenmiyor; yerini Micrometer Tracing (OpenTelemetry/Brave köprüsü) aldı. Üç sütun bakışı ve hangi metriklerin alarm üretmesi gerektiği eksik.`,
    better: `“Boot 3'te Micrometer Observation API ile tek instrumentation'dan hem metrik hem trace üretiyoruz.”` },
  rel: ['be-ops-logging', 'be-ops-health-checks', 'be-arch-tracing'] },

{ id: 'be-api-openapi', c: 'api', p: 'P2', s: 1,
  q: `OpenAPI (Swagger) ile API dokümantasyonu nasıl yapılır? Contract-first ve code-first farkı nedir?`,
  a: `OpenAPI, REST API'yi makine tarafından okunabilir şekilde tanımlayan spesifikasyondur; Swagger UI ile interaktif dokümantasyon, client/server kod üretimi ve contract testleri sağlar. Spring'de springdoc-openapi koddan (annotation'lar: ‹@Operation›, ‹@ApiResponse›, ‹@Parameter›, ‹@Schema›) spec üretir — code-first. Contract-first'te önce YAML spec yazılır, ekipler (frontend/backend/mobil) onun üzerinde anlaşır, kod spec'ten üretilir.`,
  tip: `Frontend ile çalışırken OpenAPI'den TypeScript tipleri/istemcisi üretmek (openapi-typescript, orval) fullstack bir köprüdür.`,
  rel: ['be-api-versioning', 'be-api-rest'] },

{ id: 'be-api-batching', c: 'api', p: 'P2', s: 1,
  q: `Request batching nedir? Hem istemci hem sunucu tarafında ne zaman faydalıdır?`,
  a: `Çok sayıda küçük isteği tek bir istekte birleştirerek ağ round-trip, bağlantı ve kimlik doğrulama maliyetini azaltmaktır. İstemci tarafında: bir ekran için 4 ayrı çağrı yerine bir aggregate endpoint (BFF) veya batch endpoint. Sunucu tarafında: N tekil DB sorgusu yerine ‹WHERE id IN (...)›, JDBC batch insert, mesajları toplu işleme. Trade-off: hata yönetimi karmaşıklaşır (kısmi başarı), tek istek büyür ve gecikmesi en yavaş parçaya bağlı olur.`,
  code: `// Hibernate batch insert
spring.jpa.properties.hibernate.jdbc.batch_size=50
spring.jpa.properties.hibernate.order_inserts=true
// Not: IDENTITY id stratejisi insert batching'i devre dışı bırakır -> SEQUENCE kullan`,
  tip: `“IDENTITY ile Hibernate insert batching yapamaz” detayı JPA deneyimini gösteren güzel bir ek bilgidir.`,
  rel: ['be-data-n-plus-one', 'be-arch-api-gateway'] }
);
