/* BACKEND — Spring Framework, Spring Boot, Spring Security */
QB.be.qs.push(
/* ---------------- SPRING ---------------- */
{ id: 'be-spring-why', c: 'spring', p: 'P1', s: 1,
  q: `Spring Framework neden var? Spring ile Spring Boot arasındaki fark nedir?`,
  a: `Spring; IoC container, dependency injection, AOP, transaction yönetimi, data access ve web (MVC) desteğiyle kurumsal Java'daki boilerplate'i ve sıkı bağımlılığı azaltır. Spring Boot ise Spring'in üzerine opinionated varsayılanlar ekler: auto-configuration, starter bağımlılıklar, gömülü sunucu (Tomcat/Jetty/Undertow), ‹java -jar› ile çalışan fat jar, Actuator ile production metrikleri.`,
  d: `- Geleneksel Spring: XML/Java config ile bean'leri tek tek tanımla, WAR'ı harici Tomcat'e deploy et.
- Spring Boot: classpath'e ‹spring-boot-starter-web› ekle → DispatcherServlet, Jackson, gömülü Tomcat otomatik gelir.
- Spring Boot 3: Java 17+, ‹javax.*› → ‹jakarta.*› geçişi, native image desteği, Micrometer Observation.`,
  tip: `“Spring Boot sihir değil; auto-configuration'ı ‹--debug› veya Actuator ‹/conditions› ile görebilir, kendi bean'imle override edebilirim” demek kontrolü elinde tuttuğunu gösterir.`,
  rel: ['be-spring-autoconfig', 'be-spring-di'] },

{ id: 'be-spring-di', c: 'spring', p: 'P0', s: 1,
  q: `IoC ve Dependency Injection nedir? Constructor, setter ve field injection arasında hangisini neden seçersin?`,
  a: `IoC, nesne oluşturma ve bağımlılık yönetimi kontrolünün sınıftan framework'e (Spring container) devredilmesidir. DI, IoC'nin uygulanma şeklidir: sınıf bağımlılıklarını ‹new›'lemez, dışarıdan alır. Constructor injection önerilir: bağımlılıklar final olur, nesne eksik bağımlılıkla oluşamaz, test'te Spring olmadan ‹new› ile kurulabilir ve çok fazla parametre SRP ihlalini görünür kılar. Field injection (@Autowired alan) test etmeyi zorlaştırır ve gizli bağımlılık yaratır.`,
  code: `@Service
public class OrderService {
  private final OrderRepository orders;
  private final PaymentClient payments;

  // Tek constructor varsa @Autowired gerekmez (Spring 4.3+)
  public OrderService(OrderRepository orders, PaymentClient payments) {
    this.orders = orders;
    this.payments = payments;
  }
}
// Lombok ile: @RequiredArgsConstructor`,
  d: `- **Setter injection:** opsiyonel bağımlılıklar veya döngüsel bağımlılıkları kırmak için (döngüsel bağımlılık genelde tasarım kokusudur; Boot 2.6+ varsayılan olarak yasaklar).
- Aynı tipten birden çok bean: ‹@Qualifier("stripe")› ile seçim, ‹@Primary› ile varsayılan; ‹List<PaymentProvider>› veya ‹Map<String, PaymentProvider>› enjekte ederek hepsini al.
- IoC sadece DI değildir: event'ler, template method callback'leri, servlet container'ın servlet'i çağırması da IoC örnekleridir (Hollywood prensibi: “bizi aramayın, biz sizi ararız”).`,
  sc: `Ödeme sağlayıcısını değiştirmek gerektiğinde servis kodu değişmeden yeni bir ‹PaymentProvider› bean'i eklemek, ya da testte gerçek Stripe client yerine mock vermek DI'ın somut faydasıdır.`,
  tip: `DIP (prensip), DI (teknik) ve IoC (genel kavram) ayrımını net yapmak mülakatta fark yaratır.`,
  imp: { cur: `IoC/DI tanımı ve injection türleri doğru.`,
    miss: `Notta constructor injection'ın neden tercih edildiği yazmıyor (sadece türler listelenmiş). @Qualifier/@Primary var ama aynı tipten bean'leri List/Map olarak almak eksik.`,
    better: `Constructor injection'ı immutability, test edilebilirlik ve fail-fast gerekçeleriyle savun.` },
  rel: ['be-spring-bean-lifecycle', 'be-oop-solid', 'be-spring-container'] },

{ id: 'be-spring-container', c: 'spring', p: 'P1', s: 1,
  q: `Spring Container, ApplicationContext ve bean nedir? Bean nasıl tanımlanır (@Component vs @Bean)?`,
  a: `Spring Container bean'leri oluşturan, bağımlılıklarını çözen ve yaşam döngülerini yöneten yapıdır; ApplicationContext bunun zengin sürümüdür (event, i18n, environment, AOP entegrasyonu). Container'ın yönettiği her nesne bean'dir. ‹@Component›/‹@Service›/‹@Repository›/‹@Controller› sınıf üzerine konur ve component scan ile bulunur. ‹@Bean› ise ‹@Configuration› sınıfında metotla tanımlanır — kontrol etmediğin üçüncü parti sınıflar (ör. ObjectMapper, RestClient) veya koşullu kurulum için.`,
  d: `- ‹@Repository›, persistence exception'larını Spring'in ‹DataAccessException› hiyerarşisine çevirir. ‹@Service› anlamsal bir işarettir (davranış farkı yok). ‹@RestController› = ‹@Controller› + ‹@ResponseBody›.
- ‹@Configuration› sınıfı CGLIB ile proxy'lenir; böylece bir ‹@Bean› metodu diğerini çağırdığında yeni nesne değil aynı singleton döner (‹proxyBeanMethods = true›).
- BeanFactory lazy, ApplicationContext varsayılan olarak singleton'ları eager oluşturur (hatalar başlangıçta yakalanır).`,
  tip: `Stereotype annotation'ların hepsinin ‹@Component› meta-annotation'ı taşıdığını söyle.`,
  rel: ['be-spring-di', 'be-spring-bean-lifecycle'] },

{ id: 'be-spring-bean-lifecycle', c: 'spring', p: 'P1', s: 1,
  q: `Spring bean lifecycle'ını anlat. BeanPostProcessor'ın rolü nedir?`,
  a: `Bean definition okunur → instantiate (constructor) → bağımlılıklar enjekte edilir → Aware arayüzleri (BeanNameAware, ApplicationContextAware) → BeanPostProcessor ‹postProcessBeforeInitialization› → init (‹@PostConstruct›, ‹afterPropertiesSet›, initMethod) → BeanPostProcessor ‹postProcessAfterInitialization› (AOP proxy'leri burada oluşturulur) → kullanım → kapanışta ‹@PreDestroy›/‹destroy()›.`,
  d: `- **Kritik detay:** @Transactional, @Async, @Cacheable proxy'leri ‹postProcessAfterInitialization›'da sarılır; bu yüzden ‹@PostConstruct› içinde kendi transactional metodunu çağırırsan proxy henüz devrede değildir.
- Prototype bean'lerde Spring destroy callback'ini çağırmaz.
- Uygulama hazır olduğunda iş yapmak için ‹ApplicationRunner› veya ‹@EventListener(ApplicationReadyEvent.class)› kullan.`,
  tip: `BeanPostProcessor'ı “Spring'in AOP ve annotation sihrinin çoğunu yapan kanca” diye açıklamak akılda kalır.`,
  rel: ['be-spring-container', 'be-spring-aop'] },

{ id: 'be-spring-bean-scope', c: 'spring', p: 'P0', s: 1,
  q: `Bean scope'ları nelerdir? Singleton bir bean'e prototype bean enjekte edersen ne olur?`,
  a: `singleton (varsayılan, container başına tek), prototype (her istendiğinde yeni), web scope'ları: request, session, application, websocket. Singleton bean'e prototype enjekte edilirse injection bir kez yapıldığı için hep aynı prototype instance kullanılır. Çözüm: ‹ObjectProvider<T>›/‹Provider<T>› ile her seferinde çekmek, ‹@Lookup› metodu veya scoped proxy.`,
  code: `@Service
class ReportService {
  private final ObjectProvider<ReportBuilder> builders; // prototype
  ReportService(ObjectProvider<ReportBuilder> builders) { this.builders = builders; }
  Report build() { return builders.getObject().withDefaults().build(); } // her çağrıda yeni
}`,
  d: `Singleton bean'ler tüm request thread'leri arasında paylaşılır → **mutable instance alanı tutmamalı** (stateless olmalı). Request'e özel veriyi metot parametresiyle veya request scope ile taşı.`,
  tip: `“Singleton bean thread-safe midir?” sorusunun cevabı: “Spring bunu garanti etmez; stateless yazarsak thread-safe olur.”`,
  rel: ['be-oop-patterns-creational', 'be-spring-di'] },

{ id: 'be-spring-aop', c: 'spring', p: 'P0', s: 1,
  q: `Spring AOP nedir ve nasıl çalışır? Aspect, advice, pointcut, join point kavramlarını açıkla.`,
  a: `AOP, logging, transaction, security, caching gibi cross-cutting concern'leri iş kodundan ayırır. Aspect bu davranışı içeren modüldür; join point müdahale edilebilecek nokta (Spring'de sadece metot çağrısı); pointcut hangi join point'lerin seçileceğini tanımlayan ifade; advice ne zaman ne yapılacağı (@Before, @After, @AfterReturning, @AfterThrowing, @Around). Spring AOP runtime'da proxy (CGLIB/JDK) ile çalışır; @Transactional, @Async, @Cacheable, @PreAuthorize hep bu mekanizmadır.`,
  code: `@Aspect @Component
public class TimingAspect {
  @Around("@annotation(com.app.Timed)")
  public Object time(ProceedingJoinPoint pjp) throws Throwable {
    long t0 = System.nanoTime();
    try { return pjp.proceed(); }
    finally { log.info("{} {} ms", pjp.getSignature().toShortString(), (System.nanoTime() - t0) / 1_000_000); }
  }
}`,
  d: `- **Weaving** türleri: compile-time, load-time (AspectJ), runtime (Spring AOP proxy).
- Proxy tabanlı olmanın kısıtları: self-invocation yakalanmaz, private/final metotlar yakalanmaz, sadece Spring bean'lerinde çalışır. Bunlar gerekiyorsa tam AspectJ.
- Birden çok aspect'in sırası ‹@Order› ile belirlenir (ör. önce security, sonra transaction).`,
  tip: `AOP'yi mutlaka proxy ve self-invocation problemine bağla; Spring sorularının çoğu bu bilgiye dayanır.`,
  rel: ['be-oop-dynamic-proxy', 'be-data-transactional-selfinv', 'be-oop-cohesion-coupling'] },

{ id: 'be-spring-autoconfig', c: 'spring', p: 'P1', s: 1,
  q: `Spring Boot auto-configuration nasıl çalışır? Starter dependency ne demek?`,
  a: `‹@SpringBootApplication› = ‹@Configuration› + ‹@EnableAutoConfiguration› + ‹@ComponentScan›. Boot, ‹META-INF/spring/...AutoConfiguration.imports› dosyasındaki auto-config sınıflarını yükler; her biri ‹@ConditionalOnClass›, ‹@ConditionalOnMissingBean›, ‹@ConditionalOnProperty› gibi koşullarla classpath'e ve senin tanımladıklarına göre devreye girer. Kendi bean'ini tanımlarsan çoğu zaman ‹@ConditionalOnMissingBean› sayesinde varsayılan geri çekilir. Starter'lar uyumlu bağımlılık setleridir (‹spring-boot-starter-data-jpa› → Hibernate, HikariCP, Spring Data).`,
  d: `- Hangi auto-config'in neden açıldığını görmek için: ‹--debug› ile “Conditions Evaluation Report” veya Actuator ‹/actuator/conditions›.
- Belirli bir auto-config'i kapatmak: ‹@SpringBootApplication(exclude = DataSourceAutoConfiguration.class)›.
- Boot 2.7'den itibaren ‹spring.factories› yerine ‹AutoConfiguration.imports› kullanılır.`,
  tip: `Kendi şirket içi starter'ını yazdığını veya bir auto-config'i override ettiğini anlatabiliyorsan bunu mutlaka söyle.`,
  rel: ['be-spring-why', 'be-spring-config'] },

{ id: 'be-spring-config', c: 'spring', p: 'P1', s: 1,
  q: `application.yml, profiller, @Value ve @ConfigurationProperties nasıl kullanılır? Secret'ları nerede tutarsın?`,
  a: `Konfigürasyon application.properties/yml'de tutulur; ‹application-dev.yml›, ‹application-prod.yml› gibi profil dosyaları ‹spring.profiles.active› ile seçilir. ‹@Value("\${x}")› tekil değer için; ‹@ConfigurationProperties(prefix="app.payment")› tip güvenli, doğrulanabilir (‹@Validated›) ve gruplu ayarlar için tercih edilir. Secret'lar repoya yazılmaz: ortam değişkenleri, Kubernetes Secret, Vault veya cloud secret manager kullanılır.`,
  code: `@ConfigurationProperties(prefix = "app.payment")
@Validated
public record PaymentProps(@NotBlank String baseUrl, @NotNull Duration timeout, int maxRetries) {}

# application.yml
app:
  payment:
    base-url: https://api.example.com
    timeout: 2s
    max-retries: 3
# Ortam değişkeni ile override: APP_PAYMENT_TIMEOUT=5s`,
  d: `**Öncelik sırası** (yüksekten düşüğe, kısaltılmış): komut satırı argümanları → ortam değişkenleri → profil yml → varsayılan yml. Relaxed binding sayesinde ‹APP_PAYMENT_BASE_URL› ortam değişkeni ‹app.payment.base-url›'e eşlenir.`,
  tip: `12-factor app prensibi: “konfigürasyon koddan ayrı, ortamdan gelir.” Docker/K8s deneyiminle bağla.`,
  rel: ['be-ops-env-config', 'be-spring-autoconfig'] },

{ id: 'be-spring-request-flow', c: 'spring', p: 'P0', s: 1,
  q: `Bir HTTP isteği Spring Boot uygulamasında hangi katmanlardan geçer? DispatcherServlet'in rolü nedir?`,
  a: `İstek → gömülü Tomcat (connector, thread pool) → Servlet Filter zinciri (encoding, CORS, Spring Security) → DispatcherServlet (front controller) → HandlerMapping doğru controller metodunu bulur → HandlerInterceptor ‹preHandle› → HandlerAdapter metodu çağırır (argument resolver'lar: @PathVariable, @RequestBody + HttpMessageConverter/Jackson, @Valid) → Controller → Service → Repository → dönüş değeri message converter ile JSON'a çevrilir → ‹postHandle›/‹afterCompletion› → filtreler → client.`,
  d: `- Exception'lar ‹HandlerExceptionResolver› tarafından yakalanır; ‹@ControllerAdvice› burada devreye girer.
- Spring Security bir Servlet Filter'dır (‹DelegatingFilterProxy› → ‹FilterChainProxy›) ve DispatcherServlet'ten **önce** çalışır; bu yüzden auth hataları ‹@ControllerAdvice›'a ulaşmaz (AuthenticationEntryPoint/AccessDeniedHandler ile yönetilir).
- Tomcat varsayılan olarak 200 worker thread kullanır (‹server.tomcat.threads.max›).`,
  tip: `Akışı bir sıra halinde ezbere söylemek yerine, “auth hatası neden ControllerAdvice'a düşmüyor?” gibi pratik bir sonucunu anlat.`,
  rel: ['be-spring-filter-interceptor', 'be-spring-mvc', 'be-sec-filter-chain'] },

{ id: 'be-spring-filter-interceptor', c: 'spring', p: 'P1', s: 1,
  q: `Filter ile HandlerInterceptor arasındaki fark nedir? Hangisini ne için kullanırsın?`,
  a: `Filter Servlet API seviyesindedir; DispatcherServlet'ten önce çalışır, statik kaynaklar dahil tüm istekleri görür, request/response'u sarabilir (body loglama, CORS, security, correlation-id). Interceptor Spring MVC seviyesindedir; hangi handler'ın (controller metodunun) çalışacağını bilir; ‹preHandle›, ‹postHandle› (view render'dan önce, hata yoksa), ‹afterCompletion› (her durumda) metotları vardır — handler'a özel yetki, zamanlama, locale gibi işler için.`,
  code: `@Component
public class CorrelationIdFilter extends OncePerRequestFilter {
  @Override
  protected void doFilterInternal(HttpServletRequest req, HttpServletResponse res, FilterChain chain)
      throws ServletException, IOException {
    String id = Optional.ofNullable(req.getHeader("X-Request-Id")).orElse(UUID.randomUUID().toString());
    MDC.put("requestId", id);
    res.setHeader("X-Request-Id", id);
    try { chain.doFilter(req, res); } finally { MDC.remove("requestId"); }
  }
}`,
  tip: `Node/NestJS deneyimin varsa “Filter ≈ Express middleware, Interceptor ≈ NestJS interceptor/guard” benzetmesi yapabilirsin.`,
  rel: ['be-spring-request-flow', 'be-ops-logging'] },

{ id: 'be-spring-mvc', c: 'spring', p: 'P0', s: 1,
  q: `Spring MVC ile REST controller yazarken kullandığın temel annotation'lar ve ResponseEntity'nin rolü nedir?`,
  a: `‹@RestController›, ‹@RequestMapping› (base path), ‹@GetMapping/@PostMapping/@PutMapping/@PatchMapping/@DeleteMapping›, ‹@PathVariable› (URL segmenti), ‹@RequestParam› (query), ‹@RequestBody› (JSON body → DTO, Jackson ile), ‹@RequestHeader›, ‹@Valid›. ‹ResponseEntity› status kodu, header ve body'yi birlikte kontrol etmeyi sağlar (ör. 201 Created + Location header).`,
  code: `@RestController
@RequestMapping("/api/v1/orders")
@RequiredArgsConstructor
class OrderController {
  private final OrderService service;

  @PostMapping
  ResponseEntity<OrderDto> create(@Valid @RequestBody CreateOrderRequest req, UriComponentsBuilder uri) {
    OrderDto created = service.create(req);
    return ResponseEntity.created(uri.path("/api/v1/orders/{id}").build(created.id())).body(created);
  }

  @GetMapping
  Page<OrderDto> list(@RequestParam(defaultValue = "PAID") OrderStatus status, Pageable pageable) {
    return service.list(status, pageable);
  }
}`,
  d: `MVC deseni: Model (veri/iş), View (sunum), Controller (istek yönlendirme). REST API'de “view” JSON'dur. Alternatifler: MVVM, MVP, frontend'de Flux/unidirectional data flow. Controller ince tutulur; iş kuralı serviste yaşar.`,
  tip: `Controller'da entity döndürmemeyi (DTO kullanmayı) ve doğru status kodlarını (201, 204, 404, 409) vurgula.`,
  rel: ['be-spring-validation', 'be-spring-dto', 'be-api-rest'] },

{ id: 'be-spring-validation', c: 'spring', p: 'P1', s: 1,
  q: `Spring'de request validation nasıl yapılır? @Valid ile @Validated farkı nedir? Neden entity üzerinde validation yapılmaz?`,
  a: `Jakarta Bean Validation annotation'ları (‹@NotNull›, ‹@NotBlank›, ‹@Size›, ‹@Email›, ‹@Min/@Max›, ‹@Past/@Future›, ‹@Positive›) DTO alanlarına konur; controller parametresinde ‹@Valid› ile tetiklenir, hata olursa ‹MethodArgumentNotValidException› fırlar ve global handler 400 döner. ‹@Valid› standarttır ve nested nesnelerde cascade için kullanılır; Spring'in ‹@Validated›'ı sınıf seviyesinde method validation (servis parametreleri, @RequestParam/@PathVariable) ve validation group'larını destekler.`,
  code: `public record CreateUserRequest(
    @NotBlank @Size(max = 50) String name,
    @NotBlank @Email String email,
    @NotNull @Valid AddressDto address) {}

// Özel kural için custom constraint
@Constraint(validatedBy = JapanesePhoneValidator.class)
@Target(FIELD) @Retention(RUNTIME)
public @interface JapanesePhone { String message() default "{phone.invalid}"; Class<?>[] groups() default {}; Class<? extends Payload>[] payload() default {}; }`,
  d: `- Entity'de validation yapmak persistence modelini API sözleşmesine bağlar; create ve update farklı kurallar isteyebilir → ayrı request DTO'ları.
- Hata mesajlarını ‹messages.properties›'e taşımak i18n (ör. Japonca/İngilizce) sağlar.
- Bean Validation format/şekil kontrolüdür; “email zaten kayıtlı mı?” gibi iş kuralları serviste kontrol edilir (ve DB unique constraint ile garanti altına alınır).`,
  tip: `“Validation tek katmanda değil: DTO'da format, serviste iş kuralı, DB'de constraint” — savunmacı tasarım.`,
  imp: { cur: `Annotation listesi ve entity'de validation yapmama gerekçesi doğru.`,
    miss: `“@Valid sadece @RequestBody içinde çalışır” ifadesi eksik/yanlış: ‹@ModelAttribute› ve nested alanlarda da çalışır; ‹@RequestParam›/‹@PathVariable› doğrulaması için sınıfta ‹@Validated› (Spring 6.1+ built-in method validation) gerekir.`,
    better: `@Valid'in standart ve cascade için, @Validated'ın Spring'e özel group ve method-level validation için olduğunu söyle.` },
  rel: ['be-spring-exception-handling', 'be-spring-dto'] },

{ id: 'be-spring-exception-handling', c: 'spring', p: 'P0', s: 1,
  q: `Spring Boot'ta global exception handling nasıl yapılır? Hata response formatın nasıl olmalı?`,
  a: `‹@RestControllerAdvice› sınıfında ‹@ExceptionHandler› metotlarıyla exception tipine göre tutarlı HTTP status ve body döndürülür. Spring 6'dan itibaren RFC 9457 (eski 7807) Problem Details formatı ‹ProblemDetail› ile yerleşik gelir. İç exception mesajları ve stack trace istemciye dönmez; loglanır ve bir correlation id ile eşleştirilir.`,
  code: `@RestControllerAdvice
class ApiExceptionHandler {
  @ExceptionHandler(EntityNotFoundException.class)
  ProblemDetail notFound(EntityNotFoundException ex) {
    return ProblemDetail.forStatusAndDetail(HttpStatus.NOT_FOUND, ex.getMessage());
  }
  @ExceptionHandler(MethodArgumentNotValidException.class)
  ProblemDetail invalid(MethodArgumentNotValidException ex) {
    var pd = ProblemDetail.forStatus(HttpStatus.BAD_REQUEST);
    pd.setProperty("errors", ex.getFieldErrors().stream()
        .map(e -> Map.of("field", e.getField(), "message", e.getDefaultMessage())).toList());
    return pd;
  }
  @ExceptionHandler(Exception.class)
  ProblemDetail unexpected(Exception ex) {
    log.error("Unexpected error", ex);
    return ProblemDetail.forStatusAndDetail(HttpStatus.INTERNAL_SERVER_ERROR, "Unexpected error");
  }
}`,
  tip: `4xx (istemci hatası) ve 5xx (sunucu hatası) ayrımını doğru yapmak, monitoring ve alarm için de önemlidir: 5xx alarm üretir, 4xx genelde üretmez.`,
  imp: { cur: `@ControllerAdvice, ResponseEntity ve “gerçek mesajı client'a döndürme” önerisi doğru.`,
    miss: `“500 yerine 400 serisi hataları tercih et” ifadesi yanlış anlaşılabilir: status kodu hatanın gerçek doğasını yansıtmalıdır; sunucu hatasını 400 olarak döndürmek monitoring'i yanıltır. ProblemDetail standardı da eksik.`,
    better: `“İstemci kaynaklı hatalarda 4xx, beklenmeyen hatalarda 5xx; gövde formatı ProblemDetail ile standart.”` },
  rel: ['be-lang-exceptions', 'be-spring-validation', 'be-api-status-codes'] },

{ id: 'be-spring-dto', c: 'spring', p: 'P1', s: 1,
  q: `Neden entity yerine DTO döndürürsün? Mapping'i nasıl yaparsın (manuel, MapStruct, ModelMapper)?`,
  a: `Entity'yi API'ye açmak persistence modelini sözleşmeye bağlar, hassas alanları (password hash) sızdırabilir, lazy ilişkilerde LazyInitializationException veya sonsuz JSON recursion'a yol açar ve over-fetching yapar. DTO, API'nin ihtiyaç duyduğu şekli tanımlar. Mapping: basit yapılarda manuel/record constructor; büyük projelerde compile-time kod üreten MapStruct (hızlı, tip güvenli). Reflection tabanlı ModelMapper runtime'da yavaş ve hataları geç gösterir.`,
  code: `@Mapper(componentModel = "spring")
public interface OrderMapper {
  @Mapping(target = "customerName", source = "customer.name")
  OrderDto toDto(Order order);
}

// Okuma tarafında entity hiç yüklemeden doğrudan projection:
@Query("select new com.app.OrderSummary(o.id, o.total, o.status) from Order o where o.customer.id = :cid")
List<OrderSummary> findSummaries(Long cid);`,
  tip: `Okuma tarafında DTO projection kullanmanın hem N+1 hem performans sorunlarını azalttığını ekle.`,
  rel: ['be-spring-mvc', 'be-data-n-plus-one', 'be-arch-layered'] },

{ id: 'be-spring-async', c: 'spring', p: 'P1', s: 1,
  q: `@Async nasıl çalışır? @Transactional ile birlikte kullanırken nelere dikkat edilmeli?`,
  a: `‹@EnableAsync› ile açılır; ‹@Async› metot proxy üzerinden çağrıldığında ayrı bir thread'de (TaskExecutor) çalışır; ‹void› veya ‹CompletableFuture› döner. Proxy tabanlı olduğu için self-invocation'da çalışmaz. Transaction context ve SecurityContext ThreadLocal'da tutulduğu için yeni thread'e taşınmaz: @Async metot çağıranın transaction'ının parçası değildir, hatta çağıranın transaction'ı henüz commit edilmemiş veriyi göremeyebilir.`,
  code: `@Service
class NotificationService {
  @Async("mailExecutor")
  public CompletableFuture<Void> sendWelcome(Long userId) { ... }
}

// Daha güvenli: commit sonrası tetikle
@TransactionalEventListener(phase = AFTER_COMMIT)
@Async
public void onUserRegistered(UserRegistered e) { mailService.sendWelcome(e.userId()); }`,
  d: `- void @Async metottaki exception çağırana dönmez; ‹AsyncUncaughtExceptionHandler› tanımla.
- Spring Boot 2.1+ auto-configured ‹ThreadPoolTaskExecutor› (‹spring.task.execution.pool.*›) kullanır; ayrı işler için ayrı, isimlendirilmiş executor tanımla.
- Uygulama kapanırken kuyruktaki iş kaybolabilir; kritik işler için kalıcı kuyruk (RabbitMQ/Kafka/DB outbox) gerekir.`,
  tip: `“Kaybolmaması gereken iş için @Async değil kalıcı kuyruk kullanırım” demek production bilincini gösterir.`,
  imp: { cur: `Self-invocation, exception'ın ana akışa dönmemesi ve transaction context kaybı doğru tespit edilmiş.`,
    miss: `“Spring Boot @Async'te SimpleAsyncTaskExecutor kullanır” ifadesi güncel değil: Spring Boot 2.1'den beri auto-configured ThreadPoolTaskExecutor (‹applicationTaskExecutor›) kullanılır; düz Spring'de executor tanımlanmazsa SimpleAsyncTaskExecutor devreye girer ve her görev için yeni thread açar.`,
    better: `Boot'ta havuz ayarlarını ‹spring.task.execution.pool.*› ile yaptığını ve kritik işleri kalıcı kuyruğa koyduğunu söyle.` },
  rel: ['be-data-transactional', 'be-conc-executor', 'be-lang-references'] },

{ id: 'be-spring-scheduling', c: 'spring', p: 'P2', s: 0,
  q: `@Scheduled ile cron job yazarken birden fazla instance'ta aynı işin iki kez çalışmasını nasıl önlersin?`,
  a: `‹@Scheduled› her instance'ta ayrı çalışır; 3 pod varsa iş 3 kez çalışır. Çözümler: dağıtık kilit (ShedLock — DB/Redis tabanlı), işi tek bir scheduler/worker servisine taşımak, Kubernetes CronJob, ya da işi idempotent yapıp DB'de “claim” mantığıyla (‹SELECT ... FOR UPDATE SKIP LOCKED›) parçaları paylaştırmak.`,
  code: `@Scheduled(cron = "0 0 3 * * *", zone = "Asia/Tokyo")
@SchedulerLock(name = "dailySettlement", lockAtMostFor = "PT30M", lockAtLeastFor = "PT1M")
public void dailySettlement() { settlementService.run(LocalDate.now(TOKYO)); }`,
  sc: `Scraping/cron deneyimiyle bağla: “Çöken job'ın yeniden başlatılması ve aynı işin iki kez çalışmaması için Redis kilidi + idempotent işlem kullandık.”`,
  tip: `Zaman dilimini (‹zone›) açıkça belirtmek Japonya'daki bir sunucu/UTC konteyner farkında hayat kurtarır.`,
  rel: ['be-api-background-jobs', 'be-api-idempotency'] },

/* ---------------- SECURITY ---------------- */
{ id: 'be-sec-authn-authz', c: 'sec', p: 'P0', s: 1,
  q: `Authentication ve authorization farkı nedir? RBAC ile permission tabanlı yetkilendirme nasıl modellenir?`,
  a: `Authentication “sen kimsin?” sorusudur (kimlik doğrulama: parola, token, OAuth). Authorization “bunu yapmaya yetkin var mı?” sorusudur. RBAC'te kullanıcıya rol atanır, rol yetkileri belirler. Fine-grained modelde rol → permission (‹order:refund›) eşlenir ve kontrol permission üzerinden yapılır; ayrıca kaynak sahipliği (“sadece kendi siparişini görebilir”) gibi nesne seviyesinde kontroller gerekir.`,
  code: `@PreAuthorize("hasAuthority('order:refund')")
public void refund(Long orderId) { ... }

@PreAuthorize("@orderSecurity.isOwner(#orderId, authentication)")
public OrderDto get(Long orderId) { ... } // nesne seviyesinde (IDOR koruması)`,
  d: `- Spring Security'de ‹hasRole("ADMIN")› otomatik olarak ‹ROLE_ADMIN› authority'sini arar; ‹hasAuthority› prefix eklemez.
- 401 Unauthorized = kimlik doğrulanmadı; 403 Forbidden = doğrulandı ama yetkisi yok.
- En sık güvenlik açığı (OWASP #1): **Broken Access Control** — id'yi değiştirip başkasının verisine erişmek (IDOR).`,
  tip: `401 vs 403 farkını ve IDOR'u söylemek güvenlik farkındalığını hemen gösterir.`,
  rel: ['be-sec-filter-chain', 'be-sec-jwt'] },

{ id: 'be-sec-filter-chain', c: 'sec', p: 'P1', s: 1,
  q: `Spring Security nasıl çalışır? SecurityFilterChain, AuthenticationManager, UserDetailsService ve SecurityContextHolder rollerini açıkla.`,
  a: `Spring Security, DispatcherServlet'ten önce çalışan bir filter zinciridir (DelegatingFilterProxy → FilterChainProxy → SecurityFilterChain). Kimlik bilgisi bir filter tarafından alınır, AuthenticationManager (ProviderManager) uygun AuthenticationProvider'a devreder; provider kullanıcıyı UserDetailsService ile yükler, PasswordEncoder ile parolayı doğrular. Başarılı Authentication nesnesi SecurityContextHolder'a (varsayılan ThreadLocal) konur; sonraki katmanlar ve ‹@PreAuthorize› buradan okur.`,
  code: `@Bean
SecurityFilterChain api(HttpSecurity http, JwtAuthFilter jwt) throws Exception {
  return http
      .csrf(csrf -> csrf.disable())            // stateless, cookie kullanmayan API için
      .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
      .authorizeHttpRequests(a -> a
          .requestMatchers("/api/auth/**", "/actuator/health").permitAll()
          .requestMatchers(HttpMethod.DELETE, "/api/**").hasRole("ADMIN")
          .anyRequest().authenticated())
      .addFilterBefore(jwt, UsernamePasswordAuthenticationFilter.class)
      .build();
}`,
  d: `- Spring Security 6 / Boot 3'te ‹WebSecurityConfigurerAdapter› kaldırıldı; lambda DSL ile ‹SecurityFilterChain› bean'i tanımlanır.
- Kullanım yöntemleri: in-memory (demo), JDBC, özel UserDetailsService (gerçek projeler), JWT resource server, OAuth2/OIDC login, method-level security, role hierarchy.
- PasswordEncoder: BCrypt (veya Argon2); parolalar asla geri çözülebilir şekilde saklanmaz (encoding değil **hashing**).`,
  tip: `Auth hatalarının @ControllerAdvice'a değil AuthenticationEntryPoint'e düştüğünü bilmek pratik deneyim gösterir.`,
  imp: { cur: `Bileşenler ve JwtFilter adım adım iyi açıklanmış.`,
    miss: `“BCrypt en yaygın güvenli şifreleme algoritmasıdır” ifadesi terim olarak yanlış: BCrypt şifreleme (encryption) değil, tek yönlü, salt'lı ve yavaşlatılmış bir **hash** fonksiyonudur.`,
    better: `“Parolaları BCrypt/Argon2 ile hash'leriz; şifreleme geri çözülebilir, hash çözülemez.”` },
  rel: ['be-sec-jwt', 'be-spring-request-flow', 'be-sec-authn-authz'] },

{ id: 'be-sec-jwt', c: 'sec', p: 'P0', s: 1,
  q: `JWT nedir, nasıl doğrulanır? Access/refresh token akışını ve JWT'nin zayıf yönlerini anlat.`,
  a: `JWT, header.payload.signature şeklinde Base64URL ile kodlanmış, imzalı bir token'dır. Sunucu imzayı (HS256 paylaşılan secret veya RS256/ES256 public key) ve ‹exp›, ‹iss›, ‹aud› claim'lerini doğrular; session tutmadığı için stateless ve yatay ölçeklemeye uygundur. Payload şifreli değildir, herkes okuyabilir: hassas veri konmaz. Kısa ömürlü access token (5–15 dk) + uzun ömürlü, rotate edilen refresh token kullanılır. Zayıf yönü: süresi dolmadan iptal etmek zordur (denylist, kısa TTL, token versiyonu gerekir).`,
  d: `**Güvenli kullanım:**
- Algoritmayı sabitle (‹alg: none› ve algoritma karışıklığı saldırıları).
- Tarayıcıda access token'ı localStorage'a koymak XSS'te çalınmasına yol açar; daha güvenli seçenek **HttpOnly + Secure + SameSite** cookie (bu durumda CSRF koruması tekrar gündeme gelir) veya access token'ı bellekte, refresh token'ı HttpOnly cookie'de tutmak.
- Refresh token rotation + yeniden kullanım tespiti (çalınan refresh token kullanılırsa tüm oturum zincirini iptal et).
- Mikroservislerde RS256 tercih edilir: auth servisi private key ile imzalar, diğer servisler JWKS endpoint'inden public key alıp doğrular.`,
  code: `// Spring Security resource server ile (kendi filter'ını yazmana gerek yok)
spring.security.oauth2.resourceserver.jwt.issuer-uri=https://auth.example.com/

http.oauth2ResourceServer(o -> o.jwt(Customizer.withDefaults()));`,
  tip: `“JWT session'ın her durumda daha iyisi değildir; tek monolit + aynı domain web uygulamasında server-side session (Redis'te) daha basit ve iptal edilebilir” demek olgun bir trade-off'tur.`,
  imp: { cur: `Yapı (header/payload/signature), stateless avantajı, refresh token ve blacklisting doğru anlatılmış.`,
    miss: `İki önemli hata: (1) “imzalı ve şifreli bir token” — standart JWT (JWS) sadece imzalıdır, şifreli değildir; payload Base64 ile herkes tarafından okunabilir (şifreli olanı JWE'dir). (2) “Client JWT'yi genelde localStorage'da saklar” — yaygın ama XSS'e açık bir pratik; güvenlik açısından önerilmez.`,
    better: `“JWT imzalıdır, bu yüzden değiştirilemez ama okunabilir; içine hassas veri koymam. Tarayıcıda HttpOnly cookie tercih ederim.”` },
  rel: ['be-sec-session-oauth', 'be-sec-csrf-cors-xss', 'be-sec-filter-chain'] },

{ id: 'be-sec-session-oauth', c: 'sec', p: 'P1', s: 1,
  q: `Session tabanlı auth, JWT ve OAuth2/OpenID Connect arasındaki fark nedir?`,
  a: `Session: sunucu oturumu saklar (bellek/Redis), tarayıcı sadece session id cookie'si taşır; iptal kolay, ama paylaşılan session store gerekir. JWT: durum token'ın içindedir; sunucu stateless, iptal zor. OAuth2 bir yetkilendirme (delegation) protokolüdür: üçüncü taraf uygulamaya kullanıcının kaynaklarına sınırlı erişim verir (access token). OpenID Connect, OAuth2 üzerine kimlik katmanı ekler (ID token) ve “Google ile giriş” / SSO için kullanılır.`,
  d: `- Tarayıcı tabanlı SPA'lar için önerilen akış: **Authorization Code + PKCE** (implicit flow artık önerilmez).
- Servisten servise: **Client Credentials** flow.
- Kendi auth sunucunu yazmak yerine Keycloak, Auth0, Cognito veya Spring Authorization Server kullanmak tipik karardır.`,
  tip: `OAuth2'nin bir authentication protokolü olmadığını, kimlik için OIDC gerektiğini söylemek sık yapılan bir hatayı düzeltir.`,
  rel: ['be-sec-jwt', 'be-arch-api-gateway'] },

{ id: 'be-sec-csrf-cors-xss', c: 'sec', p: 'P0', s: 1,
  q: `CSRF, CORS ve XSS nedir? Her birine karşı nasıl korunursun?`,
  a: `CSRF: kullanıcının tarayıcısındaki otomatik gönderilen cookie'yi kullanarak başka bir sitenin onun adına istek attırmasıdır; korunma: SameSite cookie, CSRF token, state değiştiren işlemlerde GET kullanmamak. CORS bir saldırı değil, tarayıcının same-origin policy'sini kontrollü gevşetme mekanizmasıdır; sunucu ‹Access-Control-Allow-Origin› ile hangi origin'lere izin verdiğini bildirir. XSS: saldırganın sayfaya script enjekte etmesidir; korunma: output encoding/escaping, girdi sanitize, Content-Security-Policy, HttpOnly cookie.`,
  d: `- **CSRF'i kapatmak** sadece cookie tabanlı kimlik doğrulama kullanmayan (Authorization header ile token gönderen) stateless API'lerde güvenlidir.
- **CORS** sunucuya gelen isteği engellemez; tarayıcının cevabı JS'e vermesini engeller. Postman/curl CORS'a takılmaz. Credential'lı isteklerde ‹*› origin kullanılamaz. Preflight (OPTIONS) karmaşık isteklerde gönderilir.
- **XSS türleri:** stored, reflected, DOM-based. React varsayılan olarak escape eder ama ‹dangerouslySetInnerHTML› riskli.
- **SQL Injection** için prepared statement/parametreli sorgu (JPA parametreleri) kullan; string birleştirme ile sorgu kurma.`,
  code: `@Bean
CorsConfigurationSource cors() {
  var c = new CorsConfiguration();
  c.setAllowedOrigins(List.of("https://app.example.com"));
  c.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE"));
  c.setAllowCredentials(true);
  var src = new UrlBasedCorsConfigurationSource();
  src.registerCorsConfiguration("/api/**", c);
  return src;
}`,
  tip: `“CORS güvenlik önlemi değil, tarayıcı politikasıdır; API'yi CORS ile koruduğumu düşünmem” cümlesi çok değerli.`,
  imp: { cur: `Tanımlar doğru, strip vs sanitize ayrımı güzel.`,
    miss: `CORS'un sunucu tarafını koruyan bir mekanizma olmadığı, CSRF'in ne zaman kapatılabileceği ve CSP belirtilmemiş.`,
    better: `Her tehdidi “saldırı vektörü → korunma” formatında anlat.` },
  rel: ['be-sec-jwt', 'be-api-rate-limit'] },

{ id: 'be-sec-owasp', c: 'sec', p: 'P1', s: 0,
  q: `Bir backend API'yi güvenli hale getirmek için hangi önlemleri alırsın? (OWASP Top 10 bakışı)`,
  a: `Erişim kontrolünü her endpoint'te ve nesne seviyesinde yap (IDOR), parametreli sorgularla injection'ı önle, parolaları BCrypt/Argon2 ile hash'le, TLS zorunlu kıl, secret'ları koddan çıkar, girdi doğrula ve çıktıyı encode et, rate limiting ve brute-force koruması ekle, bağımlılık açıklarını tara (OWASP Dependency-Check, Snyk, Dependabot), hassas veriyi loglama, güvenlik header'larını (HSTS, CSP) ayarla, hataları detaysız döndür ve audit log tut.`,
  d: `Ek olarak: mass assignment'a karşı DTO kullan (istemci ‹role=ADMIN› gönderemesin), dosya yüklemede tip/boyut kontrolü, SSRF'e karşı dış URL çağrılarını allowlist ile sınırla, en az yetki prensibiyle DB kullanıcıları.`,
  tip: `Scraping/automation geçmişin varsa SSRF ve bot korumasını (rate limit, CAPTCHA) kendi deneyiminden örnekle.`,
  rel: ['be-sec-csrf-cors-xss', 'be-api-rate-limit', 'be-ops-cicd-security'] }
);
