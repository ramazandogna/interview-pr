/* BACKEND — OOP, SOLID, Design Patterns, Collections & Algoritmalar */
QB.be.qs.push(
/* ---------------- OOP ---------------- */
{ id: 'be-oop-pillars', c: 'oop', p: 'P0', s: 1,
  q: `OOP'nin 4 temel prensibini gerçek bir backend örneğiyle açıkla.`,
  a: `Encapsulation: state'i gizleyip sadece anlamlı davranışları açmak. Inheritance: “is-a” ilişkisiyle ortak davranışı yeniden kullanmak. Polymorphism: aynı arayüz üzerinden farklı implementasyonların çalışması. Abstraction: “ne yapıldığını” gösterip “nasıl yapıldığını” gizlemek.`,
  d: `Tek bir ödeme örneğiyle dört prensip:
- **Abstraction:** ‹PaymentProvider› arayüzü sadece ‹charge(amount)› sunar.
- **Polymorphism:** ‹StripeProvider›, ‹IyzicoProvider› farklı implementasyonlar; servis hangisinin geldiğini bilmez.
- **Encapsulation:** ‹Order› sınıfı ‹status› alanını public setter ile açmaz; ‹order.markPaid()› gibi iş kuralını kontrol eden metot sunar.
- **Inheritance:** ‹AbstractAuditableEntity› (createdAt, updatedAt) tüm entity'lere miras verilir.

Ek kavramlar: **inner class türleri** (static nested, inner, local, anonymous), ‹this›/‹super›, constructor zinciri, ‹instanceof›.`,
  code: `public class Order {
  private OrderStatus status = OrderStatus.CREATED;
  public void markPaid() {             // encapsulation: kural sınıfın içinde
    if (status != OrderStatus.CREATED) throw new IllegalStateException("Order already processed");
    status = OrderStatus.PAID;
  }
}`,
  tip: `“Getter/setter yazmak encapsulation değildir” cümlesi güçlü bir mesajdır: encapsulation, invariant'ları korumaktır.`,
  imp: { cur: `Tanımlar doğru.`,
    miss: `Encapsulation “private alan + getter/setter” olarak tanımlanmış; bu eksik bir tanım. Her alana setter açmak encapsulation'ı fiilen bozar.`,
    better: `“Encapsulation, nesnenin iç durumunu dışarıdan tutarsız hale getirilemeyecek şekilde korumaktır; dışarıya veri değil davranış açarım.”` },
  rel: ['be-oop-overload-override', 'be-oop-abstract-interface', 'be-oop-composition'] },

{ id: 'be-oop-overload-override', c: 'oop', p: 'P0', s: 1,
  q: `Method overloading ve overriding farkı nedir? Compile-time ve runtime polymorphism'i açıkla.`,
  a: `Overloading: aynı isim, farklı parametre listesi; hangi metodun çağrılacağı derleme zamanında belirlenir (static binding). Overriding: alt sınıf üst sınıfın metodunu aynı imzayla yeniden tanımlar; hangi implementasyonun çalışacağı runtime'da nesnenin gerçek tipine göre belirlenir (dynamic dispatch).`,
  code: `Animal a = new Cat();
a.makeSound(); // runtime'da Cat.makeSound() çalışır

// Static metot override edilemez -> method hiding
class Parent { static String who() { return "parent"; } }
class Child extends Parent { static String who() { return "child"; } }
Parent p = new Child();
p.who(); // "parent" — referans tipine göre (compile-time)`,
  d: `Override kuralları: erişim belirleyici daraltılamaz, checked exception genişletilemez, dönüş tipi covariant olabilir, ‹@Override› ile derleyici kontrolü alınır. private/static/final metotlar override edilemez.`,
  tip: `Static metotların override edilemediğini ve buna “hiding” dendiğini söylemek detaya hakimiyet gösterir.`,
  rel: ['be-oop-pillars'] },

{ id: 'be-oop-abstract-interface', c: 'oop', p: 'P0', s: 1,
  q: `Abstract class ile interface arasındaki fark nedir? Java 8 sonrası hangisini ne zaman seçersin?`,
  a: `Abstract class state (instance alanları), constructor ve her türlü erişim belirleyicili metot içerebilir; tek kalıtım vardır. Interface state tutmaz (sadece public static final sabitler), bir sınıf birden fazla interface implement edebilir; Java 8+ default/static, Java 9+ private metot içerebilir. Sözleşme/yetenek tanımlamak için interface; ortak state ve iskelet davranış paylaşan yakın akraba sınıflar için abstract class seçilir.`,
  d: `- Interface = “ne yapabilir” (capability: ‹Comparable›, ‹PaymentProvider›). Abstract class = “ne olduğu” + ortak kod (‹AbstractAuditableEntity›, Template Method).
- Default metotlar, mevcut implementasyonları kırmadan interface'e yeni metot eklemek (ör. ‹Collection.stream()›) için geldi; “çoklu kalıtım” için değil.
- İki interface aynı default metodu tanımlarsa sınıf onu override etmek zorundadır (diamond problemi).`,
  tip: `Spring'de servisleri interface arkasına koymanın gerekçesini sorgula: tek implementasyon varsa interface zorunlu değil (CGLIB proxy sınıfla da çalışır); birden fazla strateji varsa anlamlı.`,
  rel: ['be-oop-solid', 'be-oop-patterns-behavioral'] },

{ id: 'be-oop-composition', c: 'oop', p: 'P1', s: 1,
  q: `Composition, aggregation, association ve inheritance arasındaki fark nedir? Neden “composition over inheritance” denir?`,
  a: `Association iki sınıf arasındaki genel ilişkidir. Aggregation zayıf “has-a”: parça bütünden bağımsız yaşar (Takım–Oyuncu). Composition güçlü “has-a”: parçanın yaşam döngüsü bütüne bağlıdır (Sipariş–SiparişKalemi). Inheritance “is-a”dır. Composition tercih edilir çünkü inheritance üst sınıfa sıkı bağlılık yaratır (fragile base class), runtime'da değiştirilemez ve LSP ihlallerine açıktır; composition ise davranışı runtime'da değiştirmeye ve test etmeye uygundur.`,
  tip: `JPA bağlantısı: composition ilişkisini ‹cascade = ALL, orphanRemoval = true› ile modelleriz (OrderItem, Order olmadan yaşamaz).`,
  rel: ['be-oop-cohesion-coupling', 'be-data-cascade'] },

{ id: 'be-oop-cohesion-coupling', c: 'oop', p: 'P1', s: 1,
  q: `High cohesion ve loose coupling ne demektir? Separation of Concerns ve cross-cutting concern kavramlarıyla ilişkisi nedir?`,
  a: `Cohesion, bir modülün içindekilerin tek bir amaca ne kadar odaklandığıdır (yüksek olmalı). Coupling, modüllerin birbirine ne kadar bağımlı olduğudur (düşük olmalı). Separation of Concerns, farklı sorumlulukları farklı modüllere ayırmaktır. Logging, security, transaction gibi birçok katmana yayılan işler cross-cutting concern'dür ve AOP ile iş kodundan ayrılır.`,
  d: `Loose coupling'i sağlamanın yolları: arayüzlere bağımlılık (DIP), dependency injection, event/mesaj tabanlı iletişim, DTO ile katman ayrımı. Ölçüt: “Bu sınıfı değiştirdiğimde kaç başka sınıf değişmek zorunda?”`,
  tip: `Bunu kendi projenle örnekle: “Bildirim gönderimini sipariş servisinden ayırıp event ile tetikledik; sipariş servisi artık mail altyapısını bilmiyor.”`,
  rel: ['be-oop-solid', 'be-spring-aop'] },

{ id: 'be-oop-solid', c: 'oop', p: 'P0', s: 1,
  q: `SOLID prensiplerini birer gerçek örnekle açıkla.`,
  a: `S — Single Responsibility: bir sınıfın değişmek için tek sebebi olmalı. O — Open/Closed: genişlemeye açık, değişime kapalı. L — Liskov: alt tip, üst tipin yerine davranışı bozmadan geçebilmeli. I — Interface Segregation: istemciler kullanmadığı metotlara bağımlı olmamalı. D — Dependency Inversion: üst seviye modüller somut sınıflara değil soyutlamalara bağımlı olmalı.`,
  d: `- **SRP:** ‹OrderService› hem sipariş hem PDF fatura hem mail üretiyorsa üç değişim sebebi var → ‹InvoiceGenerator›, ‹NotificationService›'e ayır.
- **OCP:** Yeni ödeme yöntemi eklemek için ‹if (type == STRIPE)› zincirine dokunmak yerine yeni bir ‹PaymentProvider› bean'i eklemek.
- **LSP:** ‹Square extends Rectangle› klasik ihlal; Java'da ‹Collections.unmodifiableList›'in ‹add›'de exception fırlatması da List sözleşmesi açısından tartışmalı bir örnektir.
- **ISP:** Tek dev ‹UserRepositoryOps› yerine ‹UserReader›, ‹UserWriter›.
- **DIP:** Servis ‹JpaUserRepository›'ye değil ‹UserRepository› soyutlamasına bağlı; Spring DI bunu enjekte eder. DIP (prensip) ≠ DI (teknik) ≠ IoC (genel kavram).`,
  code: `// OCP + DIP: Spring tüm PaymentProvider bean'lerini enjekte eder
@Service
class PaymentService {
  private final Map<String, PaymentProvider> providers;
  PaymentService(List<PaymentProvider> list) {
    this.providers = list.stream().collect(toMap(PaymentProvider::code, p -> p));
  }
  void pay(String method, Money amount) { providers.get(method).charge(amount); }
}`,
  tip: `SOLID'i ezber tanımlarla değil, “bir değişiklik geldiğinde kodun nasıl tepki verdiği” üzerinden anlat. Aşırı soyutlamanın da (YAGNI) bir maliyet olduğunu ekle.`,
  imp: { cur: `Tanımlar ve İngilizce özetler doğru.`,
    miss: `Örnekler soyut kalmış; LSP için “kuş-penguen” örneği verilmiş ama çözümü (uçabilen/uçamayan ayrı arayüzler) söylenmemiş. DIP, DI ve IoC arasındaki fark belirtilmemiş.`,
    better: `Her prensip için bir kod/proje örneği ver ve DIP'in prensip, DI'ın onu uygulayan teknik olduğunu söyle.` },
  rel: ['be-spring-di', 'be-oop-patterns-behavioral', 'be-oop-cohesion-coupling'] },

{ id: 'be-oop-patterns-creational', c: 'oop', p: 'P1', s: 1,
  q: `Creational pattern'ler: Singleton, Factory Method, Abstract Factory, Builder ve Prototype'ı nerede kullanırsın?`,
  a: `Singleton: tek instance (Spring bean'leri varsayılan olarak container başına singleton). Factory Method: nesne üretimini alt sınıfa/metoda devretmek (‹LoggerFactory.getLogger›). Abstract Factory: birbiriyle ilişkili nesne ailelerini üretmek. Builder: çok parametreli/opsiyonel alanlı nesneyi okunur şekilde kurmak (telescoping constructor'a çözüm; Lombok ‹@Builder›). Prototype: pahalı nesneyi kopyalayarak üretmek (clone, copy constructor).`,
  code: `// Thread-safe, lazy Singleton: Holder idiom
public final class Config {
  private Config() {}
  private static class Holder { static final Config INSTANCE = new Config(); }
  public static Config get() { return Holder.INSTANCE; }
}
// En basit güvenli yol: enum singleton
public enum IdGenerator { INSTANCE; public long next() { ... } }

Order order = Order.builder().customerId(42L).currency("JPY").build();`,
  d: `- **Klasik singleton sorunları:** global state, test etmesi zor, double-checked locking'de ‹volatile› unutulursa yarım kurulmuş nesne görülebilir. Spring'de kendi singleton'ını yazmak yerine bean scope'una güven.
- **Spring singleton ≠ GoF singleton:** Spring'de “ApplicationContext başına bir instance”; aynı sınıftan farklı isimlerle birden çok bean tanımlanabilir.
- **Shallow vs deep copy:** ‹Object.clone()› shallow copy yapar; iç içe mutable alanlar paylaşılır. Copy constructor veya serileştirme ile deep copy tercih edilir; ‹Cloneable› tasarımı kusurlu kabul edilir.`,
  tip: `Singleton bean'lerin stateless olması gerektiğini, içine request'e özel mutable alan koymanın concurrency hatası olduğunu söyle.`,
  imp: { cur: `Pattern tanımları ve Java/Spring örnekleri iyi.`,
    miss: `“Singleton GC tarafından temizlenmez” ifadesi yanıltıcı: özel bir durum yoktur; static alan üzerinden erişilebilir kaldığı için toplanmaz. Thread-safe singleton implementasyonu ve Spring singleton farkı eksik.`,
    better: `Holder idiom veya enum singleton örneği ver, Spring scope'u ile GoF singleton farkını açıkla.` },
  rel: ['be-spring-bean-scope', 'be-oop-patterns-structural'] },

{ id: 'be-oop-patterns-structural', c: 'oop', p: 'P1', s: 1,
  q: `Structural pattern'ler: Adapter, Decorator, Facade, Proxy, Composite ve Bridge farkları nelerdir?`,
  a: `Adapter: uyumsuz bir arayüzü beklenen arayüze çevirir (dış SDK'yı kendi portuna uydurmak). Decorator: aynı arayüzü koruyarak nesneyi sarıp davranış ekler (BufferedReader). Facade: karmaşık alt sistemi tek sade arayüzün arkasına gizler. Proxy: aynı arayüzle erişimi kontrol eder (lazy load, transaction, security — Spring AOP). Composite: parça-bütün ağaç yapısını tek tip işler. Bridge: soyutlama ile implementasyonu ayırıp bağımsız evrilmelerini sağlar (SLF4J ↔ Logback).`,
  d: `**Decorator vs Proxy** sık karıştırılır: ikisi de sarmalar. Decorator'da amaç **davranış eklemek** (genelde istemci zinciri kendisi kurar), Proxy'de amaç **erişimi kontrol etmek** (istemci proxy olduğunu bilmez, framework yaratır).
**Adapter vs Facade:** Adapter tek bir arayüzü çevirir; Facade birden çok sınıfı sadeleştirir.`,
  code: `// Adapter: dış kargo SDK'sını kendi portumuza uydur
class YamatoShippingAdapter implements ShippingPort {
  private final YamatoClient client;
  public TrackingNo ship(Parcel p) {
    var res = client.createShipment(p.toYamatoRequest());
    return new TrackingNo(res.getSlipNumber());
  }
}`,
  tip: `Hexagonal mimarideki “adapter” kavramının bu pattern'den geldiğini söylemek bağlantı kurma becerisi gösterir.`,
  rel: ['be-oop-dynamic-proxy', 'be-arch-clean-hexagonal'] },

{ id: 'be-oop-patterns-behavioral', c: 'oop', p: 'P1', s: 1,
  q: `Behavioral pattern'ler: Strategy, Observer, Template Method, Chain of Responsibility, Command, State. Hangilerini kullandın?`,
  a: `Strategy: algoritmayı arayüz arkasında değiştirilebilir kılar (ödeme/fiyatlandırma). Observer: bir olay olduğunda abonelere haber verir (Spring ‹@EventListener›). Template Method: algoritma iskeletini üst sınıfta sabitleyip adımları alt sınıflara bırakır (JdbcTemplate callback'leri). Chain of Responsibility: isteği zincir halinde işleyiciler arasında geçirir (Servlet Filter, Spring Security filter chain). Command: isteği nesne olarak paketler (kuyruk, undo, job). State: duruma göre davranış değiştirir (sipariş durum makinesi).`,
  d: `Diğerleri: **Mediator** (merkezi koordinasyon, orchestrator), **Iterator** (koleksiyon gezinme), **Visitor** (yapıyı değiştirmeden yeni işlem ekleme; AST, export), **Memento** (durum snapshot'ı, undo).`,
  code: `// Observer: Spring event ile servisleri gevşek bağla
public record OrderPlaced(Long orderId) {}

@Service class OrderService {
  private final ApplicationEventPublisher events;
  @Transactional public void place(Order o) { repo.save(o); events.publishEvent(new OrderPlaced(o.getId())); }
}
@Component class MailListener {
  @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
  public void on(OrderPlaced e) { mailService.sendConfirmation(e.orderId()); }
}`,
  sc: `‹@TransactionalEventListener(AFTER_COMMIT)› kullanmak, transaction rollback olduğunda yine de “sipariş alındı” maili gitmesini engeller — gerçek projede sık yaşanan bir hata.`,
  tip: `Pattern isimlerini değil, hangi problemi çözdüğünü anlat; “if/else zinciri büyüyordu, Strategy'ye çevirdim” gibi.`,
  rel: ['be-oop-solid', 'be-arch-eda'] },

{ id: 'be-oop-dynamic-proxy', c: 'oop', p: 'P1', s: 1,
  q: `Java Dynamic Proxy ile CGLIB proxy arasındaki fark nedir? Spring hangisini ne zaman kullanır?`,
  a: `JDK Dynamic Proxy (‹Proxy.newProxyInstance› + ‹InvocationHandler›) runtime'da sadece interface'leri implement eden proxy üretir. CGLIB/ByteBuddy hedef sınıfın alt sınıfını üreterek interface olmadan da proxy yapar; final sınıf/metotları proxy'leyemez. Spring Boot 2'den beri varsayılan ‹proxyTargetClass=true› yani CGLIB'dir.`,
  code: `PaymentService proxy = (PaymentService) Proxy.newProxyInstance(
    target.getClass().getClassLoader(),
    new Class<?>[]{PaymentService.class},
    (p, method, args) -> {
      long t0 = System.nanoTime();
      try { return method.invoke(target, args); }
      finally { log.info("{} took {} µs", method.getName(), (System.nanoTime() - t0) / 1000); }
    });`,
  d: `**Proxy'nin sonuçları:** sadece proxy üzerinden gelen çağrılar yakalanır → self-invocation'da ‹@Transactional›/‹@Async›/‹@Cacheable› çalışmaz; final metotlar CGLIB'de yakalanmaz; private metotlar proxy'lenemez.`,
  tip: `Bu soruyu mutlaka @Transactional self-invocation problemine bağla; mülakatçı genelde oraya gitmek ister.`,
  rel: ['be-spring-aop', 'be-data-transactional-selfinv'] },

/* ---------------- DSA ---------------- */
{ id: 'be-dsa-bigo', c: 'dsa', p: 'P0', s: 1,
  q: `Big-O nedir? Java koleksiyonlarının temel operasyon karmaşıklıklarını söyle. Amortized O(1) ne demek?`,
  a: `Big-O, girdi büyüdükçe algoritmanın zaman/bellek ihtiyacının üst sınırdaki büyüme hızıdır. ArrayList: get O(1), sona ekleme amortized O(1), araya ekleme/silme O(n). LinkedList: baş/son ekleme-silme O(1), index erişim O(n). HashMap/HashSet: ortalama O(1), kötü durumda O(log n) (treeify) veya O(n). TreeMap/TreeSet: O(log n). PriorityQueue: offer/poll O(log n), peek O(1). Amortized O(1): ara sıra pahalı bir işlem (dizi büyütme O(n)) olsa da uzun vadede işlem başı maliyet sabittir.`,
  d: `- Yaygın sınıflar: O(1) < O(log n) < O(n) < O(n log n) < O(n²) < O(2ⁿ).
- **Space complexity**'yi de söyle: recursion stack'i de bellektir.
- Pratik: n=10⁶ için O(n²) ≈ 10¹² işlem → kabul edilemez; O(n log n) ≈ 2×10⁷ → rahat.`,
  tip: `Kodlama sorusunda çözümü verdikten sonra karmaşıklığı sormadan söylemek, iyi adayların ortak alışkanlığıdır.`,
  imp: { cur: `Tablo doğru.`,
    miss: `Kaynak tabloda LinkedList “Silme O(1)” denmiş: bu sadece baş/son veya elinde node (iterator) varsa geçerlidir; belirli bir değeri silmek için önce O(n) arama gerekir. HashMap için de kötü durum karmaşıklığı tabloda yok.`,
    better: `Operasyonları “ortalama / en kötü” diye ayırarak söyle.` },
  rel: ['be-dsa-list', 'be-dsa-hashmap'] },

{ id: 'be-dsa-list', c: 'dsa', p: 'P0', s: 1,
  q: `ArrayList ve LinkedList farkı nedir? Pratikte neden neredeyse hep ArrayList kullanılır?`,
  a: `ArrayList Object[] dizisi üzerine kuruludur: index erişimi O(1), dolunca ~1.5 kat büyür (kopya maliyeti), araya ekleme kaydırma ister. LinkedList çift yönlü bağlı listedir: her eleman ayrı Node nesnesi, index erişimi O(n), baş/son işlemleri O(1). Pratikte ArrayList, CPU cache locality ve daha az nesne/GC baskısı sayesinde çoğu senaryoda LinkedList'ten hızlıdır; kuyruk/stack için de ArrayDeque daha iyidir.`,
  d: `- ArrayList varsayılan kapasite 10'dur ama dizi **ilk ‹add›'de** oluşturulur (lazy). Boyut biliniyorsa ‹new ArrayList<>(n)› ile kopyaları önle.
- Iterator ile gezerken listeyi değiştirmek ‹ConcurrentModificationException› verir (fail-fast); ‹iterator.remove()› veya ‹removeIf› kullan.
- ‹List.of()› değiştirilemez; ‹Arrays.asList()› sabit boyutlu (set yapılabilir, add yapılamaz).`,
  tip: `“LinkedList'i production kodunda neredeyse hiç kullanmadım; ArrayDeque daha iyi” demek gerçekçi ve doğru bir cevaptır.`,
  rel: ['be-dsa-bigo', 'be-dsa-queue-deque'] },

{ id: 'be-dsa-hashmap', c: 'dsa', p: 'P0', s: 1,
  q: `HashMap içeride nasıl çalışır? Collision, treeify, load factor ve rehashing'i anlat.`,
  a: `HashMap bir Node dizisi (bucket'lar) tutar. ‹put›'ta key'in ‹hashCode()›'u alınır, üst bitler karıştırılır ve ‹(n-1) & hash› ile index bulunur. Bucket boşsa node eklenir; doluysa ‹equals› ile aynı key aranır, varsa değer güncellenir, yoksa zincire eklenir (collision). Java 8+ bir bucket'taki eleman sayısı 8'i geçer ve tablo en az 64 ise zincir Red-Black Tree'ye dönüşür (O(n) → O(log n)); 6'ya düşünce listeye geri döner. Doluluk load factor'ü (0.75) aşınca kapasite 2 katına çıkar ve elemanlar yeniden dağıtılır (rehash).`,
  d: `- Varsayılan kapasite 16; kapasite hep 2'nin kuvveti (mod yerine bitwise AND için).
- Rehash'te Java 8 her elemanı yeniden hash'lemez; bir bit'e bakarak elemanın aynı index'te mi yoksa ‹index + oldCap›'te mi kalacağına karar verir.
- ‹null› key'e izin verir (index 0); ‹Hashtable› ve ‹ConcurrentHashMap› vermez.
- Thread-safe değildir; eşzamanlı yazma veri kaybı ve tutarsızlık yaratır (Java 7'de resize sırasında sonsuz döngü bile mümkündü).
- **Mutable key tehlikesi:** key nesnesi eklendikten sonra hashCode'u değişirse eleman bir daha bulunamaz.`,
  code: `// Beklenen eleman sayısı biliniyorsa rehash'i önle
Map<String, User> byEmail = HashMap.newHashMap(10_000); // Java 19+
// eski yol: new HashMap<>((int) (10_000 / 0.75f) + 1)`,
  tip: `Treeify'ın neden var olduğunu (kötü hashCode veya hash flooding saldırısına karşı en kötü durumu sınırlamak) söylemek cevabı bir üst seviyeye taşır.`,
  imp: { cur: `Çok detaylı ve doğru; treeify eşikleri (8/6/64) ve rehashing iyi anlatılmış.`,
    miss: `Notun bir yerinde “index = hash % array.length” deniyor; gerçekte bitwise AND (‹(n-1) & hash›) kullanılır ve bu yüzden kapasite 2'nin kuvvetidir. Thread-safety ve mutable key riski eksik.`,
    better: `Bitwise index hesabını, kapasitenin neden 2'nin kuvveti olduğunu ve mutable key riskini ekle.` },
  rel: ['be-dsa-equals-hashcode', 'be-conc-chm', 'be-dsa-tree-set'] },

{ id: 'be-dsa-equals-hashcode', c: 'dsa', p: 'P0', s: 1,
  q: `equals() ve hashCode() sözleşmesi nedir? Sadece equals'ı override edersen ne olur? JPA entity'lerinde nasıl yazılır?`,
  a: `Sözleşme: ‹a.equals(b)› true ise ‹a.hashCode() == b.hashCode()› olmalı (tersi gerekmez). equals yansımalı, simetrik, geçişli, tutarlı olmalı ve null ile false dönmeli. Sadece equals override edilirse eşit iki nesne farklı bucket'lara düşer; HashSet aynı veriyi iki kez tutar, ‹contains›/‹get› bulamaz.`,
  code: `Set<Person> set = new HashSet<>();
set.add(new Person("Ali"));
set.contains(new Person("Ali")); // hashCode override edilmemişse: false

// Doğru: aynı alanlarla
@Override public boolean equals(Object o) {
  if (this == o) return true;
  if (!(o instanceof Person p)) return false;
  return name.equals(p.name);
}
@Override public int hashCode() { return Objects.hash(name); }
// En kolayı: public record Person(String name) {}`,
  d: `**JPA entity tuzağı:** ID üzerinden equals yazarsan, yeni (persist edilmemiş, ‹id == null›) entity'ler Set'e eklendikten sonra persist edilince hashCode değişir. Yaygın çözümler: (1) business key (ör. email, SKU) ile equals, (2) id ile equals + sabit hashCode (‹getClass().hashCode()›). Lombok ‹@Data›'yı entity'de kullanmak (tüm alanlar + lazy ilişkiler) hem performans hem sonsuz recursion riski taşır.`,
  tip: `JPA entity'de equals/hashCode stratejisini anlatmak 4 yıllık bir Spring geliştiricisinden beklenen derinliktir.`,
  imp: { cur: `Sözleşme ve örnek doğru.`, miss: `JPA entity'lerindeki özel durum ve Lombok @Data riski eksik.`, better: `Record ve entity için farklı stratejiyi ayırarak anlat.` },
  rel: ['be-dsa-hashmap', 'be-data-entity-lifecycle'] },

{ id: 'be-dsa-tree-set', c: 'dsa', p: 'P1', s: 1,
  q: `HashSet, LinkedHashSet, TreeSet; HashMap, LinkedHashMap, TreeMap arasında nasıl seçim yaparsın?`,
  a: `Hash* sırasız ve ortalama O(1). LinkedHash* ekleme (veya erişim) sırasını korur, küçük ek maliyetle. Tree* Red-Black Tree ile anahtarları sıralı tutar, O(log n), ve aralık sorguları (‹subMap›, ‹floorKey›, ‹ceilingKey›) sunar; anahtar Comparable olmalı veya Comparator verilmeli. HashSet içeride HashMap, TreeSet içeride TreeMap kullanır.`,
  code: `// LRU cache: erişim sırasına göre LinkedHashMap
class Lru<K, V> extends LinkedHashMap<K, V> {
  private final int max;
  Lru(int max) { super(16, 0.75f, true); this.max = max; }
  @Override protected boolean removeEldestEntry(Map.Entry<K, V> e) { return size() > max; }
}

TreeMap<LocalDate, Event> events = new TreeMap<>();
events.headMap(LocalDate.now()); // geçmiş etkinlikler`,
  tip: `LinkedHashMap ile LRU cache yazmak klasik bir mülakat sorusudur; ‹accessOrder=true› parametresini bil.`,
  rel: ['be-dsa-hashmap', 'be-api-cache-strategies'] },

{ id: 'be-dsa-queue-deque', c: 'dsa', p: 'P1', s: 1,
  q: `Queue, Deque, Stack ve PriorityQueue ne zaman kullanılır? Stack sınıfı yerine neden ArrayDeque?`,
  a: `Queue FIFO'dur (‹offer/poll/peek›). Deque iki uçtan ekleme/çıkarma yapar; hem queue hem stack (LIFO, ‹push/pop›) olarak kullanılır. ‹Stack› sınıfı eski Vector'dan türer ve gereksiz yere synchronized'dır; ArrayDeque dairesel dizi ile daha hızlıdır. PriorityQueue binary heap'tir: en küçük (veya Comparator'a göre en öncelikli) eleman önce çıkar.`,
  code: `// Top-K: en büyük k elemanı O(n log k) ile bul
PriorityQueue<Integer> heap = new PriorityQueue<>(); // min-heap
for (int x : nums) { heap.offer(x); if (heap.size() > k) heap.poll(); }

Deque<Character> stack = new ArrayDeque<>(); // parantez eşleştirme`,
  tip: `PriorityQueue'nun iterator'ının sıralı gezmediğini (sadece ‹poll› sıralıdır) bilmek ince bir detaydır.`,
  rel: ['be-dsa-list', 'be-dsa-patterns'] },

{ id: 'be-dsa-sorting', c: 'dsa', p: 'P1', s: 1,
  q: `Sıralama algoritmalarını karşılaştır. Java'nın ‹Arrays.sort› ve ‹Collections.sort›'u hangi algoritmayı kullanır?`,
  a: `Bubble/Selection/Insertion O(n²) (insertion neredeyse sıralı küçük dizilerde iyidir). Merge sort O(n log n) garantili ve stabildir ama O(n) ek bellek ister. Quick sort ortalama O(n log n), kötü pivotta O(n²), in-place. Java primitive diziler için Dual-Pivot Quicksort, nesne dizileri ve ‹Collections.sort›/‹List.sort› için stabil olan TimSort (merge + insertion hibriti) kullanır.`,
  d: `- **Stabilite** neden önemli: önce isme sonra şehre göre sıralarsan, stabil sıralama aynı şehirdeki isim sırasını korur. Nesneler için TimSort bu yüzden seçilmiştir.
- ‹Comparator.comparing(User::getCity).thenComparing(User::getName)› modern ve okunur yoldur.
- Counting/Radix sort, değer aralığı küçükse O(n) çalışır.`,
  code: `void quickSort(int[] a, int lo, int hi) {
  if (lo >= hi) return;
  int p = a[hi], i = lo;
  for (int j = lo; j < hi; j++) if (a[j] < p) { int t = a[i]; a[i] = a[j]; a[j] = t; i++; }
  int t = a[i]; a[i] = a[hi]; a[hi] = t;
  quickSort(a, lo, i - 1); quickSort(a, i + 1, hi);
}`,
  tip: `Mülakatta sıfırdan quick/merge sort yazdırılabilir; ama asıl beklenen, karmaşıklık ve stabilite trade-off'unu açıklayabilmektir.`,
  imp: { cur: `Algoritmalar ve karmaşıklıklar doğru.`,
    miss: `“Java'daki Arrays.sort quick sort kullanır” eksik: primitive'lerde Dual-Pivot Quicksort, nesnelerde TimSort kullanılır. Stabilite kavramı da hiç geçmiyor.`,
    better: `“Primitive'ler için stabilite önemsiz olduğundan hızlı quicksort; nesneler için stabil TimSort.”` },
  rel: ['be-dsa-search', 'be-dsa-bigo'] },

{ id: 'be-dsa-search', c: 'dsa', p: 'P0', s: 1,
  q: `Binary search nasıl çalışır? Hangi koşulda kullanılabilir ve tipik hataları nelerdir?`,
  a: `Sıralı bir dizide ortadaki elemana bakıp arama alanını her adımda yarıya indirir: O(log n). Önkoşul verinin sıralı olmasıdır. Tipik hatalar: ‹(lo + hi) / 2›'nin büyük sayılarda taşması (‹lo + (hi - lo) / 2› kullan), sonsuz döngüye yol açan sınır güncellemeleri ve off-by-one hataları.`,
  code: `int binarySearch(int[] a, int target) {
  int lo = 0, hi = a.length - 1;
  while (lo <= hi) {
    int mid = lo + (hi - lo) / 2;      // overflow-safe
    if (a[mid] == target) return mid;
    if (a[mid] < target) lo = mid + 1; else hi = mid - 1;
  }
  return -1;
}`,
  d: `Binary search sadece dizide değil, **cevap uzayında** da kullanılır: “en küçük kapasite ile k günde taşıma”, “ilk hatalı sürüm” gibi monoton koşullu problemler. Veritabanı B-tree index'leri de aynı mantıkla O(log n) arama yapar.`,
  tip: `Overflow'a dikkat eden mid hesabı, mülakatçıların sevdiği bir detaydır.`,
  rel: ['be-dsa-sorting', 'be-data-index'] },

{ id: 'be-dsa-patterns', c: 'dsa', p: 'P0', s: 0,
  q: `Kodlama mülakatında en sık kullanılan problem çözme kalıpları nelerdir? (HashMap, two pointers, sliding window, BFS/DFS)`,
  a: `Hash-based: tekrar/eşleşme aramayı O(n)'e indirir (two-sum, anagram). Two pointers: sıralı dizide iki uçtan yaklaşma veya hızlı-yavaş işaretçi (palindrome, cycle detection). Sliding window: ardışık alt dizi problemleri (en uzun tekrarsız substring). BFS: en kısa yol/seviye gezinme (kuyruk). DFS: tüm yolları/bağlı bileşenleri bulma (recursion veya stack). Ayrıca prefix sum, heap (top-k) ve binary search on answer.`,
  code: `// Two-sum: O(n) zaman, O(n) bellek
int[] twoSum(int[] nums, int target) {
  Map<Integer, Integer> seen = new HashMap<>();
  for (int i = 0; i < nums.length; i++) {
    Integer j = seen.get(target - nums[i]);
    if (j != null) return new int[]{j, i};
    seen.put(nums[i], i);
  }
  return new int[0];
}

// Sliding window: tekrarsız en uzun substring
int longestUnique(String s) {
  Map<Character, Integer> last = new HashMap<>();
  int best = 0;
  for (int l = 0, r = 0; r < s.length(); r++) {
    char ch = s.charAt(r);
    if (last.containsKey(ch)) l = Math.max(l, last.get(ch) + 1);
    last.put(ch, r);
    best = Math.max(best, r - l + 1);
  }
  return best;
}`,
  tip: `Önce kaba kuvvet çözümü ve karmaşıklığını söyle, sonra optimize et. Sessizce kod yazmak yerine düşünceni sesli anlat.`,
  rel: ['be-dsa-bigo', 'be-dsa-trees-graphs'] },

{ id: 'be-dsa-trees-graphs', c: 'dsa', p: 'P1', s: 0,
  q: `Tree ve graph temelleri: BST, dengeli ağaçlar, BFS ve DFS farkı nedir? Recursion'ın riskleri?`,
  a: `BST'de sol < kök < sağ; dengeli ise arama O(log n), dengesizse O(n)'e düşer — bu yüzden Red-Black/AVL gibi kendini dengeleyen ağaçlar (TreeMap) veya diskte B-tree (DB index) kullanılır. BFS kuyrukla seviye seviye gezer, ağırlıksız grafikte en kısa yolu bulur. DFS stack/recursion ile derine iner; döngü tespiti, topolojik sıralama, bağlı bileşenler için kullanılır. Recursion'da derinlik çok büyürse StackOverflowError oluşur; iteratif çözüm veya açık stack tercih edilir.`,
  code: `int maxDepth(TreeNode n) { return n == null ? 0 : 1 + Math.max(maxDepth(n.left), maxDepth(n.right)); }

List<Integer> bfs(Map<Integer, List<Integer>> g, int start) {
  List<Integer> order = new ArrayList<>();
  Deque<Integer> q = new ArrayDeque<>(List.of(start));
  Set<Integer> seen = new HashSet<>(List.of(start));
  while (!q.isEmpty()) {
    int v = q.poll(); order.add(v);
    for (int n : g.getOrDefault(v, List.of())) if (seen.add(n)) q.offer(n);
  }
  return order;
}`,
  sc: `Mikroservis bağımlılık grafiğinde döngü tespiti veya iş akışlarında (job DAG) çalışma sırası belirleme, topolojik sıralamanın gerçek kullanım alanlarıdır.`,
  rel: ['be-dsa-patterns', 'be-data-index'] }
);
