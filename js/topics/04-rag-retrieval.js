window.registerTopic({
  id: "rag-retrieval",
  order: 4,
  checklistOrder: 9,
  title: "RAG & Retrieval",
  checklistTitle: "RAG ve Retrieval öğrenilecek",
  defaultCompleted: false,
  badge: "İleri RAG",
  description:
    "Üretim seviyesinde RAG sistemlerinin kalbi olan Bilgi Getirme (Retrieval) mühendisliği: BM25 vs Dense arama, Hybrid Search & RRF matematiği, HyDE/Multi-Query sorgu dönüştürme, Cross-Encoder Reranking ve Contextual Retrieval.",
  lessons: [
    {
      id: "rag-vs-retrieval-farki",
      title: "1. RAG vs Retrieval Farkı: Neden Sorunların %80'i Retrieval Kaynaklıdır?",
      summary:
        "RAG uçtan uca mimarinin adıdır; Retrieval ise doğru bilgiyi bulup getiren arama motoru katmanıdır. Yanlış veya eksik bağlam geldiğinde en güçlü LLM bile doğru yanıt üretemez.",
      sections: [
        {
          heading: "RAG ile Retrieval Aynı Şey Değildir",
          paragraphs: [
            "Günlük konuşmada <strong>RAG (Retrieval-Augmented Generation)</strong> ve <strong>Retrieval (Bilgi Getirme)</strong> kavramları sıkça birbirinin yerine kullanılır. Oysa mühendislik açısından Retrieval, RAG boru hattının yalnızca ilk ve en kritik yarısıdır: milyonlarca belge parçası (chunk) arasından kullanıcının sorusunu yanıtlayacak en yüksek sinyalli <code>Top-K</code> parçayı milisaniyeler içinde bulma disiplinidir.",
            "İkinci yarı olan <strong>Augmented Generation (Destekli Üretim)</strong> ise bulunan bu parçaların sistem istemine (prompt) yerleştirilip LLM tarafından sentezlenmesidir. Üretim ortamındaki RAG hataları incelendiğinde çarpıcı bir gerçek ortaya çıkar: <strong>halüsinasyonların ve yanlış cevapların yaklaşık %80'i LLM'in zekâsından değil, Retrieval katmanının doğru parçayı getirememesinden kaynaklanır.</strong>"
          ],
          bullets: [
            "<strong>Garbage In, Hallucination Out:</strong> LLM'e yanlış veya eksik 5 chunk verirseniz, model ya cevabı uydurur ya da 'bilmiyorum' demek zorunda kalır.",
            "<strong>Gürültü Zehirlenmesi (Context Poisoning):</strong> Doğru 1 chunk'ın yanına alakasız ama benzer kelimeler içeren 9 chunk koyarsanız modelin dikkati dağılır ve yanlış rakamları birleştirir.",
            "<strong>Bağımsız Ölçülebilirlik:</strong> Retrieval kalitesi hiç LLM çalıştırmadan klasik IR (Information Retrieval) metrikleriyle (<code>Recall@K</code>, <code>MRR</code>, <code>NDCG</code>) deterministik ve ucuz biçimde ölçülebilir."
          ],
          callout: {
            type: "warning",
            title: "Altın Mühendislik Kuralı",
            text: "RAG sisteminiz yanlış cevap verdiğinde hemen prompt değiştirmeyin veya daha pahalı bir LLM'e geçmeyin. Önce LLM'e giden ham 'retrieved chunks' listesini inceleyin: İnsan bir uzman sadece o chunk'ları okuyarak soruyu doğru yanıtlayabilir miydi? Cevap 'Hayır' ise sorununuz %100 Retrieval katmanındadır."
          },
          diagram:
            "Kullanıcı Sorusu\n" +
            "       │\n" +
            "       ▼\n" +
            "┌──────────────────────────────────────────────────────────┐\n" +
            "│  1. RETRIEVAL KATMANI (Hataların ~%80'i Burada Oluşur)   │\n" +
            "│  Sorgu Dönüştürme ──► Hybrid Arama ──► Reranking (Top-K) │\n" +
            "└──────────────────────────┬───────────────────────────────┘\n" +
            "                           │  Seçilen Yüksek Sinyalli Bağlam\n" +
            "                           ▼\n" +
            "┌──────────────────────────────────────────────────────────┐\n" +
            "│  2. GENERATION KATMANI (Hataların ~%20'si Burada Oluşur) │\n" +
            "│  Prompt Şablonu + Top-K Bağlam ──► LLM ──► Kaynaklı Yanıt│\n" +
            "└──────────────────────────────────────────────────────────┘"
        },
        {
          heading: "Retrieval Kalitesini Ölçen Temel IR Metrikleri",
          paragraphs: [
            "Bir Retrieval motorunu iyileştirmek için göz kararı denemeler yerine sayısal <strong>Bilgi Erişimi (Information Retrieval)</strong> metrikleri kullanılır. Özellikle <code>Recall@K</code> (aradığımız doğru belge ilk K sonuç içinde var mı?) ve <code>MRR / NDCG</code> (doğru belge listenin en tepesinde mi?) ayrımı kritik önem taşır.",
            "İki aşamalı modern mimarilerde ilk arama (First-Stage Retrieval) aşamasında amaç <strong>yüksek Recall@50</strong> yakalamak, ikinci aşama olan <strong>Reranking</strong> katmanında ise bunu <strong>yüksek Precision@5 ve NDCG@5</strong> değerine dönüştürmektir."
          ],
          table: {
            headers: ["Metrik", "Ne Ölçer?", "Formül / Mantık", "Hangi Aşamada Kritik?"],
            rows: [
              [
                "Recall@K",
                "İlgili belgelerin ne kadarı ilk K sonuç içinde yakalandı?",
                "Bulunan İlgili Belge / Toplam İlgili Belge",
                "İlk Aşama Arama (Top-50 / Top-100 aday toplama)"
              ],
              [
                "Precision@K",
                "İlk K sonucun kaçı gerçekten soruyla ilgili?",
                "Bulunan İlgili Belge / K",
                "LLM'e gönderilecek son bağlam paketi (Top-3 / Top-5)"
              ],
              [
                "MRR (Mean Reciprocal Rank)",
                "İlk doğru sonuç kaçıncı sırada geldi?",
                "1 / (İlk doğru belgenin sırası); 1. sıradaysa 1.0, 4. sıradaysa 0.25",
                "Tek net cevabı olan QA ve teknik destek sistemleri"
              ],
              [
                "NDCG@K",
                "Sıralama kalitesi (en alakalı belgeler en üstte mi?)",
                "Dereceli alaka puanını logaritmik sıra cezasıyla ağırlıklandırır",
                "Reranker (Yeniden Sıralayıcı) model kıyaslamaları"
              ]
            ]
          },
          example: {
            title: "Örnek: Retrieval Hatası Teşhis Simülasyonu",
            language: "json",
            code: JSON.stringify(
              {
                query: "ERR-4029 hatası aldığımızda ödeme servisinde hangi timeout ayarı değiştirilmeli?",
                strategy: "dense",
                rerank: false,
                chunkSize: 220,
                topK: 3,
                documents: [
                  "Ödeme servisi genel mimarisi: Kullanıcı kredi kartı veya havale ile güvenli ödeme yapabilir. Tüm işlemler TLS 1.3 ile şifrelenir.",
                  "Hata Kodu Kataloğu — ERR-4029: Gateway bağlantı kopması durumunda oluşur. Çözüm için payment-gateway.yaml içindeki upstream_read_timeout değeri 3000ms'den 8000ms'ye çıkarılmalıdır.",
                  "Ödeme iade politikası: İptal edilen siparişlerin tutarı 3-5 iş günü içerisinde müşterinin kartına yansıtılır.",
                  "Performans rehberi: Yüksek trafik dönemlerinde veritabanı connection pool limiti en az 50 olarak ayarlanmalıdır."
                ]
              },
              null,
              2
            ),
            explanation:
              "Salt vektör (dense) arama bazen 'ERR-4029' gibi spesifik hata kodlarını kaçırıp genel 'ödeme servisi' paragraflarını üste taşıyabilir. Kendin Dene editöründe stratejiyi 'bm25' veya 'hybrid_rrf' yaparak ve rerank: true açarak sıralama farkını gözlemleyin.",
            tryIt: {
              mode: "rag",
              title: "Kendin Dene: Dense vs Hybrid Retrieval Teşhisi",
              starterCode: JSON.stringify(
                {
                  query: "ERR-4029 hatası için hangi timeout parametresi kaç ms yapılmalı?",
                  strategy: "dense",
                  rerank: false,
                  chunkSize: 220,
                  chunkOverlap: 30,
                  topK: 3,
                  documents: [
                    "Ödeme servisi genel mimarisi: Kullanıcı kredi kartı veya havale ile güvenli ödeme yapabilir. Tüm işlemler TLS 1.3 ile şifrelenir.",
                    "Hata Kodu Kataloğu — ERR-4029: Gateway bağlantı kopması durumunda oluşur. Çözüm için payment-gateway.yaml içindeki upstream_read_timeout değeri 3000ms'den 8000ms'ye çıkarılmalıdır.",
                    "Ödeme iade politikası: İptal edilen siparişlerin tutarı 3-5 iş günü içerisinde müşterinin kartına yansıtılır.",
                    "Performans rehberi: Yüksek trafik dönemlerinde veritabanı connection pool limiti en az 50 olarak ayarlanmalıdır."
                  ]
                },
                null,
                2
              ),
              hint: "strategy değerini \"hybrid_rrf\" ve rerank değerini true yaparak ERR-4029 belgesinin skorunun nasıl yükseldiğini test edin."
            }
          }
        }
      ],
      quiz: [
        {
          question: "Üretim ortamındaki bir RAG sisteminde LLM yanlış veya eksik cevap üretiyorsa ilk kontrol edilmesi gereken yer neresidir?",
          options: [
            "LLM'in temperature parametresini 1.2'ye çıkarmak",
            "Retrieval katmanının LLM'e gönderdiği Top-K chunk listesinde doğru bilginin gerçekten bulunup bulunmadığını incelemek",
            "Modeli sıfırdan Fine-Tuning işlemine sokmak",
            "Kullanıcı arayüzündeki yazı tipini değiştirmek"
          ],
          correctIndex: 1,
          explanation:
            "RAG hatalarının ~%80'i Retrieval kaynaklıdır. LLM'e giden ham chunk listesinde doğru bilgi yoksa, hiçbir prompt veya model değişikliği gerçek veriyi yoktan var edemez."
        },
        {
          question: "İlk aşama aday toplama (First-Stage Retrieval) katmanında 50 aday belge çekilirken en kritik metrik hangisidir?",
          options: [
            "Recall@50 (Doğru belgeleri aday havuzuna kaçırmadan dahil edebilmek)",
            "BLEU Skoru",
            "Perplexity (Şaşkınlık) Skoru",
            "Token Üretim Hızı (Tokens/sec)"
          ],
          correctIndex: 0,
          explanation:
            "İlk aşamada doğru belge ilk 50 aday arasına giremezse (düşük Recall@50), sonraki Reranker katmanı ne kadar güçlü olursa olsun o belgeyi bir daha göremez."
        }
      ]
    },
    {
      id: "sparse-bm25-vs-dense-vector",
      title: "2. Sparse (BM25 / TF-IDF) vs Dense (Vector) Arama Karşılaştırması",
      summary:
        "Kelime tabanlı seyrek (Sparse/BM25) arama kesin terim ve kod eşleşmelerinde rakipsizken, yoğun vektör (Dense) araması eş anlamlıları ve kavramsal niyeti yakalar.",
      sections: [
        {
          heading: "İki Farklı Dünya: Kelime Eşleşmesi vs Anlamsal Yakınlık",
          paragraphs: [
            "Modern vektör veritabanları popülerleştiğinde birçok geliştirici klasik kelime aramasının (BM25) öldüğünü düşündü. Ancak kısa sürede acı bir gerçekle karşılaşıldı: Dense embedding modelleri <code>'araba'</code> ile <code>'otomobil'</code> arasındaki anlamsal yakınlığı harika yakalarken; <code>'SKU-9981-B'</code> ürün kodu, <code>'Madde 14/2-c'</code> kanun numarası veya <code>'NullPointerException'</code> sınıf adı gibi birebir eşleşmelerde şaşırtıcı derecede başarısız olabiliyordu.",
            "Bunun nedeni iki temsil biçiminin matematiğidir. <strong>Sparse (Seyrek) Vektörler</strong> sözlük boyutundadır (ör. 100.000 boyutlu ve çoğu sıfır olan vektör) ve her boyut somut bir kelimeye karşılık gelir. <strong>Dense (Yoğun) Vektörler</strong> ise metnin genel anlamını 768 veya 1536 adet kayan noktalı sayıya sıkıştırır; bu sıkıştırma sırasında nadir özel isimler ve seri numaraları bulanıklaşır."
          ],
          bullets: [
            "<strong>BM25 (Best Matching 25):</strong> TF-IDF'in geliştirilmiş endüstri standardıdır. Bir terimin belgede geçme sıklığını (TF) doygunluk (saturation) ile sınırlar, nadir kelimelere yüksek ağırlık (IDF) verir ve uzun belgeleri adil biçimde normalize eder.",
            "<strong>Dense Bi-Encoder:</strong> Sorguyu ve belgeleri aynı çok boyutlu anlamsal uzaya gömer (embedding). Kelimeler hiç ortak olmasa bile ('fatura itirazı' vs 'tahsilat uyuşmazlığı') kosinüs benzerliği yüksek çıkar.",
            "<strong>Learned Sparse (SPLADE):</strong> Hem seyrek kelime hassasiyetini koruyan hem de sinir ağıyla eş anlamlı terim genişletmesi yapan modern hibrit seyrek temsildir."
          ],
          table: {
            headers: ["Özellik", "Sparse Arama (BM25)", "Dense Arama (Vector Embedding)"],
            rows: [
              ["Vektör Yapısı", "Çok yüksek boyutlu (~50k+), %99.9'u sıfır", "Sabit boyutlu (384 - 3072), tamamı dolu float"],
              ["Eş Anlamlı & Kavramsal Arama", "Zayıf ('ücret' ile 'maaş' eşleşmez)", "Çok Güçlü (anlamsal yakınlığı yakalar)"],
              ["Kesin Kod / ID / Kısaltma", "Mükemmel ('ISO-27001', 'v2.4.1', TC/Vergi No)", "Zayıf (yakın sürüm veya kodlarla karıştırır)"],
              ["Alan Dışı (Out-of-Domain) Veri", "Eğitim gerektirmez, her dil/jargonda anında çalışır", "Domain jargonu embedding modelinde yoksa bozulur"],
              ["İndeksleme & Maliyet", "Ters indeks (Inverted Index), çok ucuz ve hızlı", "GPU/API embedding maliyeti + HNSW RAM tüketimi"]
            ]
          }
        },
        {
          heading: "BM25 Formülünün Sezgisel Mantığı",
          paragraphs: [
            "BM25'i klasik TF-IDF'ten üstün kılan iki sihirli hiperparametresi vardır: <code>k1</code> (terim frekansı doygunluğu, genelde 1.2 - 1.5) ve <code>b</code> (belge uzunluğu normalizasyonu, genelde 0.75). Klasik TF-IDF'te bir kelime belgede 10 kez geçiyorsa 1 kez geçene göre 10 kat puan alırken, BM25'te 3-4 tekrardan sonra puan artışı yataylaşır (asymptotic saturation).",
            "Ayrıca <code>IDF (Inverse Document Frequency)</code> sayesinde <em>'ve', 'ile', 'sistem'</em> gibi her belgede geçen kelimelerin ağırlığı sıfıra yaklaşırken, yalnızca 2 belgede geçen <code>'idempotency_key'</code> terimi aramada belirleyici sinyali üretir."
          ],
          callout: {
            type: "tip",
            title: "Türkçe İçin BM25 İpucu: Eklemeli Dil (Morphology)",
            text: "Türkçe sondan eklemeli bir dildir ('sözleşme', 'sözleşmelerimizden', 'sözleşmenin'). Ham whitespace tokenizer ile BM25 çalıştırırsanız bu kelimeler eşleşmez! Türkçe BM25 indekslerinde mutlaka Zemberek/Snowball kök bulucu (stemmer) veya n-gram / subword tokenizer kullanın."
          },
          example: {
            title: "Örnek: Ürün Kodu vs Kavramsal Soru Karşılaştırması",
            language: "python",
            code:
              "# Senaryo 1: Kesin kod araması -> BM25 kazanır\n" +
              'query_exact = "TX-8840 sensör kalibrasyon voltajı nedir?"\n\n' +
              "# Senaryo 2: Kavramsal/eş anlamlı arama -> Dense Vector kazanır\n" +
              'query_semantic = "Cihaz aşırı ısınıp kapanırsa nasıl soğutulur?"\n' +
              '# (Belgede "ısı" yerine "termal eşik aşımı ve fan devri" yazıyor olabilir!)',
            explanation:
              "Aşağıdaki etkileşimli simülatörde aynı belge havuzu üzerinde strategy değerini 'bm25' ve 'dense' arasında değiştirerek hangi sorgu tipinde hangisinin öne çıktığını test edebilirsiniz.",
            tryIt: {
              mode: "rag",
              title: "Kendin Dene: BM25 vs Dense Arama Laboratuvarı",
              starterCode: JSON.stringify(
                {
                  query: "TX-8840 modülünün kalibrasyon voltajı kaç volttur?",
                  strategy: "bm25",
                  rerank: false,
                  chunkSize: 200,
                  topK: 3,
                  documents: [
                    "TX-8800 Serisi Genel Bakış: Endüstriyel basınç sensörlerimiz 24V DC besleme ile çalışır.",
                    "Teknik Bülten TX-8840: Bu özel alt modelde referans kalibrasyon voltajı tam olarak 3.35V olarak ayarlanmalıdır.",
                    "Termal Koruma Rehberi: Aşırı sıcaklık algılandığında sistem otomatik uyku moduna geçer ve fan devrini %100'e çıkarır.",
                    "TX-8890 Yüksek Basınç Sensörü: Kalibrasyon voltajı 5.0V olup deniz altı platformlarında kullanılır."
                  ]
                },
                null,
                2
              ),
              hint: "Önce \"bm25\" ile TX-8840 sorgusunu çalıştırın; ardından sorguyu \"cihaz çok ısınırsa ne olur\" yapıp \"bm25\" ile \"dense\" farkını inceleyin."
            }
          }
        }
      ],
      quiz: [
        {
          question: "BM25 algoritmasındaki k1 (doygunluk) parametresinin temel görevi nedir?",
          options: [
            "Vektör boyutunu 1536'dan 768'e düşürmek",
            "Bir kelimenin aynı belgede aşırı tekrar etmesinin skoru sınırsızca şişirmesini engellemek",
            "Metni İngilizceden Türkçeye çevirmek",
            "LLM'in yanıt üretme süresini kısaltmak"
          ],
          correctIndex: 1,
          explanation:
            "k1 parametresi terim frekansına doygunluk sınırı koyar; böylece bir kelimenin 50 kez geçmesi, 5 kez geçmesine kıyasla skoru 10 kat patlatmaz."
        },
        {
          question: "Aşağıdaki sorgulardan hangisinde Sparse (BM25) aramanın salt Dense (Vector) aramaya göre çok daha isabetli olması beklenir?",
          options: [
            "'Müşteri memnuniyetini artırmak için neler yapabiliriz?'",
            "'Stresli çalışma ortamının çalışan motivasyonuna etkileri'",
            "'CVE-2024-3094 güvenlik açığı hangi xz-utils sürümünü etkiliyor?'",
            "'Uzaktan çalışmanın avantajları ve dezavantajları'"
          ],
          correctIndex: 2,
          explanation:
            "'CVE-2024-3094' ve 'xz-utils' gibi spesifik kod ve paket adlarında BM25 ters indeks üzerinden kesin terim eşleşmesi yaptığı için bulanıklaşma yaşamaz."
        }
      ]
    },
    {
      id: "hybrid-search-ve-rrf",
      title: "3. Hybrid Search & Reciprocal Rank Fusion (RRF) Matematiği",
      summary:
        "BM25 ve Dense Vector sonuçlarını ham skor kalibrasyonuna gerek kalmadan birleştiren Reciprocal Rank Fusion (RRF) algoritması, modern üretim RAG sistemlerinin varsayılan standardıdır.",
      sections: [
        {
          heading: "Neden Ham Skorları Doğrudan Toplayamayız?",
          paragraphs: [
            "Hem kesin kelime eşleşmesini (BM25) hem de anlamsal yakınlığı (Dense) aynı anda kazanmak için <strong>Hybrid Search (Hibrit Arama)</strong> kullanılır. Sorgu paralel olarak hem BM25 indeksine hem de Vektör indeksine gönderilir ve iki ayrı sıralı liste döner.",
            "Ancak burada kritik bir matematiksel engel vardır: <strong>BM25 skorları üst sınırı olmayan sayılardır</strong> (örneğin <code>0.0</code> ile <code>42.7</code> arası değişebilir), oysa <strong>Cosine Similarity skorları <code>-1</code> ile <code>+1</code> (genelde <code>0.65 - 0.92</code>)</strong> arasına sıkışmıştır. Bu iki skoru doğrudan toplarsanız (<code>BM25 + Cosine</code>), BM25 skoru vektör skorunu tamamen ezer. Min-Max normalizasyonu ise her sorguda dağılım değiştiği için uç değerlere (outlier) karşı kırılgandır."
          ],
          diagram:
            "                     ┌──► [BM25 Ters İndeks]   ──► Sıralı Liste A (1., 2., 3. ...)\n" +
            "Kullanıcı Sorgusu ───┤                                            │\n" +
            "                     └──► [HNSW Vektör İndeks] ──► Sıralı Liste B (1., 2., 3. ...)\n" +
            "                                                                  │\n" +
            "                                                                  ▼\n" +
            "                                              ┌───────────────────────────────────────┐\n" +
            "                                              │ Reciprocal Rank Fusion (RRF)          │\n" +
            "                                              │ score(d) = Σ  1 / (k + rank_i(d))     │\n" +
            "                                              └───────────────────┬───────────────────┘\n" +
            "                                                                  ▼\n" +
            "                                                     Birleşik Hibrit Top-K Adaylar"
        },
        {
          heading: "Reciprocal Rank Fusion (RRF) Formülü ve Uygulaması",
          paragraphs: [
            "Cormack ve arkadaşları tarafından geliştirilen <strong>Reciprocal Rank Fusion (RRF)</strong> bu sorunu son derece zarif biçimde çözer: Ham skorları tamamen çöpe atar ve yalnızca belgenin her bir listedeki <strong>sırasını (rank: 1, 2, 3...)</strong> kullanır!",
            "Formül şöyledir: <code>RRF_Score(d) = 1 / (k + rank_bm25(d)) + 1 / (k + rank_dense(d))</code>. Buradaki <code>k</code> sabiti (literatürde standart değeri <strong>60</strong>'tır) tek bir listede 1. sırada çıkan gürültülü bir belgenin, her iki listede de 3. sırada çıkan tutarlı bir belgeyi ezmesini engeller. Yani RRF, <strong>iki arama motorunun uzlaştığı (konsensüs sağladığı) belgelere ekstra ödül verir.</strong>"
          ],
          table: {
            headers: ["Belge", "BM25 Sırası", "Dense Sırası", "RRF Hesabı (k = 60)", "Toplam RRF Skoru"],
            rows: [
              [
                "Belge A (Sadece BM25'te 1.)",
                "1. sıra",
                "Listede yok (∞)",
                "1/(60+1) + 0",
                "0.01639"
              ],
              [
                "Belge B (Sadece Dense'te 1.)",
                "Listede yok (∞)",
                "1. sıra",
                "0 + 1/(60+1)",
                "0.01639"
              ],
              [
                "Belge C (İkisinde de 3. sırada!)",
                "3. sıra",
                "3. sıra",
                "1/(60+3) + 1/(60+3)",
                "0.03175  ★ KAZANAN"
              ]
            ]
          },
          callout: {
            type: "note",
            title: "Ağırlıklı RRF (Weighted RRF)",
            text: "Hukuk ve teknik dokümantasyon gibi kesin terim ağırlıklı alanlarda BM25'e 0.6, Dense aramaya 0.4 çarpanı vererek Weighted RRF uygulayabilirsiniz: w_bm25 / (k + rank_bm25) + w_dense / (k + rank_dense)."
          },
          example: {
            title: "Örnek: Python ile Temiz RRF Birleştirici",
            language: "python",
            code:
              "def reciprocal_rank_fusion(ranked_lists: list[list[str]], k: int = 60) -> list[tuple[str, float]]:\n" +
              "    rrf_scores = {}\n" +
              "    for result_list in ranked_lists:\n" +
              "        for rank, doc_id in enumerate(result_list, start=1):\n" +
              "            rrf_scores[doc_id] = rrf_scores.get(doc_id, 0.0) + 1.0 / (k + rank)\n" +
              "    return sorted(rrf_scores.items(), key=lambda item: item[1], reverse=True)\n\n" +
              'bm25_hits  = ["doc_7", "doc_3", "doc_9", "doc_1"]\n' +
              'dense_hits = ["doc_2", "doc_3", "doc_7", "doc_5"]\n' +
              "print(reciprocal_rank_fusion([bm25_hits, dense_hits]))\n" +
              '# Çıktı: [("doc_3", 0.0320), ("doc_7", 0.0317), ...] -> İki listenin uzlaştığı doc_3 zirvede!',
            explanation:
              "Hiçbir hiperparametre eğitimi veya skor normalizasyonu gerektirmeyen bu 8 satırlık fonksiyon, tekli arama motorlarına göre Recall@10 değerini ortalama %12-%25 artırır.",
            tryIt: {
              mode: "rag",
              title: "Kendin Dene: Hybrid RRF Birleştirme Simülatörü",
              starterCode: JSON.stringify(
                {
                  query: "KVK-18 maddesine göre kişisel verilerin silinme süresi ve imha yükümlülüğü nedir?",
                  strategy: "hybrid_rrf",
                  rerank: true,
                  chunkSize: 240,
                  chunkOverlap: 40,
                  topK: 3,
                  documents: [
                    "Genel Gizlilik İlkeleri: Şirketimiz kullanıcı mahremiyetine saygı duyar ve verileri şifreli saklar.",
                    "Uyum Prosedürü KVK-18: İşlenme şartları ortadan kalkan kişisel veriler, ilk periyodik imha döneminde ve en geç 180 gün içinde silinir veya anonim hale getirilir.",
                    "Veri Saklama Yedekleme Politikası: Sunucu yedekleri her gece 03:00'te farklı coğrafi bölgeye kopyalanır.",
                    "KVK-12 Veri Güvenliği: Veri sorumlusu hukuka aykırı erişimi önlemek için teknik tedbirleri almakla yükümlüdür."
                  ]
                },
                null,
                2
              ),
              hint: "strategy alanını sırasıyla \"dense\", \"bm25\" ve \"hybrid_rrf\" yaparak KVK-18 belgesinin RRF konsensüs skorunu karşılaştırın."
            }
          }
        }
      ],
      quiz: [
        {
          question: "Reciprocal Rank Fusion (RRF) neden ham BM25 ve Cosine Similarity skorlarını doğrudan toplamaz?",
          options: [
            "Toplama işlemi CPU'da çok yavaş çalıştığı için",
            "BM25 ve Cosine Similarity skorlarının ölçekleri ve dağılımları birbirinden tamamen farklı olduğu için",
            "Vektör veritabanları ondalıklı sayı döndürmediği için",
            "RRF yalnızca tek bir arama motoruyla çalıştığı için"
          ],
          correctIndex: 1,
          explanation:
            "BM25 üst sınırı olmayan skorlar üretirken Cosine [-1, 1] aralığındadır. RRF ham skorlar yerine sıralama pozisyonlarını (1/(k+rank)) kullanarak kalibrasyon sorununu ortadan kaldırır."
        },
        {
          question: "RRF formülünde (k=60) bir belge yalnızca BM25'te 1. sıradaysa, diğer bir belge ise hem BM25'te hem Dense aramada 2. sıradaysa hangisi üstte yer alır?",
          options: [
            "Yalnızca BM25'te 1. olan belge (1/61 ≈ 0.0164)",
            "Her iki listede de 2. sırada olan belge (2/62 ≈ 0.0323)",
            "İkisi de eşit puan alır",
            "Sadece Dense aramada 1. olan belge"
          ],
          correctIndex: 1,
          explanation:
            "2/(60+2) = 0.03226 değeri, 1/(60+1) = 0.01639 değerinin neredeyse iki katıdır. RRF, iki farklı arama paradigmasının ortaklaşa doğruladığı belgelere öncelik verir."
        }
      ]
    },
    {
      id: "sorgu-donusturme-teknikleri",
      title: "4. Sorgu Dönüştürme: Multi-Query, HyDE, Step-Back & Decomposition",
      summary:
        "Kullanıcının kısa, belirsiz veya çok parçalı ham sorusunu doğrudan veritabanına sormak yerine, arama öncesi LLM ile optimize edilmiş sorgulara dönüştürmek Retrieval başarısını sıçratır.",
      sections: [
        {
          heading: "Kullanıcı Sorusu ≠ İyi Arama Sorgusu",
          paragraphs: [
            "Kullanıcılar sohbet arayüzlerine eksik, devrik veya tek cümlede üç farklı soru barındıran ifadeler yazarlar: <em>'Geçen yılki büyümemiz rakiplere göre nasıldı ve iade oranımız neden arttı?'</em> Bu cümleyi tek bir vektöre dönüştürüp aratırsanız, ne büyüme raporunu ne rakip analizini ne de iade istatistiklerini tam olarak yakalayabilirsiniz.",
            "Ayrıca <strong>Asimetri Sorunu</strong> vardır: Kullanıcı 5 kelimelik bir <em>soru</em> sorar, ancak veritabanındaki belgeler 200 kelimelik <em>açıklayıcı cevap paragraflarıdır</em>. Soru cümlesinin vektörü ile cevap paragrafının vektörü her zaman üst üste düşmez. <strong>Query Transformation (Sorgu Dönüştürme)</strong> teknikleri bu boşluğu arama öncesinde kapatır."
          ],
          table: {
            headers: ["Teknik", "Çalışma Prensibi", "Çözdüğü Problem", "Ek Maliyet / Gecikme"],
            rows: [
              [
                "Multi-Query Expansion",
                "Sorguyu 3-4 farklı perspektif ve eş anlamlı kelimeyle yeniden yazar, sonuçları RRF ile birleştirir.",
                "Kullanıcının kötü kelime seçimi veya tek yönlü ifade darlığı",
                "1 hızlı LLM çağrısı + paralel arama"
              ],
              [
                "HyDE (Hypothetical Document Embeddings)",
                "LLM önce soruya 'varsayımsal bir cevap paragrafı' yazar; soru yerine bu hayali cevabın vektörüyle arama yapılır.",
                "Kısa soru ile uzun teknik belge arasındaki soru-cevap vektör asimetrisi",
                "1 LLM çağrısı (halüsinasyon riski kontrollü tutulmalı)"
              ],
              [
                "Step-Back Prompting",
                "Çok spesifik sorudan bir adım geri çekilip önce alttaki 'genel ilke/kural' sorusunu türetir ve ikisini birlikte arar.",
                "Detayda boğulup temel kural veya formül belgesini kaçırma",
                "1 LLM çağrısı + 2 paralel arama"
              ],
              [
                "Query Decomposition",
                "Karmaşık soruyu bağımsız veya sıralı alt sorulara (Sub-Queries) böler ve her birini ayrı ayrı arar.",
                "Karşılaştırmalı ('A ile B farkı') ve çok parçalı sorular",
                "Alt soru sayısı kadar paralel arama"
              ]
            ]
          }
        },
        {
          heading: "HyDE ve Query Decomposition Nasıl Çalışır?",
          paragraphs: [
            "<strong>HyDE (Hypothetical Document Embeddings)</strong> ilk duyulduğunda şaşırtıcıdır: Henüz belgeleri görmemiş bir LLM'den soruya cevap yazmasını isteriz! LLM'in yazdığı bu hayali paragraftaki rakamlar yanlış (halüsinasyon) olabilir; ancak kullandığı <strong>doküman üslubu, teknik terimler ve cümle yapısı</strong> gerçek cevap belgesine çok benzer. Embedding uzayında bu varsayımsal paragraf, gerçek belgeye ham sorudan çok daha yakındır.",
            "<strong>Query Decomposition (Sorgu Ayrıştırma)</strong> ise <em>'2023 Q4 ile 2024 Q4 bulut maliyetlerimizi karşılaştır'</em> sorusunu tek seferde aramak yerine <code>Sorgu 1: 2023 Q4 bulut maliyeti</code> ve <code>Sorgu 2: 2024 Q4 bulut maliyeti</code> olarak ikiye böler. Böylece iki dönemin de tablosu eksiksiz getirilir."
          ],
          diagram:
            "                    ┌──► [HyDE] Sorudan Varsayımsal Cevap Paragrafı Üret ──► Dense Arama\n" +
            "Ham Kullanıcı       │\n" +
            "Sorusu         ─────┼──► [Multi-Query] 3 Farklı İfadeyle Yeniden Yaz    ──► Paralel Arama + RRF\n" +
            "                    │\n" +
            "                    └──► [Decomposition] Alt Sorulara Böl (Q1, Q2, Q3)  ──► Her Alt Soru İçin Top-K",
          callout: {
            type: "warning",
            title: "HyDE Ne Zaman Kullanılmamalı?",
            text: "Sorgu tamamen şirket içi özel kısaltmalardan oluşuyorsa (ör. 'PRJ- Zephyr faz 2 bütçesi?') LLM bu özel terimi hiç bilmediği için HyDE sırasında alakasız bir kurgu yazıp vektörü yanlış yöne çekebilir. Özel jargonlu sistemlerde HyDE yerine Decomposition + Hybrid RRF tercih edin."
          },
          example: {
            title: "Örnek: Sorgu Dönüştürme Yapılandırması",
            language: "json",
            code: JSON.stringify(
              {
                originalQuery: "Kurumsal planda yıllık ödemeye geçersek SSO açılır mı ve indirim oranı ne olur?",
                decomposition: [
                  "Kurumsal plan SSO (Single Sign-On) desteği şartları nelerdir?",
                  "Kurumsal planda aylık ödemeden yıllık ödemeye geçiş indirim oranı yüzde kaçtır?"
                ],
                stepBackQuery: "Plan katmanları (Starter, Pro, Enterprise) özellik ve fiyatlandırma matrisi nedir?"
              },
              null,
              2
            ),
            explanation:
              "İki ayrı konuyu (SSO özelliği ve yıllık indirim) tek cümlede soran kullanıcı sorgusu ayrıştırıldığında her iki belge de %100 isabetle yakalanır.",
            tryIt: {
              mode: "rag",
              title: "Kendin Dene: Ayrıştırılmış Sorgu ile İsabet Artırma",
              starterCode: JSON.stringify(
                {
                  query: "Enterprise planda SSO SAML entegrasyonu ve yıllık faturalandırma %20 indirim koşulları",
                  strategy: "hybrid_rrf",
                  rerank: true,
                  chunkSize: 220,
                  topK: 3,
                  documents: [
                    "Kimlik Doğrulama Rehberi: SAML 2.0 ve OIDC tabanlı SSO özelliği yalnızca Enterprise (Kurumsal) plan müşterileri için aktiftir.",
                    "Faturalandırma ve İndirimler: Yıllık peşin ödeme seçeneğine geçen tüm Pro ve Enterprise aboneliklerde liste fiyatı üzerinden %20 indirim uygulanır.",
                    "Starter Plan Limitleri: Ücretsiz planda en fazla 3 ekip üyesi ve 5 GB depolama alanı sunulmaktadır.",
                    "Şifre Sıfırlama: Hesap ayarlarından iki aşamalı doğrulama (2FA) SMS veya Authenticator ile açılabilir."
                  ]
                },
                null,
                2
              ),
              hint: "query alanına sadece \"geçersek ne olur\" gibi belirsiz bir soru yazıp çalıştırın, ardından ayrıştırılmış net terimlerle aradaki farkı görün."
            }
          }
        }
      ],
      quiz: [
        {
          question: "HyDE (Hypothetical Document Embeddings) tekniğinin temel çalışma mantığı nedir?",
          options: [
            "Belgeleri veritabanından silip yeniden indekslemek",
            "LLM'e sorunun varsayımsal bir cevap paragrafını yazdırıp, soru yerine bu taslak cevabın embedding vektörüyle belge aramak",
            "Sorgudaki tüm sesli harfleri kaldırmak",
            "Sadece SQL tablolarında arama yapmak"
          ],
          correctIndex: 1,
          explanation:
            "HyDE, kısa soru vektörü ile uzun cevap paragrafı vektörü arasındaki yapısal asimetriyi kapatmak için cevap formatında varsayımsal bir metin üretip onun vektörüyle arama yapar."
        },
        {
          question: "'A ürünü ile B ürününün garanti sürelerini ve iade şartlarını karşılaştır' gibi bir soruda en uygun sorgu dönüştürme tekniği hangisidir?",
          options: [
            "Query Decomposition (Alt sorulara ayrıştırma)",
            "Chunk boyutunu 10 karaktere düşürmek",
            "Sorguyu rastgele kırpmak",
            "Sadece tek bir Top-1 sonuç çekmek"
          ],
          correctIndex: 0,
          explanation:
            "Karşılaştırma soruları birden fazla varlık ve özellik içerir; Query Decomposition soruyu A garanti/iade ve B garanti/iade alt sorgularına bölerek her iki ürünün de belgelerinin eksiksiz gelmesini sağlar."
        }
      ]
    },
    {
      id: "reranking-contextual-retrieval-parent-child",
      title: "5. Cross-Encoder Reranking, Contextual Retrieval & Parent-Child Chunking",
      summary:
        "İki aşamalı Retrieval mimarisinde Cross-Encoder Reranker adayları derinlemesine puanlar; Contextual Retrieval ve Parent-Child Chunking ise parçalanmış belgelerin bağlam kaybını ortadan kaldırır.",
      sections: [
        {
          heading: "Bi-Encoder vs Cross-Encoder: İki Aşamalı (Two-Stage) Mimari",
          paragraphs: [
            "Vektör aramasında kullandığımız <strong>Bi-Encoder</strong> modelleri sorguyu ve belgeleri <em>birbirinden habersiz, ayrı ayrı</em> tek birer vektöre sıkıştırır. Bu sayede milyonlarca belge önceden indekslenir ve 10 milisaniyede aranabilir; ancak sıkıştırma yüzünden ince anlamsal nüanslar (ör. olumsuzluk ekleri, koşullu ifadeler) kaybolur.",
            "<strong>Cross-Encoder Reranker</strong> (ör. <code>Cohere Rerank</code>, <code>bge-reranker-v2-m3</code>) ise sorgu ile aday belgeyi <strong>aynı Transformer girdisinde yan yana koyar</strong> (<code>[CLS] Sorgu [SEP] Belge [SEP]</code>) ve tüm kelimeler arasında tam çapraz dikkat (Full Self-Attention) hesaplayarak <code>0..1</code> arası hassas bir alaka puanı üretir. Milyonlarca belgede çalıştırılamayacak kadar maliyetlidir; bu yüzden <strong>Hibrit Arama ile ilk 50 adayı hızlıca çekip, Cross-Encoder ile ilk 5'e indirmek</strong> altın standarttır."
          ],
          diagram:
            "10.000.000 Parça (Tüm Veritabanı)\n" +
            "       │\n" +
            "       ▼  [1. Aşama: BM25 + Bi-Encoder HNSW + RRF]  (~15 ms, Yüksek Recall)\n" +
            "   Top-50 Aday Parça\n" +
            "       │\n" +
            "       ▼  [2. Aşama: Cross-Encoder Reranker]        (~80 ms, Tam Cross-Attention)\n" +
            "   Top-5 Altın Parça ──► Parent Bağlamıyla Genişlet ──► LLM Yanıt Üretimi",
          table: {
            headers: ["Mimari", "Nasıl Hesaplar?", "Hız (1M Belgede)", "Doğruluk / Nüans", "Kullanım Yeri"],
            rows: [
              [
                "Bi-Encoder (Embedding)",
                "Sorgu ve belge ayrı vektörlenir, Cosine/Dot Product alınır.",
                "~5 - 20 ms (HNSW indeks ile)",
                "İyi (ancak vektör darboğazı var)",
                "1. Aşama: Milyonlarca belgeden Top-50 seçimi"
              ],
              [
                "Cross-Encoder (Reranker)",
                "Sorgu + Belge birlikte Transformer'a girer, token-token attention çalışır.",
                "1M belgede imkânsız; 50 adayda ~60-120 ms",
                "Çok Yüksek (olumsuzluk ve ince şartları yakalar)",
                "2. Aşama: Top-50 adayı Top-5'e süzme"
              ],
              [
                "ColBERT (Late Interaction)",
                "Her token için ayrı vektör saklar, arama anında MaxSim hesaplar.",
                "~30 - 60 ms (daha yüksek disk/RAM)",
                "Cross-Encoder'a çok yakın",
                "Düşük gecikmeli yüksek hassasiyetli arama"
              ]
            ]
          }
        },
        {
          heading: "Parent-Child Chunking & Contextual Retrieval",
          paragraphs: [
            "Chunk boyutunu seçerken klasik bir ikilem yaşanır: <strong>Küçük chunk (150-200 token)</strong> spesifik cümleyi aramada çok yüksek skorla bulur ama LLM'e gönderildiğinde önceki/sonraki paragraflar eksik olduğu için bağlam kopuktur. <strong>Büyük chunk (1000 token)</strong> ise LLM'e zengin bağlam sunar ama embedding vektörü sulandığı için aramada bulunamaz!",
            "Bu ikilemi çözen iki modern mimari vardır: <strong>(1) Parent-Child (Small-to-Big) Chunking:</strong> Aramayı 180 token'lık küçük <em>Child</em> parçalar üzerinde yapıp, eşleşme bulunduğunda LLM'e o parçanın ait olduğu 900 token'lık üst <em>Parent</em> bölümünü göndermek. <strong>(2) Contextual Retrieval (Anthropic yaklaşımı):</strong> İndeksleme sırasında her chunk'ın başına belgenin tamamından türetilmiş 1-2 cümlelik açıklayıcı bağlam özeti (<em>'Bu parça Acme A.Ş. 2024 Q3 finansal raporunun gelir tablosu bölümünden alınmıştır:'</em>) ekleyerek hem BM25 hem embedding indeksine kaydetmek."
          ],
          bullets: [
            "<strong>Yetim Zamir Sorunu:</strong> Ham chunk'ta sadece <em>'Bu oran geçen çeyreğe göre %14 artmıştır'</em> yazar — hangi şirket, hangi oran, hangi çeyrek belli değildir! Contextual Retrieval bu yetim zamirleri indeksleme anında çözer.",
            "<strong>%49 Daha Az Başarısız Arama:</strong> Anthropic'in yayınladığı ölçümlere göre Contextual Embeddings + Contextual BM25 + Reranking kombinasyonu, başarısız retrieval oranını %67'ye varan oranda düşürmektedir."
          ],
          callout: {
            type: "tip",
            title: "Contextual Retrieval Maliyetini %90 Düşürmek",
            text: "10.000 sayfalık bir dokümanda her chunk için tam belgeyi LLM'e göndermek pahalı görünebilir; ancak Prompt Caching (KV-Cache) kullanıldığında tam belge önbellekte tutulduğu için chunk başına bağlam üretme maliyeti kuruş seviyelerine iner."
          },
          example: {
            title: "Örnek: Ham Chunk vs Contextual Chunk Dönüşümü",
            language: "javascript",
            code:
              "// ❌ HAM CHUNK (Bağlamdan kopuk — aramada asla bulunamaz!)\n" +
              'const rawChunk = "Gelirler bir önceki döneme göre %18 büyüyerek 420 milyon TL seviyesine ulaşmıştır.";\n\n' +
              "// ✅ CONTEXTUAL CHUNK (İndeksleme öncesi bağlam başlığı eklenmiş)\n" +
              "const contextualChunk =\n" +
              '  "[Bağlam: Bu parça NovaTech A.Ş. 2024 3. Çeyrek (Q3) Faaliyet Raporu - Bulut Hizmetleri bölümünden alınmıştır.] " +\n' +
              '  "Gelirler bir önceki döneme göre %18 büyüyerek 420 milyon TL seviyesine ulaşmıştır.";',
            explanation:
              "Kullanıcı 'NovaTech 2024 Q3 bulut geliri ne kadar?' diye sorduğunda ham chunk içinde ne 'NovaTech' ne '2024 Q3' ne de 'bulut' kelimesi geçiyordu. Contextual başlık eklendiğinde hem BM25 hem Reranker parçayı ilk sıraya taşır!",
            tryIt: {
              mode: "rag",
              title: "Kendin Dene: Contextual Retrieval & Reranking Etkisi",
              starterCode: JSON.stringify(
                {
                  query: "NovaTech 2024 Q3 bulut hizmetleri geliri kaç milyon TL oldu?",
                  strategy: "hybrid_rrf",
                  rerank: true,
                  chunkSize: 250,
                  chunkOverlap: 40,
                  topK: 2,
                  documents: [
                    "Gelirler bir önceki döneme göre %12 büyüyerek 190 milyon TL seviyesine ulaşmıştır. (Bağlamsız ham parça)",
                    "[Bağlam: NovaTech A.Ş. 2024 Q3 Faaliyet Raporu — Bulut Hizmetleri Bölümü] Gelirler bir önceki döneme göre %18 büyüyerek 420 milyon TL seviyesine ulaşmıştır.",
                    "[Bağlam: NovaTech A.Ş. 2023 Q3 Faaliyet Raporu — Donanım Satışları] Donanım gelirleri 310 milyon TL olarak gerçekleşmiştir.",
                    "[Bağlam: NovaTech A.Ş. İnsan Kaynakları Raporu 2024] Ar-Ge ekibimiz 240 mühendise ulaşmıştır."
                  ]
                },
                null,
                2
              ),
              hint: "rerank: true/false değiştirerek ve belgelerdeki [Bağlam: ...] etiketini silip tekrar çalıştırarak Contextual Retrieval farkını bizzat görün."
            }
          }
        }
      ],
      quiz: [
        {
          question: "Cross-Encoder Reranker modeli neden doğrudan 10 milyon belgenin tamamı üzerinde ilk arama adımı olarak çalıştırılmaz?",
          options: [
            "Türkçe dilini desteklemediği için",
            "Her sorgu-belge çiftini birlikte Transformer'dan geçirdiği için milyonlarca belgede hesaplama süresi saniyeler/dakikalar süreceğinden",
            "Sadece 10 kelimeden kısa belgeleri okuyabildiği için",
            "Kosinüs benzerliği hesaplayamadığı için"
          ],
          correctIndex: 1,
          explanation:
            "Cross-Encoder önceden vektör indeksi oluşturamaz; sorgu anında her adayla çapraz dikkat hesaplar. Bu yüzden yalnızca ilk aşamadan gelen Top-25/100 aday üzerinde çalıştırılır."
        },
        {
          question: "Parent-Child (Small-to-Big) Chunking stratejisinin çözdüğü temel ikilem nedir?",
          options: [
            "Aramada küçük parçaların yüksek hassasiyetinden yararlanırken, LLM'e yanıt üretimi için geniş üst (Parent) bağlamı göndermek",
            "Veritabanı şifresini otomatik yenilemek",
            "Görsel dosyaları sese dönüştürmek",
            "Embedding modelini tamamen devre dışı bırakmak"
          ],
          correctIndex: 0,
          explanation:
            "Küçük (Child) parçalar spesifik soruya net eşleşir, eşleşen parçanın geniş (Parent) bölümü ise LLM'in eksik bağlam yüzünden hata yapmasını engeller."
        }
      ]
    }
  ]
});
