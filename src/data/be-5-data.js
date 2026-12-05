/* BACKEND — Database, SQL, Transactions, JPA & Hibernate */
QB.be.qs.push(
{ id: 'be-data-sql-basics', c: 'data', p: 'P0', s: 0,
  q: `Primary key, foreign key, unique constraint ve JOIN türlerini (INNER, LEFT, RIGHT, FULL) açıkla.`,
  a: `Primary key satırı benzersiz tanımlar (NOT NULL + UNIQUE, genelde clustered/index'li). Foreign key başka tablonun anahtarına referans verir ve referans bütünlüğünü korur. Unique constraint bir kolon (veya kombinasyon) için tekrar engeller. INNER JOIN sadece eşleşenleri, LEFT JOIN soldaki tüm satırları (eşleşme yoksa NULL), RIGHT tersini, FULL OUTER her iki taraftakileri getirir.`,
  code: `-- Hiç sipariş vermemiş kullanıcılar (anti-join)
SELECT u.id, u.email
FROM users u
LEFT JOIN orders o ON o.user_id = u.id
WHERE o.id IS NULL;

-- Kullanıcı başına toplam harcama, 1000 üstü
SELECT u.id, SUM(o.total) AS spent
FROM users u JOIN orders o ON o.user_id = u.id
WHERE o.status = 'PAID'
GROUP BY u.id
HAVING SUM(o.total) > 1000
ORDER BY spent DESC;`,
  d: `- ‹WHERE› gruplamadan önce satırları, ‹HAVING› gruplamadan sonra grupları filtreler.
- Mantıksal çalışma sırası: FROM/JOIN → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT.
- Window function'lar (‹ROW_NUMBER() OVER (PARTITION BY ...)›) “kullanıcı başına son sipariş” gibi sorularda sık beklenir.`,
  tip: `Canlı SQL sorusunda ‹LEFT JOIN ... IS NULL› ile anti-join ve ‹GROUP BY/HAVING› en sık istenenlerdir.`,
  rel: ['be-data-index', 'be-data-normalization'] },

{ id: 'be-data-index', c: 'data', p: 'P0', s: 0,
  q: `Index nasıl çalışır? Composite index'te kolon sırası neden önemli? Index'in maliyeti nedir?`,
  a: `Çoğu ilişkisel DB'de index B+Tree'dir: arama O(log n) olur ve aralık sorguları sıralı yapıda verimli çalışır. Composite index ‹(a, b, c)› “leftmost prefix” kuralıyla çalışır: ‹a›, ‹a,b›, ‹a,b,c› filtrelerinde kullanılır; sadece ‹b› ile kullanılamaz. Genelde eşitlik filtreleri önce, aralık/sıralama kolonu sonra konur. Maliyet: her INSERT/UPDATE/DELETE index'leri de günceller, ek disk ve bellek tüketir; düşük seçicilikteki kolonlarda (boolean) faydası azdır.`,
  code: `CREATE INDEX idx_orders_user_status_created
  ON orders (user_id, status, created_at DESC);

-- Bu sorgu index'i tam kullanır:
SELECT * FROM orders
WHERE user_id = 42 AND status = 'PAID'
ORDER BY created_at DESC LIMIT 20;

-- Index'i bozan kalıplar:
WHERE LOWER(email) = '...'      -- fonksiyon: expression index gerekir
WHERE name LIKE '%ali'          -- baştaki wildcard
WHERE user_id::text = '42'      -- tip dönüşümü`,
  d: `- **Covering index:** sorgunun ihtiyaç duyduğu tüm kolonlar index'teyse tabloya gitmeye gerek kalmaz (index-only scan; PostgreSQL ‹INCLUDE›).
- **Clustered vs non-clustered:** MySQL InnoDB'de tablo primary key'e göre fiziksel sıralıdır; PostgreSQL'de heap + ayrı index'ler.
- Foreign key kolonlarına index koymayı unutma (JOIN ve parent silmede tam tarama olur).
- Partial index (PostgreSQL): ‹WHERE deleted_at IS NULL› gibi sadece aktif satırlar için.`,
  sc: `Admin panelinde “son 20 ödenmiş sipariş” listesi yavaştı; ‹EXPLAIN ANALYZE› Seq Scan gösterdi. ‹(status, created_at)› composite index ile sorgu saniyelerden milisaniyelere indi.`,
  tip: `Index sorusunu mutlaka EXPLAIN ile ölçmeye bağla: “Tahmin etmem, execution plan'a bakarım.”`,
  rel: ['be-data-query-optimization', 'be-dsa-trees-graphs'] },

{ id: 'be-data-query-optimization', c: 'data', p: 'P1', s: 0,
  q: `Yavaş bir sorguyu nasıl teşhis ve optimize edersin? Execution plan'da neye bakarsın?`,
  a: `Önce ölç: slow query log / ‹pg_stat_statements› ile en çok zaman harcayan sorguları bul. ‹EXPLAIN (ANALYZE, BUFFERS)› ile planı incele: Seq Scan vs Index Scan, tahmini ve gerçek satır sayısı farkı (istatistikler bayat mı?), pahalı Sort/Hash, nested loop'ta büyük iç tablo. Sonra: uygun index, gereksiz kolonları çekmemek (SELECT * yerine projection), N+1'i kaldırmak, OFFSET yerine keyset pagination, büyük işlemleri batch'lemek ve gerekirse denormalizasyon veya cache.`,
  code: `EXPLAIN (ANALYZE, BUFFERS)
SELECT id, total FROM orders WHERE user_id = 42 ORDER BY created_at DESC LIMIT 20;

-- Hibernate'in ürettiği SQL'i görmek için (dev ortamında):
-- spring.jpa.properties.hibernate.generate_statistics=true
-- logging.level.org.hibernate.SQL=debug`,
  tip: `ORM kullanırken üretilen SQL'i loglayıp sorgu sayısını izlemek (ör. test'te sorgu sayısı assertion'ı) olgun bir pratiktir.`,
  rel: ['be-data-index', 'be-data-n-plus-one', 'be-api-pagination'] },

{ id: 'be-data-normalization', c: 'data', p: 'P1', s: 1,
  q: `Normalizasyon ve denormalizasyon nedir? Ne zaman bilinçli olarak denormalize edersin?`,
  a: `Normalizasyon (1NF, 2NF, 3NF) veriyi tekrarı ve güncelleme anomalilerini önleyecek şekilde tablolara böler; tutarlılık yüksek, ama okumada JOIN gerekir. Denormalizasyon okuma performansı için veriyi kasıtlı tekrarlar (ör. siparişte ürün adı ve o anki fiyatı saklamak, sayaç kolonları, raporlama tabloları); maliyeti güncelleme karmaşıklığı ve tutarsızlık riskidir.`,
  d: `- 1NF: atomik değerler, tekrar eden grup yok. 2NF: composite key'in bir kısmına bağımlı kolon yok. 3NF: anahtar olmayan kolonlar arasında geçişli bağımlılık yok.
- **Haklı denormalizasyon örneği:** sipariş kalemine ‹unit_price› kopyalamak aslında tarihsel doğruluk gereğidir (ürün fiyatı sonradan değişir).
- CQRS'te okuma modeli genelde denormalize edilir.`,
  tip: `“Varsayılanım 3NF; ölçülmüş bir okuma problemi olduğunda ve tutarlılığı nasıl koruyacağımı bildiğimde denormalize ederim.”`,
  rel: ['be-data-sql-nosql', 'be-arch-cqrs'] },

{ id: 'be-data-acid', c: 'data', p: 'P0', s: 1,
  q: `Transaction nedir? ACID'in her harfini örnekle açıkla.`,
  a: `Transaction, birden fazla işlemin tek bir bütün olarak ya tamamen uygulanması ya hiç uygulanmamasıdır. Atomicity: ya hep ya hiç (para transferinde borç ve alacak birlikte). Consistency: işlem sonunda tüm kısıtlar (FK, unique, check) geçerli kalır. Isolation: eşzamanlı transaction'lar birbirinin ara durumunu (seviyeye göre) görmez. Durability: commit edilen veri, sistem çökse bile kalıcıdır (WAL/redo log).`,
  code: `BEGIN;
UPDATE accounts SET balance = balance - 100 WHERE id = 1 AND balance >= 100;
UPDATE accounts SET balance = balance + 100 WHERE id = 2;
COMMIT; -- herhangi biri başarısızsa ROLLBACK`,
  tip: `ACID'deki Consistency ile CAP'teki Consistency'nin farklı kavramlar olduğunu belirtmek (biri kısıtlar, diğeri replikalar arası aynı veri) güçlü bir detaydır.`,
  rel: ['be-data-isolation', 'be-data-transactional', 'be-arch-cap'] },

{ id: 'be-data-isolation', c: 'data', p: 'P0', s: 1,
  q: `Isolation level'ları ve önledikleri problemleri (dirty read, non-repeatable read, phantom read, lost update) açıkla.`,
  a: `READ UNCOMMITTED: dirty read mümkün. READ COMMITTED: sadece commit edilmiş veri okunur, dirty read engellenir (PostgreSQL, Oracle, SQL Server varsayılanı). REPEATABLE READ: aynı satırı tekrar okumak aynı sonucu verir, non-repeatable read engellenir (MySQL InnoDB varsayılanı). SERIALIZABLE: transaction'lar seri çalışmış gibi davranır, phantom read dahil hepsi engellenir ama en yavaş ve serialization hatalarında retry gerektirir.`,
  d: `- **Dirty read:** T1'in commit edilmemiş değişikliğini T2 okur, T1 rollback olur.
- **Non-repeatable read:** T1 aynı satırı iki kez okur, arada T2 güncelleyip commit eder.
- **Phantom read:** T1 aynı aralık sorgusunu tekrarlar, T2'nin eklediği yeni satır görünür.
- **Lost update:** iki transaction aynı değeri okuyup üstüne yazar; biri kaybolur. READ COMMITTED'da olur → optimistic locking (‹@Version›) veya ‹SELECT ... FOR UPDATE› ile çözülür.
- Modern DB'ler MVCC kullanır: okuyucular yazıcıları bloklamaz, her transaction bir snapshot görür. PostgreSQL'in REPEATABLE READ'i aslında snapshot isolation'dır ve phantom'ları da engeller; MySQL'de next-key lock'lar phantom'ları büyük ölçüde engeller.
- Spring: ‹@Transactional(isolation = Isolation.REPEATABLE_READ)›.`,
  tip: `“Varsayılan READ COMMITTED + kritik noktalarda optimistic/pessimistic locking” cevabı çoğu sistem için gerçekçi olandır; her yerde SERIALIZABLE önermek performans bilinçsizliği gibi görünür.`,
  imp: { cur: `Seviyeler ve üç anomali T1/T2 adımlarıyla çok iyi açıklanmış.`,
    miss: `READ COMMITTED sadece “Oracle'ın default'u” diye geçmiş; PostgreSQL ve SQL Server'ın da varsayılanıdır, MySQL InnoDB ise REPEATABLE READ kullanır. En sık yaşanan pratik problem olan **lost update** ve MVCC eksik.`,
    better: `Anomalileri anlattıktan sonra “gerçek projede lost update'i @Version ile çözdük” gibi somut bir örnek ekle.` },
  rel: ['be-data-locking', 'be-data-acid'] },

{ id: 'be-data-locking', c: 'data', p: 'P0', s: 1,
  q: `Optimistic ve pessimistic locking farkı nedir? JPA'da nasıl uygulanır? Hangisini ne zaman seçersin?`,
  a: `Optimistic locking çakışmanın nadir olduğunu varsayar: kilit almaz, satırdaki versiyon kolonu güncellemede kontrol edilir (‹UPDATE ... WHERE id=? AND version=?›); başka biri değiştirdiyse 0 satır etkilenir ve ‹OptimisticLockException› fırlar — uygulama retry eder veya kullanıcıya bildirir. Pessimistic locking satırı okurken kilitler (‹SELECT ... FOR UPDATE›); diğerleri bekler. Düşük çekişmede optimistic, yüksek çekişmeli ve kısa kritik bölgelerde (stok düşme, koltuk rezervasyonu) pessimistic veya atomik SQL tercih edilir.`,
  code: `@Entity class Product {
  @Id Long id;
  int stock;
  @Version Long version;      // optimistic locking
}

@Lock(LockModeType.PESSIMISTIC_WRITE)
@Query("select p from Product p where p.id = :id")
Optional<Product> findForUpdate(Long id);

// Çoğu zaman en iyisi: tek atomik SQL
@Modifying
@Query("update Product p set p.stock = p.stock - :qty where p.id = :id and p.stock >= :qty")
int decreaseStock(Long id, int qty); // 0 dönerse stok yetersiz`,
  d: `- Pessimistic kilitte timeout ver (‹jakarta.persistence.lock.timeout›), yoksa deadlock/uzun beklemeler olur.
- Kuyruk/worker senaryolarında ‹FOR UPDATE SKIP LOCKED› ile işler worker'lar arasında çakışmadan paylaştırılır.
- Dağıtık ortamda (birden fazla servis, farklı DB) Redis tabanlı dağıtık kilit gerekebilir; ama fencing token gibi inceliklere dikkat.`,
  sc: `Flash sale'de aynı ürünü 100 kişi aynı anda alırken read-modify-write (stok oku → kontrol et → yaz) overselling'e yol açar. Atomik ‹UPDATE ... WHERE stock >= qty› tek satırda hem kontrolü hem güncellemeyi yapar.`,
  tip: `Kilit yerine atomik koşullu UPDATE ile çözülebilecek problemleri fark etmek, kıdemli düşünmenin işaretidir.`,
  rel: ['be-data-isolation', 'be-conc-problems', 'be-api-idempotency'] },

{ id: 'be-data-jdbc-orm', c: 'data', p: 'P1', s: 1,
  q: `JDBC, JPA, Hibernate ve Spring Data JPA arasındaki ilişki nedir? ORM'in avantaj ve dezavantajları?`,
  a: `JDBC, Java'nın DB ile konuşmak için düşük seviyeli API'sidir (Connection, PreparedStatement, ResultSet). JPA (Jakarta Persistence) bir ORM spesifikasyonudur (arayüzler + annotation'lar). Hibernate JPA'nın en yaygın implementasyonudur ve ekstra özellikler sunar. Spring Data JPA, JPA'nın üzerine repository soyutlaması (JpaRepository, derived query, paging) ekler. ORM boilerplate'i azaltır, nesne grafiğini yönetir, dirty checking ve cache sağlar; ama N+1, gereksiz veri çekme, karmaşık sorgularda kontrol kaybı ve “sihir” riskleri vardır.`,
  d: `- Karmaşık raporlama sorgularında native SQL, jOOQ veya JdbcTemplate/JdbcClient tercih etmek meşrudur; bir projede ikisi birlikte yaşayabilir.
- ORM olmadan ilişkiler sadece id ile tutulur (‹private Long userId›) ve join'ler elle yazılır; mikroservislerde servisler arası referanslar zaten böyle olmalıdır.
- Stored procedure: DB'ye bağımlılık ve test zorluğu getirir; legacy veya yoğun veri işleme senaryoları dışında iş mantığını uygulamada tutmayı tercih et.`,
  tip: `“ORM'i yazma tarafında ve basit okumalarda, ağır raporlarda native SQL/projection kullanırım” dengeli bir cevaptır.`,
  rel: ['be-data-entity-lifecycle', 'be-data-spring-data'] },

{ id: 'be-data-entity-lifecycle', c: 'data', p: 'P1', s: 1,
  q: `JPA entity lifecycle durumları nelerdir? Persistence context ve dirty checking nasıl çalışır?`,
  a: `Transient: yeni oluşturulmuş, henüz yönetilmiyor. Managed: persistence context (EntityManager/Hibernate Session) tarafından izleniyor. Detached: context kapandı, nesne hâlâ id'ye sahip ama izlenmiyor (‹merge› ile geri bağlanır). Removed: silinmek üzere işaretli. Managed entity'lerde yapılan değişiklikler flush/commit sırasında otomatik olarak UPDATE'e dönüşür (dirty checking); ‹save()› çağırmaya gerek yoktur.`,
  code: `@Transactional
public void rename(Long id, String name) {
  User u = userRepository.findById(id).orElseThrow(); // managed
  u.setName(name);                                     // save() gerekmez
} // commit'te Hibernate snapshot ile karşılaştırır ve UPDATE atar`,
  d: `- Persistence context aynı zamanda **1. seviye cache**'tir: aynı transaction'da aynı id ikinci kez DB'ye gitmez.
- **Flush** SQL'i DB'ye gönderir ama commit etmez; commit transaction'ı kalıcı yapar. JPQL sorgusundan önce otomatik flush olabilir.
- Büyük batch işlemlerde context şişer → belirli aralıklarla ‹flush()› + ‹clear()› yap, ‹hibernate.jdbc.batch_size› ayarla.
- Open Session in View (Boot'ta varsayılan açık, uyarı verir): lazy yüklemeyi view'a kadar uzatır ama bağlantıyı uzun tutar; API'lerde kapatmak (‹spring.jpa.open-in-view=false›) önerilir.`,
  tip: `Dirty checking'i bilmeyen geliştirici gereksiz ‹save› çağırır; bilen “managed entity'de save gereksizdir” der — küçük ama ayırt edici bir detay.`,
  rel: ['be-data-lazy-eager', 'be-data-hibernate-cache', 'be-data-transactional'] },

{ id: 'be-data-relationships', c: 'data', p: 'P1', s: 1,
  q: `JPA ilişkileri (@OneToOne, @OneToMany, @ManyToOne, @ManyToMany) nasıl modellenir? mappedBy ve owning side nedir?`,
  a: `Owning side foreign key'i fiziksel olarak tutan taraftır ve ilişki değişikliklerini DB'ye yansıtan odur (genelde ‹@ManyToOne› tarafı, ‹@JoinColumn› ile). Diğer taraf ‹mappedBy› ile inverse side olur ve sadece okuma/navigasyon sağlar. ‹@ManyToMany› ara tablo (‹@JoinTable›) kullanır; ara tabloda ek alan gerekiyorsa (ör. kayıt tarihi) iki ‹@OneToMany› + ayrı entity ile modellenir.`,
  code: `@Entity class Order {
  @OneToMany(mappedBy = "order", cascade = CascadeType.ALL, orphanRemoval = true)
  private List<OrderItem> items = new ArrayList<>();

  public void addItem(OrderItem i) { items.add(i); i.setOrder(this); } // iki tarafı senkron tut
}
@Entity class OrderItem {
  @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "order_id")
  private Order order; // owning side
}`,
  tip: `Bidirectional ilişkide iki tarafı da güncelleyen helper metot yazmak ve ‹toString/equals›'ta ilişkileri hariç tutmak sonsuz recursion'ı önler.`,
  rel: ['be-data-cascade', 'be-data-lazy-eager'] },

{ id: 'be-data-cascade', c: 'data', p: 'P1', s: 1,
  q: `Cascade türleri ve orphanRemoval nedir? CascadeType.REMOVE neden tehlikeli olabilir?`,
  a: `Cascade, parent üzerindeki bir işlemin (PERSIST, MERGE, REMOVE, REFRESH, DETACH, ALL) ilişkili entity'lere de uygulanmasını sağlar. orphanRemoval, koleksiyondan çıkarılan child'ı DB'den siler. Composition (OrderItem ↔ Order) için ‹ALL + orphanRemoval› uygundur. REMOVE'u ‹@ManyToOne› veya paylaşılan ilişkilerde (ör. Order → Customer) kullanmak parent silinince paylaşılan veriyi de silebilir; ayrıca çok sayıda child'ı tek tek DELETE ile siler.`,
  tip: `Cascade'i sadece aggregate sınırı içinde (DDD) kullanmak iyi bir kural: aggregate root child'larının yaşam döngüsünü yönetir, diğer aggregate'leri değil.`,
  rel: ['be-data-relationships', 'be-arch-ddd', 'be-oop-composition'] },

{ id: 'be-data-lazy-eager', c: 'data', p: 'P0', s: 1,
  q: `Lazy ve Eager fetching farkı nedir? Varsayılanlar nelerdir? LazyInitializationException neden olur ve nasıl çözülür?`,
  a: `Lazy, ilişkiyi ilk erişimde ayrı sorguyla yükler (yerinde proxy durur); Eager, ana entity ile birlikte hemen yükler. JPA varsayılanları: ‹@ManyToOne› ve ‹@OneToOne› EAGER, ‹@OneToMany› ve ‹@ManyToMany› LAZY. Önerilen pratik: tüm ilişkileri LAZY yapıp ihtiyaç olan sorguda JOIN FETCH/EntityGraph/DTO projection ile çekmek. LazyInitializationException, persistence context kapandıktan sonra (transaction dışında, ör. controller'da JSON serileştirirken) lazy proxy'ye erişince olur.`,
  d: `Çözümler (iyiden kötüye):
- İhtiyaç duyulan veriyi sorguda çek: ‹JOIN FETCH›, ‹@EntityGraph› veya doğrudan **DTO projection**.
- Servis metodunu ‹@Transactional› yapıp DTO'ya dönüşümü transaction içinde yap.
- ‹Hibernate.initialize()› ile bilinçli yükleme.
- Open Session in View veya ‹enable_lazy_load_no_trans›: sorunu gizler, N+1 ve uzun bağlantı tutma yaratır — önerilmez.

**Neden proxy?** Kod ‹order.getCustomer().getName()› yazabilmeli; null koysaydı NPE olurdu. Proxy gerçek nesne gibi davranır ve ilk erişimde DB'ye gider.`,
  tip: `“EAGER, N+1'i çözmez; sadece sorguyu başka yere taşır” cümlesi önemli: ‹findAll()›'da EAGER ManyToOne, her satır için ek sorgu üretebilir.`,
  imp: { cur: `Lazy/eager tanımları, varsayılanlar, proxy mantığı ve LazyInitializationException çözümleri doğru.`,
    miss: `Çözüm olarak “metodu @Transactional ile sarmala” öne çıkarılmış ama asıl sorunun entity'yi controller'a taşımak olduğu belirtilmemiş. EAGER'ın N+1'i çözmediği de eksik.`,
    better: `“İlişkileri LAZY tanımlar, her use case için gereken veriyi fetch join veya DTO projection ile tek sorguda çekerim.”` },
  rel: ['be-data-n-plus-one', 'be-data-entity-lifecycle'] },

{ id: 'be-data-n-plus-one', c: 'data', p: 'P0', s: 1,
  q: `N+1 problemi nedir, nasıl tespit edilir ve hangi yöntemlerle çözülür? JOIN FETCH ile @EntityGraph farkı?`,
  a: `1 sorguyla N parent çekilip, her biri için ilişkili veri ayrı sorguyla yüklendiğinde toplam N+1 sorgu oluşur. Tespit: SQL loglama, Hibernate statistics, test'te sorgu sayısı assertion'ı, APM. Çözümler: JPQL ‹JOIN FETCH›, ‹@EntityGraph(attributePaths = ...)›, ‹@BatchSize›/‹hibernate.default_batch_fetch_size› (N sorguyu ‹IN (...)› ile birkaç sorguya indirir), DTO projection. JOIN FETCH sorguyu JPQL'de açıkça yazar; EntityGraph aynı yüklemeyi annotation ile, derived query'lerde de uygular.`,
  code: `// N+1
List<User> users = userRepository.findAll();           // 1 sorgu
users.forEach(u -> u.getOrders().size());             // N sorgu

// Çözüm 1
@Query("select distinct u from User u left join fetch u.orders where u.active = true")
List<User> findActiveWithOrders();

// Çözüm 2
@EntityGraph(attributePaths = "orders")
List<User> findByActiveTrue();

// Çözüm 3 (global): spring.jpa.properties.hibernate.default_batch_fetch_size=100`,
  d: `**Pagination tuzağı:** Collection (‹@OneToMany›) fetch join + ‹Pageable› birlikte kullanılınca Hibernate LIMIT'i SQL'e uygulayamaz, tüm satırları belleğe çekip orada sayfalar (‹HHH90003004› uyarısı). Bu EntityGraph için de geçerlidir. Çözüm: önce id'leri sayfalı çek, sonra o id'ler için fetch join yap; ya da batch fetching kullan.
Ayrıca iki farklı ‹List› koleksiyonunu aynı anda fetch join yapmak ‹MultipleBagFetchException› verir (Set kullan veya ayrı sorgular).`,
  sc: `Sipariş listesi endpoint'i 50 sipariş için 151 sorgu atıyordu (sipariş + müşteri + kalemler). Batch fetch size ve listeleme için DTO projection ile 3 sorguya indi, p95 latency 800ms'den 60ms'e düştü.`,
  tip: `Pagination + collection fetch join tuzağını bilmek, 4 yıllık JPA deneyimini en iyi gösteren detaylardan biridir.`,
  imp: { cur: `Problem tanımı, JOIN FETCH, EntityGraph, DTO projection ve BatchSize çözümleri doğru listelenmiş.`,
    miss: `“@EntityGraph Pageable destekler” ifadesi koleksiyon ilişkilerinde yanıltıcı: collection fetch'te EntityGraph da JOIN FETCH gibi in-memory pagination'a düşer. DTO projection ve BatchSize başlıkları var ama içerikleri boş bırakılmış.`,
    better: `Pagination gerekiyorsa “iki aşamalı sorgu (önce id'ler, sonra fetch)” veya batch fetching öner.` },
  rel: ['be-data-lazy-eager', 'be-data-query-optimization', 'be-spring-dto'] },

{ id: 'be-data-spring-data', c: 'data', p: 'P1', s: 1,
  q: `Spring Data JPA'da derived query, @Query, @Modifying ve projection'lar nasıl kullanılır?`,
  a: `Repository arayüzünde metot isminden sorgu türetilir (‹findByEmailAndActiveTrue›, ‹findTop10ByStatusOrderByCreatedAtDesc›). İsim uzarsa ‹@Query› ile JPQL veya ‹nativeQuery = true› ile SQL yazılır. UPDATE/DELETE sorguları ‹@Modifying› ve transaction gerektirir; bulk sorgu persistence context'i atladığı için ‹clearAutomatically = true› düşünülmeli. Interface veya record/class projection ile sadece gereken kolonlar çekilir. ‹Page›/‹Slice› + ‹Pageable› ile sayfalama yapılır.`,
  code: `interface OrderRepository extends JpaRepository<Order, Long> {
  List<Order> findTop10ByStatusOrderByCreatedAtDesc(OrderStatus status);

  @Query("select o.id as id, o.total as total from Order o where o.customer.id = :cid")
  List<OrderView> findViews(Long cid); // interface projection

  @Modifying(clearAutomatically = true)
  @Query("update Order o set o.status = 'EXPIRED' where o.status = 'CREATED' and o.createdAt < :cutoff")
  int expireOld(Instant cutoff);
}`,
  d: `- ‹Page› ekstra COUNT sorgusu atar; sonsuz scroll'da ‹Slice› yeterlidir.
- ‹save()› yeni entity'de ‹persist›, var olanda ‹merge› çağırır; id'yi elle atadığın entity'de gereksiz SELECT'e yol açabilir (‹Persistable› ile çözülür).
- ‹deleteAll()› önce hepsini yükleyip tek tek siler; toplu silme için ‹@Modifying› sorgusu kullan.`,
  tip: `‹@Modifying› bulk update'in @Version'ı artırmadığını ve entity listener'larını tetiklemediğini bilmek ileri seviye bir detaydır.`,
  rel: ['be-data-n-plus-one', 'be-api-pagination'] },

{ id: 'be-data-transactional', c: 'data', p: 'P0', s: 1,
  q: `@Transactional nasıl çalışır? Propagation seviyelerini (REQUIRED, REQUIRES_NEW, NESTED, NOT_SUPPORTED…) açıkla.`,
  a: `@Transactional, Spring AOP proxy'si üzerinden metodu bir transaction ile sarar: başlatır, metot normal biterse commit, unchecked exception/Error'da rollback eder. Transaction bağlamı thread'e bağlıdır (ThreadLocal). Propagation, transactional bir metot başka bir transactional metodu çağırdığında ne olacağını belirler: REQUIRED (varsayılan; varsa katıl, yoksa başlat), REQUIRES_NEW (mevcut olanı askıya al, bağımsız yeni transaction aç), NESTED (aynı transaction içinde savepoint), SUPPORTS, NOT_SUPPORTED (transaction'sız çalış), MANDATORY (yoksa hata), NEVER (varsa hata).`,
  code: `@Transactional
public void placeOrder(OrderCmd cmd) {
  orderRepo.save(order);
  auditService.log("ORDER_PLACED", order.getId()); // REQUIRES_NEW: sipariş rollback olsa da audit kalır
}

@Service class AuditService {
  @Transactional(propagation = Propagation.REQUIRES_NEW)
  public void log(String type, Long refId) { auditRepo.save(new AuditLog(type, refId)); }
}`,
  d: `- **REQUIRED tuzağı:** İçteki REQUIRED metot exception fırlatıp dışarıda yakalansa bile transaction “rollback-only” işaretlenir; dış metot commit etmeye çalışınca ‹UnexpectedRollbackException› alınır.
- REQUIRES_NEW ikinci bir DB bağlantısı kullanır; yoğun kullanımda connection pool tükenebilir/deadlock olabilir.
- ‹readOnly = true›: Hibernate flush'ı kapatır ve dirty checking snapshot'larını atlar, sürücüye read-only ipucu verir (read replica'ya yönlendirmede de kullanılır). Yazmayı **garanti olarak engellemez**.
- Transaction'ı kısa tut: içinde HTTP çağrısı, dosya işlemi veya mail gönderme yapma; bağlantıyı ve kilitleri uzun süre tutar.
- Auto-commit: @Transactional yoksa her SQL kendi mini transaction'ıdır.`,
  tip: `Bir mülakat klasiği: “@Transactional metot içinde bir ArrayList'e eleman ekledim, rollback olursa liste geri alınır mı?” — Hayır; transaction sadece transaction manager'ın yönettiği kaynakları (DB bağlantısı) geri alır, heap'teki nesneleri değil.`,
  imp: { cur: `Propagation türleri, auto-commit ve “RAM'deki nesneler rollback olmaz” tuzağı çok iyi anlatılmış.`,
    miss: `“readOnly = true veri değiştirme işlemlerini engeller” ifadesi garanti değildir; bu bir optimizasyon ipucudur (Hibernate flush modu, sürücü/DB'ye bağlı). REQUIRED'daki rollback-only tuzağı eksik.`,
    better: `“readOnly performans ipucudur; yazmayı engellemek için ona güvenmem. İçteki hata dış transaction'ı rollback-only yapar.”` },
  rel: ['be-data-transactional-selfinv', 'be-data-transactional-rollback', 'be-spring-aop', 'be-data-isolation'] },

{ id: 'be-data-transactional-selfinv', c: 'data', p: 'P0', s: 1,
  q: `@Transactional neden bazen çalışmaz? Self-invocation problemi nedir ve nasıl çözülür?`,
  a: `@Transactional proxy tabanlıdır; sadece proxy üzerinden gelen dış çağrılar yakalanır. Aynı sınıf içinden ‹this.otherMethod()› çağrısı proxy'yi atlar ve annotation etkisiz kalır (self-invocation). Diğer sebepler: metodun private/final olması, bean'in Spring tarafından yönetilmemesi (‹new› ile oluşturulmuş), checked exception'da rollback beklemek, exception'ı yakalayıp yutmak, yanlış transaction manager, @PostConstruct içinde çağırmak.`,
  code: `@Service
public class UserService {
  public void register(User u) {
    save(u);           // self-invocation: @Transactional ÇALIŞMAZ
  }
  @Transactional
  public void save(User u) { ... }
}
// Çözümler:
// 1) Transactional metodu ayrı bir bean'e taşı (en temiz)
// 2) Dış metodu @Transactional yap
// 3) Kendi proxy'ni enjekte et (@Lazy self) veya TransactionTemplate ile programatik transaction`,
  d: `Spring 6.0+ CGLIB proxy'lerde protected ve package-private metotlarda da @Transactional'ı destekler; ama private metotlar hiçbir zaman proxy'lenemez. ‹AopContext.currentProxy()› çalışır ama kodu Spring'e bağlar ve ‹exposeProxy› ayarı ister — tercih edilmez.`,
  tip: `Bu soruda programatik ‹TransactionTemplate› alternatifini söylemek, transaction sınırını açıkça kontrol etmeyi bildiğini gösterir.`,
  imp: { cur: `Self-invocation açıklaması ve çözümleri doğru.`,
    miss: `“@Transactional sadece public metotlarda çalışır” bilgisi Spring 6 ile güncellendi (CGLIB'de protected/package-private desteklenir). Exception yutma ve checked exception gibi diğer “çalışmama” sebepleri eksik.`,
    better: `Çalışmama sebeplerini liste halinde say ve en temiz çözümü (ayrı bean) öner.` },
  rel: ['be-data-transactional', 'be-oop-dynamic-proxy', 'be-spring-aop'] },

{ id: 'be-data-transactional-rollback', c: 'data', p: 'P1', s: 1,
  q: `@Transactional hangi exception'larda rollback yapar? rollbackFor ve noRollbackFor ne işe yarar?`,
  a: `Varsayılan olarak RuntimeException ve Error'da rollback, checked exception'da commit yapar (EJB geleneğinden gelen bir tercih). ‹rollbackFor = Exception.class› ile checked exception'larda da rollback sağlanır; ‹noRollbackFor› ile belirli runtime exception'larda rollback engellenir. Exception metot içinde yakalanıp yutulursa proxy haberdar olmaz ve commit eder.`,
  code: `@Transactional(rollbackFor = Exception.class)
public void importFile(Path p) throws IOException { ... }

// Manuel rollback işaretleme (exception fırlatmadan)
TransactionAspectSupport.currentTransactionStatus().setRollbackOnly();`,
  tip: `Domain exception'larını RuntimeException'dan türetme alışkanlığının bir sebebinin bu varsayılan davranış olduğunu söyle.`,
  rel: ['be-data-transactional', 'be-lang-exceptions'] },

{ id: 'be-data-hibernate-cache', c: 'data', p: 'P2', s: 1,
  q: `Hibernate 1. ve 2. seviye cache farkı nedir? CacheConcurrencyStrategy ne zaman önemli olur?`,
  a: `1. seviye cache persistence context'e (Session/EntityManager) aittir, her zaman açıktır ve transaction boyunca aynı entity'nin tekrar DB'den okunmasını engeller. 2. seviye cache SessionFactory seviyesindedir, opsiyoneldir (Ehcache, Caffeine, Hazelcast, Infinispan) ve session'lar arası paylaşılır; sık okunan, nadir değişen referans verileri için uygundur. Concurrency stratejisi: READ_ONLY (hiç değişmeyen), NONSTRICT_READ_WRITE (nadiren değişen, kısa tutarsızlık kabul), READ_WRITE (soft lock ile tutarlılık), TRANSACTIONAL (JTA ile tam uyum).`,
  d: `- 2. seviye cache çok instance'lı ortamda dağıtık/invalidation destekli bir sağlayıcı gerektirir; aksi halde node'lar arası bayat veri görülür.
- Query cache ayrıca açılır ve ilgili tablolarda her yazmada invalidate olur; çoğu zaman beklenenden az fayda sağlar.
- Çoğu projede 2. seviye cache yerine servis seviyesinde Spring Cache + Redis daha kontrollü bir çözümdür.`,
  tip: `“2. seviye cache'i ancak ölçülmüş bir okuma problemi varsa ve veri gerçekten nadir değişiyorsa açarım” demek bilinçli bir yaklaşımdır.`,
  rel: ['be-api-cache-strategies', 'be-data-entity-lifecycle'] },

{ id: 'be-data-migration', c: 'data', p: 'P1', s: 0,
  q: `Veritabanı şema değişikliklerini (migration) nasıl yönetirsin? Sıfır kesintili (zero-downtime) bir kolon değişikliği nasıl yapılır?`,
  a: `Flyway veya Liquibase ile versiyonlu, sıralı ve kodla birlikte versiyon kontrolünde tutulan migration script'leri kullanılır; uygulama başlarken veya CI/CD adımında çalışır. Production'da ‹ddl-auto=update› kullanılmaz (öngörülemez, geri alınamaz). Zero-downtime için expand-and-contract (parallel change): önce geriye uyumlu genişletme (yeni kolon ekle, iki kolona da yaz), veriyi backfill et, okumaları yeni kolona taşı, en son eski kolonu kaldır.`,
  code: `-- V12__add_display_name.sql      (expand)
ALTER TABLE users ADD COLUMN display_name VARCHAR(100);
-- uygulama v2: hem name hem display_name'e yazar
-- V13__backfill_display_name.sql
UPDATE users SET display_name = name WHERE display_name IS NULL;
-- uygulama v3: sadece display_name okur/yazar
-- V14__drop_name.sql              (contract)
ALTER TABLE users DROP COLUMN name;`,
  d: `- Büyük tablolarda index oluştururken PostgreSQL ‹CREATE INDEX CONCURRENTLY› kullan (tabloyu kilitlemez; Flyway'de transaction dışında çalışmalı).
- NOT NULL + default eklemek eski sürümlerde tabloyu yeniden yazabilir; sürüm davranışını bil.
- Rollback planı: migration'lar genelde ileri yönlüdür; geri dönüş için yeni bir “düzeltme” migration'ı yazılır.`,
  tip: `Rolling deployment'ta eski ve yeni uygulama sürümü aynı anda aynı şemayla çalışır — migration'ların neden geriye uyumlu olması gerektiğini bu cümleyle açıkla.`,
  rel: ['be-ops-deployment', 'be-data-index'] },

{ id: 'be-data-connection-pool', c: 'data', p: 'P1', s: 0,
  q: `Connection pooling nedir? HikariCP havuz boyutunu nasıl belirlersin?`,
  a: `DB bağlantısı açmak pahalıdır (TCP, TLS, kimlik doğrulama); havuz, bağlantıları önceden açıp yeniden kullandırır. Spring Boot varsayılan olarak HikariCP kullanır (varsayılan maximumPoolSize = 10). Havuz büyüdükçe performans artmaz: DB'nin CPU/disk kapasitesi sınırlıdır ve çok sayıda eşzamanlı bağlantı context switch ve kilit çekişmesi yaratır. Başlangıç formülü ≈ (çekirdek × 2) + etkin disk sayısı, sonra ölçerek ayarla. Toplam bağlantı = instance sayısı × pool size; DB'nin ‹max_connections› sınırını aşmamalı.`,
  d: `- ‹connectionTimeout›: havuzdan bağlantı bekleme süresi; aşılırsa “Connection is not available” hatası → genelde uzun transaction veya sızdırılan bağlantı işaretidir.
- ‹leakDetectionThreshold› ile kapatılmayan bağlantıları tespit et.
- Çok sayıda pod + serverless senaryolarında PgBouncer gibi harici pooler kullanılır.`,
  sc: `Pod sayısını 4'ten 20'ye çıkarınca toplam bağlantı 200'e çıktı ve PostgreSQL ‹too many clients› hatası verdi; havuz boyutunu düşürüp PgBouncer ekleyerek çözüldü.`,
  tip: `“Pool'u büyütmek çoğu zaman çözüm değil; yavaş sorguyu veya uzun transaction'ı bulurum” demek doğru refleksi gösterir.`,
  rel: ['be-conc-concurrency-parallelism', 'be-data-transactional'] },

{ id: 'be-data-sql-nosql', c: 'data', p: 'P1', s: 1,
  q: `SQL ve NoSQL arasında nasıl seçim yaparsın? ACID ve BASE farkı nedir?`,
  a: `SQL (PostgreSQL, MySQL): katı şema, ilişkiler ve JOIN, güçlü ACID transaction'lar — finans, sipariş, stok gibi tutarlılığın kritik olduğu, ilişkisel veriler için. NoSQL (MongoDB doküman, Redis key-value, Cassandra wide-column, Neo4j graph): esnek şema, yatay ölçekleme, belirli erişim desenleri için yüksek performans — log/telemetri, cache, oturum, büyük ölçekli yazma, graph sorguları için. BASE: Basically Available, Soft state, Eventually consistent; dağıtık NoSQL sistemlerin çoğu erişilebilirlik için tutarlılığı gevşetir.`,
  d: `- Ayrım keskin değil: PostgreSQL JSONB ile doküman verisi saklar; MongoDB 4.0+ çok dokümanlı ACID transaction destekler; birçok NoSQL tutarlılık seviyesi ayarlanabilir (Cassandra quorum).
- Asıl soru: **erişim desenleri** ve **tutarlılık gereksinimi** nedir?
- Polyglot persistence: aynı sistemde PostgreSQL (ana veri) + Redis (cache/kuyruk) + Elasticsearch (arama) yaygındır.`,
  tip: `Varsayılan olarak ilişkisel DB ile başlayıp, ölçülmüş bir ihtiyaç doğduğunda özel amaçlı bir store eklemek gerçekçi bir mimari yaklaşımdır.`,
  imp: { cur: `Karşılaştırma tablosu ve ne zaman SQL/NoSQL listesi kapsamlı.`,
    miss: `“Bir DB hem ACID hem BASE olabilir mi?” cevabı CAP üzerinden kurulmuş; ACID işlem garantileri ile CAP'in dağıtık tutarlılığı farklı eksenlerdir. Modern NoSQL'lerin transaction desteği ve PostgreSQL JSONB gibi örtüşmeler eksik.`,
    better: `Seçimi teknoloji etiketinden değil, erişim deseni ve tutarlılık ihtiyacından türet.` },
  rel: ['be-arch-cap', 'be-data-normalization', 'be-api-redis'] }
);
