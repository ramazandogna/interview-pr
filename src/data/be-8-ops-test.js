/* BACKEND — DevOps & Production, Testing & Süreç */
QB.be.qs.push(
/* ---------------- OPS ---------------- */
{ id: 'be-ops-docker', c: 'ops', p: 'P0', s: 0,
  q: `Docker image ile container farkı nedir? Container ile sanal makine arasındaki fark?`,
  a: `Image, uygulama ve bağımlılıklarını içeren, katmanlı (layer), salt okunur bir şablondur. Container, image'ın çalışan bir instance'ıdır (üstüne yazılabilir bir katman eklenir). Container'lar host çekirdeğini paylaşır ve Linux namespace (izolasyon) + cgroup (kaynak sınırı) ile ayrılır; VM ise hipervizör üzerinde kendi işletim sistemini çalıştırır. Bu yüzden container'lar daha hafif, hızlı başlar ve yoğun paketlenir; VM'ler daha güçlü izolasyon sağlar.`,
  d: `- Container geçicidir: kalıcı veri volume'larda tutulur.
- Bir container = bir ana süreç; log'lar stdout/stderr'e yazılır.
- Volume (Docker yönetir) vs bind mount (host dizini); network türleri: bridge (varsayılan, servis adlarıyla DNS), host, none.`,
  tip: `Efilli/Scrape&Compare projelerinde Docker'ı nasıl kullandığını (compose ile Postgres+Redis+API) bağla.`,
  rel: ['be-ops-dockerfile', 'be-ops-compose'] },

{ id: 'be-ops-dockerfile', c: 'ops', p: 'P1', s: 1,
  q: `Bir Spring Boot uygulaması için iyi bir Dockerfile nasıl yazılır? Multi-stage build ve layer cache'i açıkla.`,
  a: `Multi-stage build: ilk aşamada JDK ve Maven/Gradle ile derle, ikinci aşamada sadece JRE + jar'ı içeren küçük bir runtime image üret. Layer cache için az değişen adımları (bağımlılık indirme) önce, sık değişen kaynak kodu sonra kopyala. Root olmayan kullanıcıyla çalıştır, minimal ve güvenilir base image kullan, image'ı tag'le (latest değil, commit SHA) ve tara (Trivy).`,
  code: `# build
FROM eclipse-temurin:21-jdk AS build
WORKDIR /app
COPY mvnw pom.xml ./
COPY .mvn .mvn
RUN ./mvnw -q dependency:go-offline
COPY src src
RUN ./mvnw -q package -DskipTests && java -Djarmode=tools -jar target/app.jar extract --layers --destination extracted

# runtime
FROM eclipse-temurin:21-jre
RUN useradd -r app
WORKDIR /app
COPY --from=build /app/extracted/dependencies/ ./
COPY --from=build /app/extracted/spring-boot-loader/ ./
COPY --from=build /app/extracted/snapshot-dependencies/ ./
COPY --from=build /app/extracted/application/ ./
USER app
EXPOSE 8080
ENTRYPOINT ["java", "-XX:MaxRAMPercentage=75", "-jar", "app.jar"]`,
  tip: `Spring Boot'un layered jar özelliğinin, sadece kod değiştiğinde bağımlılık katmanını yeniden push etmemeyi sağladığını söyle. Alternatif: Dockerfile'sız ‹./mvnw spring-boot:build-image› (Buildpacks) veya Jib.`,
  rel: ['be-ops-docker', 'be-jvm-memory', 'be-ops-cicd'] },

{ id: 'be-ops-compose', c: 'ops', p: 'P1', s: 0,
  q: `Docker Compose ne için kullanılır? Servisler birbirini nasıl bulur, env değişkenleri ve volume'lar nasıl yönetilir?`,
  a: `Compose, çok container'lı bir ortamı (API + PostgreSQL + Redis + Nginx) tek YAML'la tanımlayıp ‹docker compose up› ile başlatır; local geliştirme ve tek sunuculu deploy'larda yaygındır. Aynı compose ağındaki servisler birbirine servis adıyla ulaşır (‹jdbc:postgresql://db:5432/app›). Konfigürasyon ‹environment› / ‹env_file› ile, kalıcı veri named volume ile, başlangıç sırası ‹depends_on› + ‹healthcheck› ile yönetilir.`,
  code: `services:
  api:
    image: ghcr.io/acme/api:\${TAG}
    env_file: .env
    depends_on:
      db: { condition: service_healthy }
    ports: ["8080:8080"]
  db:
    image: postgres:16
    environment: { POSTGRES_PASSWORD: \${DB_PASSWORD} }
    volumes: [pgdata:/var/lib/postgresql/data]
    healthcheck: { test: ["CMD", "pg_isready"], interval: 5s }
volumes:
  pgdata:`,
  tip: `‹depends_on›'un tek başına “hazır olmayı” beklemediğini, healthcheck koşulu gerektiğini bilmek pratik bir detaydır. Spring Boot 3.1+ ‹spring-boot-docker-compose› ile compose dosyasını otomatik başlatabilir.`,
  rel: ['be-ops-docker', 'be-ops-env-config'] },

{ id: 'be-ops-linux', c: 'ops', p: 'P1', s: 0,
  q: `Bir Linux sunucusunda çalışan servisi nasıl teşhis edersin? Process, port, dosya izinleri ve SSH ile ilgili temel komutlar.`,
  a: `Süreçler: ‹ps aux›, ‹top/htop›, ‹systemctl status app›, ‹journalctl -u app -f›. Port/ağ: ‹ss -tulpn› (hangi süreç hangi portu dinliyor), ‹curl -v localhost:8080/actuator/health›. Disk/bellek: ‹df -h›, ‹du -sh›, ‹free -m›. Loglar: ‹tail -f›, ‹grep›, ‹less›. İzinler: ‹chmod›, ‹chown›, rwx (user/group/other), en az yetki prensibi. SSH: anahtar tabanlı giriş, parola ve root girişini kapatma, ‹~/.ssh/config›, port forwarding ile güvenli DB erişimi.`,
  code: `ss -tulpn | grep 8080
journalctl -u api --since "10 min ago"
jcmd $(pgrep -f app.jar) Thread.print > threads.txt   # JVM thread dump
ssh -L 5433:localhost:5432 deploy@server             # DB'ye tünel`,
  tip: `“Servis cevap vermiyor” senaryosunu adım adım (süreç ayakta mı → port dinleniyor mu → log → kaynaklar → bağımlılıklar) anlatmak sistematik düşünceyi gösterir.`,
  rel: ['be-ops-nginx', 'be-jvm-gc'] },

{ id: 'be-ops-nginx', c: 'ops', p: 'P1', s: 1,
  q: `Reverse proxy nedir? Nginx'i bir Spring Boot uygulamasının önünde nasıl yapılandırırsın?`,
  a: `Reverse proxy istemci isteklerini karşılayıp arkadaki sunucu(lar)a ileten ara katmandır: TLS sonlandırma, load balancing, statik dosya sunma, sıkıştırma, cache, rate limiting ve backend'i doğrudan internete açmama sağlar. Nginx'te ‹proxy_pass› ile yönlendirme yapılır; gerçek istemci IP'si ve protokol ‹X-Forwarded-*› header'larıyla iletilir ve Spring tarafında ‹server.forward-headers-strategy=framework› ile okunur.`,
  code: `upstream api { server 127.0.0.1:8080; server 127.0.0.1:8081; }
server {
  listen 443 ssl http2;
  server_name api.example.com;
  ssl_certificate     /etc/letsencrypt/live/api.example.com/fullchain.pem;
  ssl_certificate_key /etc/letsencrypt/live/api.example.com/privkey.pem;
  location / {
    proxy_pass http://api;
    proxy_set_header Host $host;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
    proxy_read_timeout 30s;
  }
}
server { listen 80; return 301 https://$host$request_uri; }`,
  tip: `Forward proxy (istemciyi temsil eder) ile reverse proxy (sunucuyu temsil eder) farkını bir cümleyle söyle.`,
  imp: { cur: `Reverse proxy tanımı ve faydaları doğru.`, miss: `Somut yapılandırma ve X-Forwarded header'larının uygulamaya iletilmesi eksik.`, better: `Kendi kurduğun Nginx + Let's Encrypt konfigürasyonunu örnek ver.` },
  rel: ['be-arch-load-balancer', 'be-ops-dns-tls'] },

{ id: 'be-ops-dns-tls', c: 'ops', p: 'P1', s: 0,
  q: `DNS nasıl çalışır (A, CNAME, TTL)? TLS handshake ve sertifika doğrulaması nasıl olur?`,
  a: `DNS alan adını IP'ye çözer: tarayıcı/OS cache → recursive resolver → root → TLD → authoritative sunucu. Kayıtlar: A/AAAA (IP), CNAME (başka isme takma ad), MX (mail), TXT (doğrulama, SPF), NS. TTL kaydın ne kadar cache'leneceğidir; geçişlerden önce TTL'yi düşürmek değişikliğin hızlı yayılmasını sağlar. TLS handshake: istemci desteklediği şifreleri gönderir, sunucu sertifikasını sunar, istemci sertifika zincirini güvenilir CA'ya kadar doğrular ve alan adını kontrol eder, anahtar değişimi (ECDHE) ile ortak simetrik oturum anahtarı türetilir; veri simetrik şifreyle taşınır. TLS 1.3 handshake'i 1 RTT'ye indirir.`,
  tip: `Let's Encrypt + certbot ile otomatik yenileme ve HSTS header'ını kendi kurulumunla anlat.`,
  rel: ['be-api-http', 'be-ops-nginx'] },

{ id: 'be-ops-cicd', c: 'ops', p: 'P0', s: 1,
  q: `CI/CD nedir? Bir Spring Boot projesi için pipeline'ı adım adım tarif et. Continuous Delivery ile Continuous Deployment farkı?`,
  a: `CI: her push/PR'da otomatik build, test, statik analiz; ana dala sık ve küçük entegrasyon. Continuous Delivery: her başarılı build production'a çıkabilecek durumdadır ama deploy manuel onayla yapılır; Continuous Deployment: onay olmadan otomatik production'a gider. Tipik pipeline: checkout → cache'li bağımlılık → derleme → unit test → integration test (Testcontainers) → statik analiz/güvenlik taraması → Docker image build ve tag (commit SHA) → registry'ye push → staging deploy + smoke test → onay → production deploy (rolling/blue-green) → sağlık kontrolü ve otomatik rollback.`,
  code: `# .github/workflows/ci.yml (kısaltılmış)
on: [push, pull_request]
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-java@v4
        with: { distribution: temurin, java-version: 21, cache: maven }
      - run: ./mvnw -B verify
      - run: docker build -t ghcr.io/acme/api:\${{ github.sha }} .
      - if: github.ref == 'refs/heads/main'
        run: docker push ghcr.io/acme/api:\${{ github.sha }}`,
  tip: `YAML tabanlı CI/CD ve SSH ile deploy deneyimini anlatırken “artifact bir kez build edilir, aynı image tüm ortamlara terfi ettirilir” prensibini vurgula.`,
  rel: ['be-ops-cicd-security', 'be-ops-deployment', 'be-ops-dockerfile'] },

{ id: 'be-ops-cicd-security', c: 'ops', p: 'P1', s: 1,
  q: `CI/CD süreçlerinde güvenlik için hangi önlemleri alırsın?`,
  a: `Secret'ları repoya değil CI secret store/Vault'a koy ve loglarda maskele; mümkünse kısa ömürlü kimlik bilgisi (OIDC ile cloud'a bağlanma) kullan. Bağımlılık ve image taraması (Dependabot, OWASP Dependency-Check, Snyk, Trivy), statik analiz (SonarQube), branch protection ve zorunlu review, production deploy'unda manuel onay/environment koruması, ortam izolasyonu (dev/staging/prod ayrı hesap ve secret), en az yetkili deploy kullanıcısı, imzalı artefaktlar ve audit log.`,
  tip: `Supply chain güvenliğini (üçüncü parti GitHub Action'ları commit SHA'sına pin'lemek) söylemek güncel bir detaydır.`,
  imp: { cur: `Kaynakta 13 maddelik çok kapsamlı bir liste var.`, miss: `Liste uzun ama önceliklendirilmemiş; mülakatta hepsini saymak yerine en kritik 4-5'ini gerekçesiyle söylemek daha etkili.`, better: `“Secret yönetimi, bağımlılık taraması, branch protection, prod onayı ve en az yetki” ile başla.` },
  rel: ['be-ops-cicd', 'be-sec-owasp'] },

{ id: 'be-ops-deployment', c: 'ops', p: 'P1', s: 0,
  q: `Deployment stratejileri nelerdir (rolling, blue-green, canary)? Rollback nasıl yapılır?`,
  a: `Rolling: instance'lar sırayla yeni sürüme geçer; ek kaynak az, ama bir süre iki sürüm birlikte çalışır. Blue-green: yeni sürüm ayrı bir ortamda (green) hazırlanır, trafik tek seferde çevrilir; rollback anlık (trafiği geri çevir), ama iki kat kaynak gerekir. Canary: trafiğin küçük bir yüzdesi yeni sürüme yönlendirilir, metrikler iyiyse kademeli artırılır. Rollback için önceki image tag'ine dönülür; DB migration'larının geriye uyumlu (expand-contract) olması rollback'i mümkün kılar. Feature flag'ler deploy'u release'ten ayırır.`,
  tip: `“Kod rollback kolay, veri rollback zor” — migration stratejisini rollback planının parçası olarak anlat.`,
  rel: ['be-data-migration', 'be-ops-health-checks', 'be-ops-k8s'] },

{ id: 'be-ops-health-checks', c: 'ops', p: 'P1', s: 0,
  q: `Liveness ve readiness probe farkı nedir? Graceful shutdown neden önemlidir?`,
  a: `Liveness “süreç kilitlendi mi, yeniden başlatılmalı mı?” sorusudur; readiness “trafik almaya hazır mı?” sorusudur. Readiness başarısızsa instance load balancer'dan çıkarılır ama öldürülmez (ör. başlangıçta cache ısınırken). Liveness'a DB gibi dış bağımlılıkları koymak, DB kesintisinde tüm pod'ların sürekli yeniden başlamasına yol açar. Graceful shutdown: SIGTERM'de yeni istek almayı bırakıp devam eden istekleri bitirmek (‹server.shutdown=graceful›) — deploy sırasında 5xx'leri önler.`,
  code: `management.endpoint.health.probes.enabled=true
# /actuator/health/liveness ve /actuator/health/readiness
server.shutdown=graceful
spring.lifecycle.timeout-per-shutdown-phase=30s`,
  tip: `Liveness'a dış bağımlılık koymama kuralı, production'da yaşanmış kesintilerden çıkarılmış önemli bir derstir.`,
  rel: ['be-ops-k8s', 'be-api-observability'] },

{ id: 'be-ops-env-config', c: 'ops', p: 'P2', s: 0,
  q: `Farklı ortamlar (dev, staging, prod) için konfigürasyon ve secret yönetimini nasıl yaparsın?`,
  a: `Aynı artifact tüm ortamlarda çalışır; farklılıklar ortam değişkenleri, profil dosyaları ve merkezi konfigürasyonla (K8s ConfigMap/Secret, Spring Cloud Config, Consul) verilir. Secret'lar Vault/AWS Secrets Manager/K8s Secret (tercihen harici secret operatörüyle) ile yönetilir, repoya ve image'a girmez, rotasyonu planlanır. Ortamlar arası veri ayrılır; prod verisi test ortamına anonimleştirilmeden kopyalanmaz.`,
  tip: `12-factor'ın “config in the environment” maddesini referans ver.`,
  rel: ['be-spring-config', 'be-ops-cicd-security'] },

{ id: 'be-ops-k8s', c: 'ops', p: 'P2', s: 1,
  q: `Kubernetes'in temel nesneleri nelerdir? (Pod, Deployment, Service, Ingress, ConfigMap/Secret, HPA)`,
  a: `Pod: en küçük dağıtım birimi, bir veya daha fazla container (aynı ağ/IP). Deployment: istenen replica sayısını ve rolling update'i yönetir (ReplicaSet üzerinden). Service: değişken pod'ların önünde sabit DNS adı ve iç load balancing. Ingress/Gateway: dış HTTP(S) trafiğini host/path'e göre servislere yönlendirir. ConfigMap/Secret: konfigürasyonu image'dan ayırır. HPA: metriğe göre replica sayısını otomatik ölçekler. Ayrıca resource requests/limits, probe'lar ve namespace'ler.`,
  tip: `Kubernetes derin deneyimin yoksa dürüst ol; Docker Compose + Nginx ile yaptığın deploy'un K8s'teki karşılıklarını eşleyerek anlat.`,
  rel: ['be-ops-health-checks', 'be-ops-deployment', 'be-arch-api-gateway'] },

/* ---------------- TEST ---------------- */
{ id: 'be-test-pyramid', c: 'test', p: 'P0', s: 1,
  q: `Unit, integration ve end-to-end test farkı nedir? Test piramidi neyi söyler?`,
  a: `Unit test tek bir sınıfı/metodu bağımlılıklarından izole (mock/stub) test eder: hızlı ve çok sayıda. Integration test birden çok bileşeni gerçek altyapıyla (DB, HTTP, kuyruk) birlikte test eder. E2E test tüm sistemi kullanıcı gözünden test eder: yavaş, kırılgan, az sayıda. Piramit: çok unit, orta sayıda integration, az E2E. Amaç hızlı geri bildirim ve güvenle refactor edebilmek.`,
  d: `- İyi test: deterministik, bağımsız, okunur (given-when-then), davranışı test eder (implementasyon detayını değil).
- Code coverage bir hedef değil göstergedir; %100 coverage hatasızlık demek değildir.
- Spring projelerinde integration testlerin değeri yüksektir (JPA sorguları, serileştirme, security konfigürasyonu mock'la doğrulanamaz).`,
  tip: `“Neyi mock'larım? Sahibi olmadığım dış sınırları; kendi domain nesnelerimi değil” — test olgunluğunu gösterir.`,
  rel: ['be-test-junit-mockito', 'be-test-spring-slices'] },

{ id: 'be-test-junit-mockito', c: 'test', p: 'P0', s: 1,
  q: `JUnit 5 ve Mockito ile bir servis nasıl unit test edilir? Mock, stub ve spy farkı nedir?`,
  a: `JUnit 5 yaşam döngüsü annotation'ları (‹@BeforeEach›, ‹@AfterEach›, ‹@BeforeAll›, ‹@Nested›, ‹@DisplayName›, ‹@ParameterizedTest›) ve assertion'lar sağlar. Mockito ile bağımlılıklar ‹@Mock› olarak oluşturulur, ‹@InjectMocks› test edilen sınıfa enjekte eder; ‹when().thenReturn()› ile davranış tanımlanır, ‹verify()› ile etkileşim doğrulanır. Stub: önceden hazırlanmış cevap döner (durum doğrulama). Mock: etkileşimleri doğrular. Spy: gerçek nesneyi sarar, sadece bazı metotları taklit eder.`,
  code: `@ExtendWith(MockitoExtension.class)
class OrderServiceTest {
  @Mock OrderRepository orders;
  @Mock PaymentClient payments;
  @InjectMocks OrderService service;

  @Test
  void marksOrderPaid_whenPaymentSucceeds() {
    var order = new Order(1L, Money.of(100));
    when(orders.findById(1L)).thenReturn(Optional.of(order));
    when(payments.charge(any())).thenReturn(PaymentResult.ok("tx-1"));

    service.pay(1L);

    assertThat(order.getStatus()).isEqualTo(OrderStatus.PAID);
    verify(payments).charge(Money.of(100));
  }
}`,
  tip: `Aşırı ‹verify› kullanımının testleri implementasyona bağladığını, sonuç durumunu assert etmeyi tercih ettiğini söyle.`,
  rel: ['be-test-pyramid', 'be-test-spring-slices'] },

{ id: 'be-test-spring-slices', c: 'test', p: 'P1', s: 1,
  q: `@SpringBootTest, @WebMvcTest ve @DataJpaTest farkları nelerdir? Hangisini ne zaman kullanırsın?`,
  a: `‹@SpringBootTest› tüm application context'i yükler: tam integration test (yavaş; ‹webEnvironment = RANDOM_PORT› ile gerçek HTTP). ‹@WebMvcTest› sadece web katmanını (controller, filter, advice, Jackson) yükler; servisler ‹@MockitoBean› (Boot 3.4+, eskiden ‹@MockBean›) ile taklit edilir, ‹MockMvc› ile istek atılır. ‹@DataJpaTest› sadece JPA katmanını (repository, EntityManager) yükler, her testi transaction içinde çalıştırıp sonunda rollback eder; varsayılan olarak gömülü DB'ye geçer.`,
  code: `@WebMvcTest(OrderController.class)
class OrderControllerTest {
  @Autowired MockMvc mvc;
  @MockitoBean OrderService service;

  @Test void returns400_whenEmailInvalid() throws Exception {
    mvc.perform(post("/api/v1/users").contentType(APPLICATION_JSON).content("{\\"email\\":\\"x\\"}"))
       .andExpect(status().isBadRequest());
  }
}`,
  tip: `Context caching'den bahset: farklı ‹@MockitoBean› kombinasyonları yeni context açar ve test süresini uzatır.`,
  imp: { cur: `Slice testlerin amaçları doğru.`,
    miss: `“@DataJpaTest gerçek H2 veritabanı başlatır” ifadesi kısmen doğru: varsayılan olarak gömülü DB ile değiştirir; Testcontainers ile gerçek PostgreSQL kullanmak için ‹@AutoConfigureTestDatabase(replace = NONE)› gerekir. Ayrıca Boot 3.4'ten itibaren ‹@MockBean› deprecate, yerine ‹@MockitoBean›.`,
    better: `Hangi testin hangi riski kapattığını söyle: controller sözleşmesi, sorgu doğruluğu, uçtan uca akış.` },
  rel: ['be-test-testcontainers', 'be-test-junit-mockito'] },

{ id: 'be-test-testcontainers', c: 'test', p: 'P1', s: 1,
  q: `Testcontainers neden H2'den daha iyi bir seçimdir?`,
  a: `H2 hızlıdır ama PostgreSQL/MySQL'den farklı SQL diyalektine, tip sistemine ve davranışa sahiptir: native sorgular, JSONB, window function'lar, kilit ve isolation davranışı farklıdır; testler geçer, production'da patlar. Testcontainers Docker ile gerçek PostgreSQL, Redis, Kafka, RabbitMQ instance'ı başlatır; testler production'a çok yakın bir ortamda çalışır. Maliyeti biraz daha yavaş başlangıç ve Docker gerekliliğidir (container reuse ve tek container'ı paylaşmak ile hafifletilir).`,
  code: `@SpringBootTest
@Testcontainers
class OrderRepositoryIT {
  @Container @ServiceConnection   // Boot 3.1+: datasource ayarlarını otomatik bağlar
  static PostgreSQLContainer<?> pg = new PostgreSQLContainer<>("postgres:16");

  @Autowired OrderRepository repo;
  @Test void findsPaidOrders() { ... }
}`,
  tip: `Flyway migration'larının testte de çalıştırılması, şema ile entity'lerin uyumunu da test etmiş olur.`,
  rel: ['be-test-spring-slices', 'be-data-migration'] },

{ id: 'be-test-agile', c: 'test', p: 'P2', s: 1,
  q: `Agile, Scrum ve Waterfall farkı nedir? Scrum rolleri, seremonileri ve artefaktları nelerdir?`,
  a: `Waterfall aşamaları (analiz → tasarım → geliştirme → test → teslim) sırayla ilerletir; gereksinimleri sabit, regülasyonu yüksek projelerde uygundur ama geç geri bildirim ve değişim maliyeti yüksektir. Agile kısa iterasyonlar ve sürekli geri bildirimle çalışmayı savunan bir değerler setidir. Scrum Agile'ın bir çerçevesidir: roller (Product Owner, Scrum Master, Developers), seremoniler (Sprint Planning, Daily Scrum, Sprint Review, Retrospective), artefaktlar (Product Backlog, Sprint Backlog, Increment; burndown chart yardımcı bir araçtır).`,
  tip: `Japonya'daki şirketlerde hem Waterfall hem Agile kültürü görülebilir; kendi ekibinde sprint, code review ve retrospektif deneyimini somut anlat.`,
  rel: ['be-test-git'] },

{ id: 'be-test-git', c: 'test', p: 'P1', s: 0,
  q: `Git'te merge ile rebase farkı nedir? Takımda hangi branching stratejisini ve code review pratiklerini kullanırsın?`,
  a: `Merge, iki dalı bir merge commit ile birleştirir; tarihçeyi olduğu gibi korur. Rebase, dalın commit'lerini hedef dalın ucuna yeniden yazar; doğrusal ve temiz bir tarihçe verir ama commit hash'leri değişir — paylaşılan/push edilmiş dallarda rebase yapılmamalıdır. Stratejiler: trunk-based (kısa ömürlü dallar, sık merge, feature flag) veya GitHub flow; ağır release yönetimi gerektiren durumlarda Git Flow. Code review: küçük PR'lar, açıklayıcı açıklama, otomatik kontrollerin (CI, lint, test) review'dan önce geçmesi.`,
  code: `git fetch origin
git rebase origin/main          # kendi feature dalında, push etmeden önce
git push --force-with-lease     # sadece kendi dalında; --force yerine
git revert <sha>                # paylaşılan geçmişte geri alma (reset değil)`,
  tip: `‹--force-with-lease› ve ‹revert› vs ‹reset› farkı, takım çalışmasında güvenli Git kullanımını gösterir.`,
  rel: ['be-ops-cicd', 'be-test-agile'] }
);
