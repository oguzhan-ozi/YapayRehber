window.registerTopic({
  id: "agentic-rag",
  order: 5,
  checklistOrder: 4,
  title: "Agentic RAG",
  checklistTitle: "Agentic RAG öğrenilecek",
  defaultCompleted: false,
  badge: "Ajan + RAG",
  description:
    "Sabit ve tek atımlık klasik RAG boru hatlarından, ne zaman ve hangi kaynaktan arama yapacağına karar veren, getirdiği bilgiyi denetleyen ve çok adımlı araştırma yürüten Agentic RAG mimarisine geçiş.",
  lessons: [
    {
      id: "klasik-rag-sinirlari-vs-agentic-rag",
      title: "1. Klasik (Naive) RAG'ın Sınırları vs Agentic RAG Mimarisi",
      summary:
        "Klasik RAG her soruda aynı doğrusal 'Ara -> Yapıştır -> Yanıtla' boru hattını körü körüne çalıştırırken; Agentic RAG arama sürecini karar verebilen, sonuçları doğrulayan ve gerekirse yeniden arayan dinamik bir döngüye dönüştürür.",
      sections: [
        {
          heading: "Tek Atımlık (One-Shot) Boru Hattı Neden Yetmez?",
          paragraphs: [
            "Klasik (Naive veya sabit akışlı) RAG sistemleri <strong>doğrusal bir DAG (Yönlü Çevrimsiz Çizge)</strong> gibi çalışır: Kullanıcı ne sorarsa sorsun sorguyu vektörleştirir, veritabanından <code>Top-5</code> parçayı çeker, prompt'a ekler ve tek seferde yanıt üretir. Kullanıcı <em>'Merhaba, nasılsın?'</em> dediğinde bile gereksiz yere vektör araması yapar; tam tersine 4 farklı raporu çapraz kontrol etmesi gereken zor bir soruda ise ilk gelen yetersiz 5 parçayla yetinip eksik yanıt verir!",
            "<strong>Agentic RAG</strong>, Retrieval katmanının başına ve ortasına bir <strong>karar verici kontrol döngüsü (ajan beyni)</strong> yerleştirir. Arama artık sabit bir ön adım değil, ajanın ihtiyaç duydukça farklı parametrelerle tekrar tekrar çağırabildiği bir <strong>araçtır (Tool)</strong>."
          ],
          bullets: [
            "<strong>Dinamik Arama Kararı:</strong> Ajan sorunun genel bilgi veya selamlaşma olduğunu anlarsa hiç arama yapmaz (sıfır gecikme ve gürültü).",
            "<strong>Öz-Değerlendirme Döngüsü:</strong> İlk aramada gelen belgeler soruyu yanıtlamaya yetmiyorsa ajan sorguyu yeniden formüle edip ikinci bir arama başlatır.",
            "<strong>Çoklu Veri Kaynağı Orkestrasyonu:</strong> Tek bir vektör veritabanına mahkûm kalmaz; PDF vektör indeksi, PostgreSQL tablosu, Graph DB ve canlı Web API'sini aynı soruda birleştirebilir."
          ],
          diagram:
            "KLASİK (DOĞRUSAL) RAG:\n" +
            "Soru ──► Vektör Arama (Tek Hak!) ──► Top-K Chunk ──► LLM ──► Yanıt (Eksikse bile biter)\n\n" +
            "AGENTIC RAG (DÖNGÜSEL & KARAR VERİCİ):\n" +
            "Soru ──► [Ajan Planlayıcı] ──► Hangi Kaynak? (Vector / SQL / Web / Arama Yok)\n" +
            "               ▲                                    │\n" +
            "               │ Sorguyu İyileştir & Tekrar Ara     ▼\n" +
            "         [Kanıt Yeterli mi?] ◄──── Hayır ──── [Sonuç Değerlendirici (Grader)]\n" +
            "               │ Evet\n" +
            "               ▼\n" +
            "     Doğrulanmış Sentez Yanıt",
          table: {
            headers: ["Boyut", "Klasik (Linear) RAG", "Agentic RAG"],
            rows: [
              ["Kontrol Akışı", "Sabit, tek yönlü (Statik Pipeline)", "Koşullu, döngüsel (State Machine / Agent Loop)"],
              ["Arama Sayısı", "Her zaman tam 1 kez", "0 kez (gereksizse) veya 1..N kez (çok adımlıysa)"],
              ["Hatalı Arama Tepkisi", "Yanlış bağlamla yanıt üretir veya tıkanır", "Sorguyu yeniden yazar, filtreyi gevşetir veya fallback kaynağa geçer"],
              ["Veri Kaynağı", "Genelde tek bir Vector DB koleksiyonu", "Vector DB + SQL + Knowledge Graph + Canlı API'ler"],
              ["Gecikme (Latency) & Maliyet", "Düşük ve öngörülebilir (~0.8 - 2 sn)", "Değişken (~1.5 - 8 sn; maxSteps sınırı gerektirir)"]
            ]
          }
        },
        {
          heading: "Ne Zaman Klasik RAG, Ne Zaman Agentic RAG Seçilmeli?",
          paragraphs: [
            "Mühendislikte her sorunu otonom ajanla çözmeye çalışmak aşırı mühendislik (over-engineering) tuzağıdır. Sorularınız tek bir bilgi tabanından (ör. SSS kılavuzu) tek adımda yanıtlanabiliyorsa ve 1 saniyenin altında yanıt süresi şartsa iyi ayarlanmış bir <strong>Hybrid + Rerank Klasik RAG</strong> hem daha ucuz hem daha kararlıdır.",
            "Ancak sorularınız <strong>sayısal agregasyon + metin yorumu</strong> içeriyorsa (<em>'Son çeyrekte en çok iade edilen 3 ürünün müşteri şikayet özetleri neler?'</em>), belirsiz sorguların netleştirilmesi gerekiyorsa veya yanlış bilgi vermenin maliyeti yüksekse (finans, hukuk, kurumsal analitik) <strong>Agentic RAG</strong> kaçınılmazdır."
          ],
          callout: {
            type: "tip",
            title: "Hibrit Üretim Pratiği: Kademeli Yükseltme (Tiered Escalation)",
            text: "En başarılı üretim sistemleri soruyu önce hafif bir sınıflandırıcıdan geçirir: Soruların %70'ini oluşturan basit soruları hızlı Klasik RAG ile 1 saniyede çözer; yalnızca karmaşık %30'luk dilimi çok adımlı Agentic RAG döngüsüne devreder."
          },
          example: {
            title: "Örnek: Agentic RAG Karar Döngüsü Yapılandırması",
            language: "json",
            code: JSON.stringify(
              {
                goal: "2024 Q4 iade oranı en yüksek ürün kategorisini SQL'den bul ve o kategorideki iade politikası istisnalarını dokümanlardan çıkar.",
                pattern: "ReAct",
                tools: ["sql_analytics_db", "policy_vector_search", "citation_verifier"],
                maxSteps: 5,
                guardrails: ["Sadece doğrulanmış kaynaklara atıf yap", "SQL sorgularında yalnızca SELECT izni"]
              },
              null,
              2
            ),
            explanation:
              "Klasik bir vektör veritabanı 'iade oranı en yüksek kategori' hesabını (SUM/COUNT/GROUP BY) yapamaz. Agentic RAG önce SQL aracını, ardından elde ettiği kategori adıyla vektör arama aracını sırayla çalıştırır.",
            tryIt: {
              mode: "agent",
              title: "Kendin Dene: Agentic RAG Çoklu Araç Simülasyonu",
              starterCode: JSON.stringify(
                {
                  goal: "2024 Q4 iade oranı en yüksek ürün kategorisini SQL'den bul ve bu kategorinin garanti/iade istisnalarını bilgi tabanından getir.",
                  pattern: "ReAct",
                  tools: ["sql_analytics_db", "policy_vector_search", "citation_verifier"],
                  maxSteps: 5,
                  guardrails: ["Yalnızca salt-okunur SELECT sorgusu", "Kaynak belgesi olmadan iddia üretme"]
                },
                null,
                2
              ),
              hint: "goal veya tools dizisini değiştirip Çalıştır ❯ butonuna tıklayarak ajanın adım adım düşünme ve arama izini inceleyin."
            }
          }
        }
      ],
      quiz: [
        {
          question: "Klasik (Naive) RAG ile Agentic RAG arasındaki en temel mimari fark nedir?",
          options: [
            "Agentic RAG hiç vektör veritabanı kullanmaz",
            "Klasik RAG sabit ve tek geçişli bir boru hattıyken, Agentic RAG arama kararını, kaynak seçimini ve sonuç doğrulamasını geri beslemeli bir döngü içinde yönetir",
            "Klasik RAG yalnızca Python'da, Agentic RAG yalnızca C++'ta çalışır",
            "Agentic RAG'da LLM kullanılmaz"
          ],
          correctIndex: 1,
          explanation:
            "Agentic RAG, bilgi getirme işlemini statik bir ön adım olmaktan çıkarıp ajanın sonuçları değerlendirerek yineleyebildiği dinamik bir kontrol döngüsüne dönüştürür."
        },
        {
          question: "'Geçen ay toplam kaç yeni abone kazandık?' gibi matematiksel sayım/toplam gerektiren bir soruda salt vektör tabanlı Klasik RAG neden başarısız olur?",
          options: [
            "Vektör araması sadece Top-K metin parçası getirir; binlerce satır üzerinde COUNT/SUM gibi bütünsel tablo agregasyonu yapamaz",
            "Sayıları metin içinde saklamak imkânsız olduğu için",
            "Cosine similarity negatif sayılarda çalışmadığı için",
            "Embedding modelleri Türkçe ayları bilmediği için"
          ],
          correctIndex: 0,
          explanation:
            "Vektör veritabanları en benzer birkaç parçayı döndürür; tüm kayıtları saymak veya ortalamasını almak için Agentic RAG'ın soruyu SQL/Analitik aracına yönlendirmesi gerekir."
        }
      ]
    },
    {
      id: "query-routing-ve-dinamik-kaynak-secimi",
      title: "2. Query Routing & Dinamik Kaynak Seçimi (Vector DB, SQL, Web, Graph)",
      summary:
        "Query Router katmanı gelen sorunun niyetini ve veri yapısını analiz ederek sorguyu en doğru bilgi motoruna (veya aynı anda birkaçına) yönlendirir ve otomatik metadata filtreleri üretir.",
      sections: [
        {
          heading: "Her Veri Tipi Kendi Doğal Motorunu İster",
          paragraphs: [
            "Kurumsal bir yapay zekâ asistanının arkasında tek tip veri yoktur: Sözleşmeler ve el kitapları <strong>yapılandırılmamış metin</strong> (Vector/Hybrid DB), satış ve stok kayıtları <strong>ilişkisel tablo</strong> (SQL DB), organizasyon ve tedarik zinciri bağımlılıkları <strong>çizge</strong> (Knowledge Graph), güncel döviz kuru veya rakip haberleri ise <strong>canlı Web API</strong> üzerindedir.",
            "<strong>Query Routing (Sorgu Yönlendirme)</strong>, kullanıcı sorusunu yapılandırılmış çıktı (JSON Schema / Tool Choice) üreten hızlı bir sınıflandırıcıdan geçirerek <em>'Bu soruyu hangi kaynak(lar) çözebilir?'</em> kararını milisaniyeler içinde verir."
          ],
          diagram:
            "                         ┌──► [Vector + BM25 DB]  (Politikalar, Kılavuzlar, PDF'ler)\n" +
            "                         │\n" +
            "Kullanıcı ──► [SEMANTIC  ├──► [Text-to-SQL / BI]  (Satış Rakamları, Stok, KPI Sayımları)\n" +
            "Sorusu         ROUTER]   │\n" +
            "                         ├──► [Knowledge Graph]   (Varlık İlişkileri, Etki Analizi)\n" +
            "                         │\n" +
            "                         └──► [Canlı Web / API]   (Bugünkü Haberler, Hava, Kurlar)",
          table: {
            headers: ["Veri Kaynağı", "En İyi Yanıtladığı Soru Tipi", "Örnek Kullanıcı Sorusu"],
            rows: [
              [
                "Hybrid Vector DB",
                "Kavramsal açıklamalar, prosedürler, madde metinleri",
                "'Uzaktan çalışma ekipman desteği başvuru adımları nelerdir?'"
              ],
              [
                "İlişkisel Veritabanı (SQL)",
                "Filtreleme, toplama (SUM/AVG), sıralama, zaman serisi",
                "'Mart 2025'te Ankara bölgesindeki toplam net ciro ne kadar?'"
              ],
              [
                "Knowledge Graph (Cypher)",
                "Çok atlamalı ilişki ağları ve bağımlılık zincirleri",
                "'Tedarikçi X gecikirse hangi fabrikaların ürettiği müşteriler etkilenir?'"
              ],
              [
                "Canlı Web / REST API",
                "Eğitim kesim tarihinden sonraki anlık dış dünya verisi",
                "'Merkez Bankası'nın bugün açıkladığı faiz kararı nedir?'"
              ]
            ]
          }
        },
        {
          heading: "Self-Querying (Otomatik Metadata Filtresi Çıkarma)",
          paragraphs: [
            "Query Routing yalnızca veritabanı seçmekle kalmaz; seçilen veritabanı için <strong>Self-Querying (Kendi Kendine Filtre Üretme)</strong> de yapar. Örneğin kullanıcı <em>'2024 yılına ait İK yönetmeliklerinde yıllık izin devri nasıl?'</em> diye sorduğunda, tüm yılların ve tüm departmanların belgelerinde arama yapmak büyük hatadır (2021 tarihli yürürlükten kalkmış İK belgesi daha yüksek vektör skoru alabilir!).",
            "Self-Querying katmanı bu doğal dil cümlesini iki parçaya ayırır: <code>semantic_query: 'yıllık izin devri kuralları'</code> ve <code>metadata_filter: { year: 2024, department: 'HR', status: 'active' }</code>. Böylece arama uzayı %95 daralır ve eski belgelerin halüsinasyon yaratması matematiksel olarak imkânsız hale gelir."
          ],
          callout: {
            type: "note",
            title: "Semantic Router ile Gecikmeyi 20ms'ye İndirmek",
            text: "Her yönlendirme için büyük bir LLM çağırmak şart değildir. Örnek soru kümelerinin embedding merkezlerini (centroid) önceden hesaplayan 'Semantic Router' kütüphaneleri, gelen sorgunun vektörünü rota merkezleriyle karşılaştırarak 15-20 milisaniyede LLM çağrısız yönlendirme yapabilir."
          },
          example: {
            title: "Örnek: Yapılandırılmış Query Router & Self-Query Çıktısı",
            language: "json",
            code: JSON.stringify(
              {
                userInput: "2024 yılı İK yönetmeliğine göre kullanılmayan izinler 2025'e devreder mi ve şu an İK bütçemizde kalan eğitim ödeneği kaç TL?",
                routes: [
                  {
                    datasource: "vector_store_policies",
                    semanticQuery: "kullanılmayan yıllık izinlerin ertesi yıla devir kuralları",
                    metadataFilter: { department: "IK", effectiveYear: 2024, isActive: true }
                  },
                  {
                    datasource: "erp_sql_database",
                    intent: "remaining_budget_lookup",
                    parameters: { department_code: "HR", budget_category: "TRAINING", fiscal_year: 2025 }
                  }
                ]
              },
              null,
              2
            ),
            explanation:
              "Router tek soruda hem mevzuat (Vector DB + 2024 İK metadata filtresi) hem de canlı bakiye (ERP SQL) ihtiyacı olduğunu tespit edip iki paralel alt görev planlar.",
            tryIt: {
              mode: "agent",
              title: "Kendin Dene: Çoklu Kaynak Query Router Ajanı",
              starterCode: JSON.stringify(
                {
                  goal: "2024 aktif İK yönetmeliğinden yıllık izin devir kuralını (departman=IK, yıl=2024 filtreli) ve ERP SQL tablosundan İK departmanı kalan eğitim bütçesini birleştirerek yanıtla.",
                  pattern: "Plan-and-Solve",
                  tools: ["semantic_router", "vector_db_filtered_search", "erp_sql_readonly"],
                  maxSteps: 5,
                  guardrails: ["Yürürlükten kalkmış (isActive=false) belgeleri filtrele", "Bütçe rakamını tahmin etme, SQL sonucunu kullan"]
                },
                null,
                2
              ),
              hint: "pattern değerini \"Plan-and-Solve\" veya \"ReAct\" olarak değiştirip ajanın kaynak yönlendirme planını test edin."
            }
          }
        }
      ],
      quiz: [
        {
          question: "Self-Querying Retriever tekniğinin en önemli katkısı nedir?",
          options: [
            "Kullanıcının doğal dildeki sorusundan tarih, departman veya durum gibi kesin metadata filtrelerini otomatik çıkarıp vektör aramasından önce uygulaması",
            "Veritabanındaki tüm indeksleri silip yeniden kurması",
            "Kullanıcıdan SQL kodu yazmasını istemesi",
            "Yanıtları otomatik olarak seslendirmesi"
          ],
          correctIndex: 0,
          explanation:
            "Self-Querying, örneğin '2024 İK belgelerinde...' ifadesinden {year: 2024, dept: 'HR'} filtresini otomatik çıkararak eski/alakasız belgelerin aramayı kirletmesini önler."
        },
        {
          question: "'Tedarikçi A'da grev çıkarsa, onun parça verdiği alt montajcılar üzerinden hangi nihai müşteri siparişlerimiz gecikir?' sorusu için en uygun veri kaynağı hangisidir?",
          options: [
            "Düz metin dosyası (TXT)",
            "Knowledge Graph (Bilgi Çizgesi / Graph DB)",
            "Görsel üretim modeli",
            "Statik CSS dosyası"
          ],
          correctIndex: 1,
          explanation:
            "Varlıklar arası çok halkalı bağımlılık ve etki zinciri (Tedarikçi -> Parça -> Fabrika -> Sipariş -> Müşteri) sorguları Knowledge Graph üzerinde çok hızlı ve kesin olarak çözülür."
        }
      ]
    },
    {
      id: "self-rag-oz-elestirel-mimari",
      title: "3. Self-RAG: Kendi Getirdiğini ve Ürettiğini Eleştiren Model",
      summary:
        "Self-RAG (Self-Reflective Retrieval-Augmented Generation), arama gerekliliğini, gelen belgenin alakasını, üretilen cevabın belgeye sadakatini ve faydalılığını özel yansıma (reflection) kriterleriyle adım adım denetler.",
      sections: [
        {
          heading: "Self-RAG Dörtlü Denetim Mekanizması",
          paragraphs: [
            "Asai ve arkadaşları tarafından tanıtılan <strong>Self-RAG</strong> mimarisi, klasik RAG'daki 'ne gelirse gelsin gözü kapalı güven ve yanıt üret' zaafını dört özel <strong>Öz-Eleştiri Kararı (Reflection Tokens / Critics)</strong> ile ortadan kaldırır.",
            "Model her kritik eşikte kendisine yapılandırılmış bir değerlendirme sorusu sorar: (1) Gerçekten dış aramaya ihtiyacım var mı? (2) Gelen bu belge soruyla alakalı mı? (3) Ürettiğim taslak yanıt belgedeki kanıtlarla gerçekten destekleniyor mu, yoksa halüsinasyon mu kattım? (4) Sonuç kullanıcının sorusunu tam çözdü mü?"
          ],
          table: {
            headers: ["Eleştiri Etiketi", "Değerlendirdiği Soru", "Olası Çıktılar", "Sistem Aksiyonu"],
            rows: [
              [
                "1. Retrieve",
                "Dış bilgi araması gerekli mi?",
                "Yes / No / Continue",
                "No ise doğrudan yanıtla; Yes ise arama motorunu tetikle."
              ],
              [
                "2. ISREL (Is Relevant)",
                "Getirilen parça soruyla gerçekten ilgili mi?",
                "Relevant / Irrelevant",
                "Irrelevant parçaları çöpe at; hiç kalmadıysa sorguyu yeniden yaz."
              ],
              [
                "3. ISSUP (Is Supported)",
                "Üretilen iddia belgedeki kanıtla destekleniyor mu?",
                "Fully Supported / Partially / No Support",
                "No Support ise taslağı reddet, uydurma cümleyi sil veya yeniden üret."
              ],
              [
                "4. ISUSE (Is Useful)",
                "Yanıt kullanıcının asıl amacını karşılıyor mu?",
                "1..5 arası fayda skoru",
                "Paralel aday yanıtlardan en yüksek ISSUP + ISUSE skorlu olanı seç."
              ]
            ]
          },
          diagram:
            "Soru ──► [1. Retrieve?] ──Hayır──► Doğrudan LLM Yanıtı\n" +
            "              │ Evet\n" +
            "              ▼\n" +
            "       Belgeleri Getir (D1, D2, D3)\n" +
            "              │\n" +
            "              ▼\n" +
            "    [2. ISREL Alaka Filtresi] ──► Alakasızları Ele (Ör: D2 elendi)\n" +
            "              │\n" +
            "              ▼\n" +
            "    Kalan Belgelerle Aday Yanıt Üret\n" +
            "              │\n" +
            "              ▼\n" +
            "    [3. ISSUP Sadakat & 4. ISUSE Fayda Denetimi]\n" +
            "       ├── Desteklenmiyor! ──► Halüsinasyonu Temizle / Yeniden Üret\n" +
            "       └── Tam Destekli!   ──► Kaynak Gösterimli Nihai Yanıt"
        },
        {
          heading: "Üretimde Self-RAG Nasıl Uygulanır? (LangGraph / State Machine)",
          paragraphs: [
            "Orijinal akademik makalede Self-RAG özel eğitilmiş bir modelle sunulmuş olsa da günümüz üretim sistemlerinde bu mimari <strong>durum makineleri (State Graphs - ör. LangGraph)</strong> ve hızlı <strong>yapılandırılmış JSON değerlendirici çağrıları (Grader Prompts)</strong> ile her modern LLM üzerinde uygulanmaktadır.",
            "Örneğin <code>ISSUP (Hallucination Grader)</code> düğümü taslak cevaptaki her sayısal iddiayı kaynak parçayla karşılaştırır. Eğer taslakta <em>'İade süresi 30 gündür'</em> yazıyor ama kaynak parçada yalnızca <em>'İade süresi 14 gündür'</em> geçiyorsa düğüm yanıtı kullanıcıya göstermeden yakalar ve üretim düğümüne hata geri bildirimiyle geri gönderir."
          ],
          callout: {
            type: "warning",
            title: "Sonsuz Öz-Eleştiri Döngüsü Tehlikesi!",
            text: "Bilgi tabanında sorunun cevabı gerçekten yoksa, Self-RAG sürekli 'Irrelevant' veya 'Not Supported' kararı verip sonsuz döngüye girebilir! Her Self-RAG grafiğinde mutlaka sıkı bir max_retries (ör. en fazla 2 yeniden yazma denemesi) sayacı bulunmalı; limit dolduğunda dürüstçe 'Mevcut kaynaklarda bu bilgi doğrulanamadı' yanıtıyla çıkılmalıdır."
          },
          example: {
            title: "Örnek: Self-RAG Grader (Öz-Denetim) Yapılandırması",
            language: "json",
            code: JSON.stringify(
              {
                goal: "Şirket bilgi tabanından 'Kurumsal Veri Sızıntısı Bildirim Süresi' kuralını bul, kanıt alakasını (ISREL) ve yanıt sadakatini (ISSUP) doğrula.",
                pattern: "Self-RAG",
                tools: ["hybrid_kb_search", "isrel_document_grader", "issup_hallucination_checker"],
                maxSteps: 6,
                guardrails: [
                  "ISREL=Irrelevant olan parçaları bağlama alma",
                  "ISSUP!=FullySupported ise yanıtı kullanıcıya gönderme, maksimum 2 kez yeniden dene"
                ]
              },
              null,
              2
            ),
            explanation:
              "Self-RAG deseni hem arama sonrası (ISREL) hem üretim sonrası (ISSUP) çift kontrol noktası kurarak halüsinasyon oranını dramatik biçimde düşürür.",
            tryIt: {
              mode: "agent",
              title: "Kendin Dene: Self-RAG Öz-Eleştiri Döngüsü",
              starterCode: JSON.stringify(
                {
                  goal: "Veri ihlali durumunda yasal kuruma bildirim süresinin kaç saat olduğunu bul ve ISSUP sadakat kontrolünden geçirerek yanıtla.",
                  pattern: "Self-RAG",
                  tools: ["hybrid_kb_search", "isrel_document_grader", "issup_hallucination_checker"],
                  maxSteps: 5,
                  guardrails: [
                    "Alakasız belgeleri ele (ISREL kontrolü)",
                    "Belgede geçmeyen saat/gün bilgisini asla uydurma (ISSUP kontrolü)"
                  ]
                },
                null,
                2
              ),
              hint: "maxSteps veya guardrails kurallarını düzenleyerek Self-RAG eleştiri adımlarının nasıl çalıştığını simüle edin."
            }
          }
        }
      ],
      quiz: [
        {
          question: "Self-RAG mimarisindeki ISSUP (Is Supported) denetim adımı neyi kontrol eder?",
          options: [
            "Kullanıcının internet bağlantı hızını",
            "LLM'in ürettiği taslak cevaptaki iddiaların getirilen kaynak belgeler tarafından kanıtlanıp desteklenmediğini (halüsinasyon kontrolü)",
            "Vektör veritabanının disk doluluk oranını",
            "Sorunun kaç harften oluştuğunu"
          ],
          correctIndex: 1,
          explanation:
            "ISSUP (Is Supported), üretilen yanıtın kaynak belgelere sadakatini (faithfulness/groundedness) denetler ve belgede dayanağı olmayan iddiaları engeller."
        },
        {
          question: "Self-RAG sisteminde aranan bilgi veritabanında hiç yoksa sistemin sonsuza dek arama yapmasını ne engeller?",
          options: [
            "Temperature değerini 0 yapmak",
            "Maksimum deneme / adım sınırı (maxSteps / maxRetries) ve aşım durumunda 'kaynaklarda bulunamadı' güvenli çıkış kuralı",
            "Daha büyük bir embedding modeli kullanmak",
            "Chunk boyutunu büyütmek"
          ],
          correctIndex: 1,
          explanation:
            "Döngüsel her ajan mimarisinde açık bir maksimum tekrar sayacı (circuit breaker) şarttır; aksi halde bulunamayan bilgi için sonsuz yeniden yazma döngüsü oluşur."
        }
      ]
    },
    {
      id: "corrective-rag-crag-ve-fallback",
      title: "4. Corrective RAG (CRAG) & Fallback Mekanizmaları",
      summary:
        "Corrective RAG (CRAG), iç bilgi tabanından gelen sonuçların güven skorunu ölçer; sonuçlar belirsiz veya yanlışsa gürültülü cümleleri ayıklar (Knowledge Refinement) ve dış kaynak / Web aramasına güvenli Fallback yapar.",
      sections: [
        {
          heading: "İç Bilgi Tabanı Yetersiz Kaldığında Ne Olur? (CRAG Mimarisi)",
          paragraphs: [
            "Self-RAG modelin kendi üretimini eleştirmesine odaklanırken, Yan ve arkadaşlarının geliştirdiği <strong>Corrective RAG (CRAG - Düzeltici RAG)</strong> doğrudan <strong>getirilen belgelerin yetersizliği durumunda devreye giren düzeltici eylem planına</strong> odaklanır.",
            "CRAG mimarisinde hafif bir <strong>Retrieval Evaluator (Getirme Değerlendiricisi)</strong> gelen belgeleri puanlar ve üç net aksiyon dalından birini tetikler: <code>Correct (Doğru)</code>, <code>Incorrect (Yanlış)</code> veya <code>Ambiguous (Belirsiz / Kısmi)</code>."
          ],
          bullets: [
            "<strong>1. Correct (Güven Yüksek):</strong> İç bilgi tabanındaki belgeler soruyu karşılıyor. Ancak CRAG yine de ham chunk'ı olduğu gibi vermez; <em>Decompose-then-Recompose</em> (Cümle bazlı ayıklama) ile chunk içindeki alakasız cümleleri kırpıp yalnızca saf kanıt şeritlerini LLM'e verir.",
            "<strong>2. Incorrect (Güven Düşük / Alakasız):</strong> İç veritabanında bu bilgi yok veya tamamen alakasız belgeler geldi! CRAG iç sonuçları tamamen çöpe atar, sorguyu web araması formatına dönüştürür ve <strong>güvenilir dış kaynak / Web Search Fallback</strong> mekanizmasını çalıştırır.",
            "<strong>3. Ambiguous (Kısmi / Belirsiz):</strong> İç belgelerde sorunun sadece bir kısmı var. CRAG hem iç belgelerdeki yararlı şeritleri korur hem de eksik kısmı tamamlamak için dış kaynak aramasıyla hibrit bir bağlam oluşturur."
          ],
          diagram:
            "Soru ──► İç Vektör DB Araması ──► [CRAG Retrieval Evaluator]\n" +
            "                                        │\n" +
            "          ┌─────────────────────────────┼─────────────────────────────┐\n" +
            "          ▼ (Correct)                   ▼ (Ambiguous)                 ▼ (Incorrect)\n" +
            "  [Cümle Ayıklama]              [İç Ayıklama + Ek Arama]     [İç Belgeleri Çöpe At!]\n" +
            "  Gürültüyü Temizle                     │                     Sorguyu Yeniden Yaz &\n" +
            "          │                             │                     Güvenli Web/API Fallback\n" +
            "          └─────────────────────────────┼─────────────────────────────┘\n" +
            "                                        ▼\n" +
            "                            Doğrulanmış Yanıt Üretimi"
        },
        {
          heading: "Knowledge Refinement (Bilgi Saflaştırma) ve Güvenli Fallback",
          paragraphs: [
            "CRAG'ın çoğu kez gözden kaçan en parlak fikri <strong>Knowledge Refinement (Bilgi Saflaştırma)</strong> adımıdır. 400 token'lık doğru bir chunk içinde sorunun cevabı genelde sadece 2 cümledir; kalan 12 cümle komşu konulara aittir ve LLM'in kafasını karıştırabilir. CRAG belgeyi alt şeritlere (strips) böler, alaka eşiğinin altındaki cümleleri siler ve LLM'e cerrahi hassasiyetle temizlenmiş bağlam sunar.",
            "Kurumsal ortamlarda <code>Fallback</code> her zaman açık internet (Google/Tavily) olmak zorunda değildir. Banka veya hastane gibi kapalı sistemlerde Fallback zinciri şu şekilde tasarlanır: <strong>1. Departman Vektör DB -> 2. Kurum Geneli Confluence/SharePoint API -> 3. Canlı Uzman Destek Bileti (Escalation to Human)</strong>."
          ],
          table: {
            headers: ["Evaluator Kararı", "İç Belge İşlemi", "Dış / İkincil Kaynak", "Kurumsal Fallback Örneği"],
            rows: [
              ["Correct (Skor > 0.78)", "Cümle bazlı saflaştırma ile koru", "Çağrılmaz (Hız korunur)", "Doğrudan iç kılavuzdan yanıt"],
              ["Ambiguous (0.45 - 0.78)", "Sadece yüksek puanlı şeritleri tut", "Tamamlayıcı ikincil arama", "İç kılavuz + Güncel sürüm notları API"],
              ["Incorrect (Skor < 0.45)", "Tamamını reddet (zehirlenmeyi önle)", "Tam Fallback araması veya İnsana Devir", "Whitelist resmi mevzuat sitesi veya Destek Talebi açma"]
            ]
          },
          callout: {
            type: "tip",
            title: "Güvenlik İpucu: Whitelist Domain Fallback",
            text: "CRAG mimarisinde Web Search Fallback açıyorsanız aramayı tüm açık internete bırakmayın! Sadece güvendiğiniz resmi alan adlarıyla (ör. resmigazete.gov.tr, docs.python.org, kendi kurumsal blogunuz) sınırlandırarak yanıltıcı forum içeriklerinden korunun."
          },
          example: {
            title: "Örnek: CRAG Düzeltici Akış Konfigürasyonu",
            language: "json",
            code: JSON.stringify(
              {
                goal: "Yeni çıkan Python 3.13 free-threaded (GIL-free) modunun üretim performans etkisini iç dokümanlarda ara; iç kaynaklar eskiyse resmi docs.python.org fallback aramasıyla tamamla.",
                pattern: "CRAG",
                tools: ["internal_wiki_search", "crag_relevance_evaluator", "knowledge_strip_refiner", "whitelisted_web_search"],
                maxSteps: 5,
                guardrails: [
                  "İç arama alaka skoru 0.45 altındaysa iç belgeleri bağlama ekleme",
                  "Web fallback yalnızca resmi dokümantasyon domainlerinde çalışsın"
                ]
              },
              null,
              2
            ),
            explanation:
              "İç wiki yalnızca Python 3.10 notları içerdiğinde CRAG Evaluator 'Incorrect' sinyali üretir, eski belgelerin LLM'i yanıltmasını önler ve güvenli dış dokümantasyon aramasına geçer.",
            tryIt: {
              mode: "agent",
              title: "Kendin Dene: Corrective RAG (CRAG) Fallback Simülatörü",
              starterCode: JSON.stringify(
                {
                  goal: "Python 3.13 free-threaded (no-GIL) derleme bayrağını önce şirket içi wikide ara; bulunamazsa CRAG fallback ile resmi dokümantasyondan doğrula.",
                  pattern: "CRAG",
                  tools: ["internal_wiki_search", "crag_relevance_evaluator", "knowledge_strip_refiner", "whitelisted_web_search"],
                  maxSteps: 5,
                  guardrails: [
                    "Eski sürüm (Python 3.10) belgelerini cevaba karıştırma",
                    "Yalnızca doğrulanmış resmi kaynaklardan alıntı yap"
                  ]
                },
                null,
                2
              ),
              hint: "CRAG deseninde ajanın iç aramayı nasıl değerlendirdiğini ve fallback kararını nasıl verdiğini gözlemleyin."
            }
          }
        }
      ],
      quiz: [
        {
          question: "Corrective RAG (CRAG) mimarisinde Retrieval Evaluator iç belgeleri 'Incorrect' (Alakasız) olarak işaretlediğinde sistem ne yapar?",
          options: [
            "Yine de o belgeleri LLM'e gönderip şansını dener",
            "Gürültülü iç belgeleri tamamen çöpe atar (bağlam zehirlenmesini önler) ve sorguyu yeniden yazarak güvenli Fallback kaynağına yönelir",
            "Uygulamayı kapatır",
            "Rastgele bir sayı üretir"
          ],
          correctIndex: 1,
          explanation:
            "Alakasız belgeleri prompt içinde bırakmak LLM'i zehirler. CRAG 'Incorrect' durumunda iç belgeleri tamamen dışlar ve tanımlı ikincil/fallback kaynağa geçer."
        },
        {
          question: "CRAG içerisindeki 'Knowledge Refinement' (Decompose-then-Recompose) adımının amacı nedir?",
          options: [
            "Doğru bulunan bir belge parçasının içindeki konu dışı gürültü cümlelerini ayıklayıp yalnızca soruyla doğrudan ilgili kanıt şeritlerini LLM'e sunmak",
            "Metni PDF'ten resme çevirmek",
            "Veritabanı boyutunu iki katına çıkarmak",
            "Kullanıcı şifresini sıfırlamak"
          ],
          correctIndex: 0,
          explanation:
            "Bir chunk genel olarak alakalı olsa bile çoğu cümlesi yan detay olabilir; cümle bazlı saflaştırma sinyal/gürültü oranını maksimize eder."
        }
      ]
    },
    {
      id: "multi-hop-sorgulama-ve-arastirma-ajanlari",
      title: "5. Multi-Hop Sorgulama & Çok Adımlı Araştırma Ajanları",
      summary:
        "İkinci aramanın ne olacağının ancak birinci aramanın cevabı bulunduktan sonra anlaşılabildiği zincirleme (Multi-Hop) sorular ve paralel Deep Research ajan mimarileri.",
      sections: [
        {
          heading: "Query Decomposition vs Gerçek Multi-Hop (Zincirleme) Akıl Yürütme",
          paragraphs: [
            "4. modülde gördüğümüz <em>Query Decomposition</em> tekniğinde alt sorular baştan bellidir ve paralel aranabilir (<em>'A ve B şirketlerinin gelirlerini karşılaştır'</em>). Ancak <strong>Multi-Hop (Çok Atlamalı / Zincirleme) Sorularda</strong> ikinci soruyu başlangıçta yazmak imkânsızdır; çünkü ikinci sorunun öznesi birinci aramanın cevabında gizlidir!",
            "Örnek bir 3-Hop soruya bakalım: <em>'Project Atlas'ın baş mimarının mezun olduğu üniversitenin bulunduğu şehirdeki ofisimizin kira sözleşmesi ne zaman bitiyor?'</em> Başlangıçta ne baş mimarın adını, ne üniversitesini, ne de şehri biliyoruz! Tek bir vektör araması bu soruyu dünyada çözemez."
          ],
          diagram:
            "Soru: \"Project Atlas baş mimarının bağlı olduğu direktörün onay limiti kaç TL?\"\n\n" +
            "[Hop 1 Arama]: \"Project Atlas baş mimarı kimdir?\"\n" +
            "      └──► Bulgu 1: Baş Mimar = \"Selin Kaya\"\n" +
            "                │\n" +
            "                ▼  (Bulgu 1 kullanılarak 2. sorgu dinamik üretilir!)\n" +
            "[Hop 2 Arama]: \"Selin Kaya organizasyon şemasında hangi direktöre bağlı?\"\n" +
            "      └──► Bulgu 2: Direktör = \"Altyapı Direktörü (Seviye D-3)\"\n" +
            "                │\n" +
            "                ▼  (Bulgu 2 kullanılarak 3. sorgu dinamik üretilir!)\n" +
            "[Hop 3 Arama]: \"Seviye D-3 Direktör satın alma imza ve onay limiti tablosu\"\n" +
            "      └──► Bulgu 3: Onay Limiti = \"2.500.000 TL\" ──► Kanıt Zincirli Nihai Yanıt",
          bullets: [
            "<strong>IRCoT (Interleaved Retrieval with Chain-of-Thought):</strong> Düşünme (CoT) ile arama (Retrieval) adımlarının fermuar gibi iç içe geçmesidir. Her düşünce adımı bir sonraki aramayı tetikler, her arama sonucu bir sonraki düşünceyi şekillendirir.",
            "<strong>Scratchpad / Kanıt Defteri:</strong> Ajan her adımda tüm ham chunk'ları geçmişte taşımak yerine (context şişmesini önlemek için) yalnızca doğrulanan ara olguyu + kaynak ID'sini (<code>Bulgu 1: Baş Mimar = Selin Kaya [Kaynak: doc_42]</code>) çalışma not defterine kaydeder."
          ]
        },
        {
          heading: "Derin Araştırma (Deep Research) ve Plan-Execute-Synthesize Mimarisi",
          paragraphs: [
            "Kapsamlı rapor üreten <strong>Derin Araştırma Ajanları (Deep Research Agents)</strong> hem genişliğine (paralel alt konular) hem derinliğine (multi-hop zincirleme takip) aramayı birleştirir. Bir <strong>Baş Araştırmacı (Lead Orchestrator)</strong> araştırma planını çıkarır, bağımsız dalları paralel <strong>Alt Araştırmacı (Sub-Searcher)</strong> ajanlara dağıtır, gelen bulgulardaki boşlukları (Information Gaps) tespit edip ikinci tur takip aramaları başlatır ve sonunda tüm kaynak atıflarıyla nihai raporu sentezler.",
            "Üretimde bu sistemlerin kalitesini belirleyen en kritik unsur <strong>Çelişki Yönetimi (Conflict Resolution)</strong> kuralıdır: İki farklı belge birbiriyle çelişen rakamlar söylüyorsa ajan rastgele birini seçmemeli; belgelerin <em>yayın tarihini ve yetki seviyesini</em> karşılaştırmalı veya çelişkiyi kullanıcıya şeffaf biçimde raporlamalıdır."
          ],
          table: {
            headers: ["Araştırma Deseni", "Yürütme Şekli", "Gecikme", "En Uygun Senaryo"],
            rows: [
              [
                "Paralel Fan-Out RAG",
                "3-5 alt sorgu aynı anda aranır ve tek adımda birleştirilir.",
                "Düşük (~2 sn)",
                "Çok boyutlu karşılaştırma ve özet tabloları"
              ],
              [
                "Sıralı Multi-Hop (IRCoT)",
                "Her adım bir öncekinin bulgusuna dayanarak sırayla aranır.",
                "Orta (~4 - 8 sn)",
                "Dedektiflik tarzı dolaylı varlık/ilişki zinciri soruları"
              ],
              [
                "Hiyerarşik Deep Research",
                "Planlayıcı + Paralel Alt Ajanlar + Boşluk Analizi + Sentezci",
                "Yüksek (15 - 90 sn)",
                "Kapsamlı pazar analizi, teknik durum tespiti (Due Diligence)"
              ]
            ]
          },
          callout: {
            type: "tip",
            title: "Bağlam Kirlenmesini Önlemek: Alt Ajan İzolasyonu",
            text: "Derin araştırma ajanlarında 30 arama sonucunun tamamını ana ajanın context penceresine yığmayın. Her alt araştırmacı kendi 5-10 belgesini izole penceresinde okuyup ana ajana sadece kaynak kodlu özet bulgularını (Structured Findings) döndürsün."
          },
          example: {
            title: "Örnek: 3-Hop Zincirleme Araştırma Ajanı",
            language: "json",
            code: JSON.stringify(
              {
                goal: "1) 'Phoenix Göç Projesi'nin sorumlu takım liderini bul, 2) Bu liderin yönettiği mikroservisin SLA hedefini öğren, 3) Bu SLA seviyesi için çağrı (on-call) müdahale süresini çıkar.",
                pattern: "ReAct",
                tools: ["project_registry_search", "service_catalog_lookup", "sla_policy_search"],
                maxSteps: 6,
                guardrails: [
                  "Her hop adımında bulunan varlık adını ve kaynak belgeyi scratchpad'e kaydet",
                  "Ara adımlardan biri bulunamazsa tahmin yürütmeden hangi halkada durduğunu raporla"
                ]
              },
              null,
              2
            ),
            explanation:
              "Ajan sırasıyla proje kaydından takım liderini, servis kataloğundan o liderin servisinin SLA katmanını (ör. Tier-1 %99.95) ve SLA politikasından müdahale süresini (15 dk) zincirleme bulur.",
            tryIt: {
              mode: "agent",
              title: "Kendin Dene: Multi-Hop Zincirleme Sorgu Simülatörü",
              starterCode: JSON.stringify(
                {
                  goal: "Phoenix projesinin takım liderini bul, yönettiği servisin SLA seviyesini tespit et ve o SLA seviyesinin acil müdahale (response time) süresini raporla.",
                  pattern: "ReAct",
                  tools: ["project_registry_search", "service_catalog_lookup", "sla_policy_search"],
                  maxSteps: 6,
                  guardrails: [
                    "Her adımda ara bulguyu doğrula",
                    "Tahmin yapma, kanıt zincirini adım adım göster"
                  ]
                },
                null,
                2
              ),
              hint: "maxSteps değerini 2'ye düşürüp çalıştırarak çok adımlı sorularda erken adım sınırının nasıl devreye girdiğini gözlemleyin, sonra tekrar 6 yapın."
            }
          }
        }
      ],
      quiz: [
        {
          question: "Bir soruyu basit 'Paralel Query Decomposition' yerine gerçek bir 'Multi-Hop' problemi yapan özellik nedir?",
          options: [
            "Sorunun İngilizce yazılmış olması",
            "İkinci veya üçüncü aramada ne sorulacağının ancak önceki arama adımından çıkan cevaba bağlı olması (sıralı veri bağımlılığı)",
            "Sorunun içinde rakam bulunması",
            "Yanıtın 100 kelimeden uzun olması"
          ],
          correctIndex: 1,
          explanation:
            "Multi-hop sorularda ikinci halkadaki arama terimi (ör. bulunan kişinin veya servisin adı) başlangıçta bilinmez; ilk aramanın çıktısından dinamik olarak türetilir."
        },
        {
          question: "Çok adımlı bir araştırma ajanında iki kurumsal belgede birbiriyle çelişen bilgiler bulunduğunda en doğru mühendislik davranışı nedir?",
          options: [
            "Her zaman alfabetik olarak ilk belgeyi seçmek",
            "Çelişkiyi gizleyip iki sayının ortalamasını almak",
            "Belgelerin yürürlük tarihini/yetki seviyesini kontrol etmek ve belirsizlik sürüyorsa her iki kaynağı da tarihleriyle şeffafça kullanıcıya belirtmek",
            "Kaynak göstermeyi tamamen kapatmak"
          ],
          correctIndex: 2,
          explanation:
            "Güvenilir araştırma ajanları çelişkileri örtbas etmez; zaman damgası (recency) ve otorite hiyerarşisine bakar, gerektiğinde kaynaklarıyla birlikte her iki veriyi raporlar."
        }
      ]
    }
  ]
});
