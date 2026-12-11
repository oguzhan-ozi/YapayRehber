window.registerTopic({
  id: "rag",
  order: 3,
  checklistOrder: 3,
  title: "RAG",
  checklistTitle: "RAG öğrenilecek",
  defaultCompleted: false,
  badge: "Çekirdek",
  description:
    "Büyük Dil Modellerini şirketinizin güncel ve özel verileriyle buluşturarak halüsinasyonu önleyen Retrieval-Augmented Generation (RAG) mimarisi: veri parçalama (chunking), embedding uzayı, vektör veritabanları (HNSW/IVF) ve uçtan uca üretim boru hattı.",
  lessons: [
    {
      id: "rag-nedir-neden-kullanilir",
      title: "RAG (Retrieval-Augmented Generation) Nedir ve Neden Kullanılır?",
      summary:
        "LLM'lerin parametrik bellek sınırlarını aşmak için neden RAG kullanıldığını ve RAG, Fine-Tuning ile Uzun Context yaklaşımlarının ne zaman seçileceğini öğrenin.",
      sections: [
        {
          heading: "Kapalı Kitap Sınavından Açık Kitap Sınavına Geçiş",
          paragraphs: [
            "Standart bir Büyük Dil Modeli yalnızca eğitildiği tarihe kadar gördüğü verileri ağırlıklarında (parametrik bellek) taşır. Bu durum kurumsal uygulamalarda üç temel engele yol açar: <strong>Eğitim Kesim Tarihi (Knowledge Cutoff)</strong> sonrası gelişmeleri bilmemesi, <strong>şirket içi özel dokümanlara</strong> erişememesi ve emin olmadığı konularda çok ikna edici bir dille yanlış bilgi üretmesi (<strong>halüsinasyon</strong>).",
            "<strong>RAG (Retrieval-Augmented Generation — Erişim Destekli Üretim)</strong>, modele soru sormadan hemen önce harici bir bilgi tabanından soruyla en alakalı kanıt parçalarını bulup (<em>Retrieval</em>) istem bağlamına ekleyerek (<em>Augmentation</em>) modelin yalnızca bu kanıtlara dayanarak yanıt üretmesini (<em>Generation</em>) sağlayan mimaridir. Basit bir benzetmeyle: Standart LLM <strong>kapalı kitap</strong> sınava giren bir öğrenciyken, RAG sistemi doğru kaynak sayfaları önünde açık olan <strong>açık kitap</strong> bir uzmandır."
          ],
          diagram: [
            "  [ÇEVRİMDIŞI İNDEKSLEME HATTI (OFFLINE INDEXING)]",
            "  PDF / Wiki / SQL ──► Temizle & Parçala (Chunking) ──► Embedding ──► [Vector DB]",
            "",
            "  [ÇALIŞMA ZAMANI SORGULAMA HATTI (ONLINE QUERY)]",
            "  Kullanıcı Sorusu ──► Soru Embedding ──► [Vector DB'de En Yakın Top-K Parçayı Bul]",
            "                                                          │",
            "                                                          ▼",
            "  Kaynak Atıflı Yanıt ◄── [LLM] ◄── [System Kuralı + Top-K Kanıt + Kullanıcı Sorusu]"
          ].join("\n"),
          bullets: [
            "<strong>Anlık Güncellik:</strong> Yeni bir fiyat listesi veya yönetmelik yayınlandığında modeli yeniden eğitmek gerekmez; doküman saniyeler içinde indekslenir ve bir sonraki soruda kullanılır.",
            "<strong>Doğrulanabilirlik (Citations):</strong> Yanıtın hangi PDF'in kaçıncı sayfasından geldiği kullanıcıya doğrudan gösterilebilir.",
            "<strong>Yetki Kontrolü (ACL / RBAC):</strong> Arama aşamasında kullanıcının departmanına göre filtre uygulanarak yalnızca görmeye yetkili olduğu belgelerden yanıt üretilir."
          ]
        },
        {
          heading: "RAG vs Fine-Tuning vs Uzun Context Window",
          paragraphs: [
            "Yapay zeka mühendisliğinde en sık sorulan mimari soru <em>\"Verilerimizle modeli Fine-Tune mu etmeliyiz yoksa RAG mı kurmalıyız?\"</em> sorusudur. Altın kural şudur: <strong>Fine-Tuning modele yeni bir davranış, biçim veya uzmanlık jargonu öğretir; RAG ise modele güvenilir ve güncel olgusal bilgi (fact) sağlar.</strong> En gelişmiş kurumsal sistemler gerektiğinde ikisini birlikte kullanır."
          ],
          table: {
            headers: ["Kriter", "RAG", "Fine-Tuning (İnce Ayar)", "Sadece Uzun Context (Tümünü Yapıştır)"],
            rows: [
              [
                "Bilgi Güncelleme Hızı",
                "Saniyeler / Dakikalar (Yeni vektör ekle/sil)",
                "Saatler / Günler (Veri hazırlama + yeniden eğitim)",
                "Anlık (Ancak yalnızca küçük veri setlerinde)"
              ],
              [
                "Halüsinasyon & Kanıt",
                "Düşük risk — Doğrudan kaynak paragraf gösterilir",
                "Orta/Yüksek risk — Ağırlıklardan ezberden konuşur, kaynak veremez",
                "Orta risk — Çok dokümanda 'Lost in the Middle' oluşur"
              ],
              [
                "Veri Erişim Yetkisi (ACL)",
                "Çok kolay (Sorgu anında kullanıcı bazlı metadata filtresi)",
                "Çok zor (Ağırlıklara gömülen bilgi kullanıcıya göre gizlenemez!)",
                "Kolay (İstem öncesi uygulama katmanında filtre)"
              ],
              [
                "Ölçek & Maliyet",
                "Milyonlarca dokümanda bile sorgu başına sadece Top-K token ödenir",
                "Eğitim maliyeti yüksek, çıkarım istemi kısadır",
                "100+ sayfadan sonra sorgu başı gecikme ve fatura patlar"
              ],
              [
                "İdeal Senaryo",
                "Dinamik kurumsal bilgi bankası, teknik doküman, mevzuat soru-cevap",
                "Özel üslup, tıbbi/hukuki yazım tarzı, özel kod/DSL formatı öğretme",
                "Tek bir sözleşmeyi veya 10 sayfalık raporu tek oturumda inceleme"
              ]
            ]
          },
          callout: {
            type: "tip",
            title: "Mimari Karar Kuralı",
            text: "Bilginiz haftalık/günlük değişiyorsa, kaynak linki göstermeniz şartsa veya kullanıcı bazlı gizlilik (yetki filtresi) varsa çözüm Fine-Tuning değil kesinlikle RAG'dır!"
          },
          example: {
            title: "Örnek: Kurumsal İK Bilgi Bankası İçin Temel RAG Konfigürasyonu",
            language: "json",
            code: JSON.stringify(
              {
                query: "Uzaktan çalışma ekipman desteği ne kadar ve kimler başvurabilir?",
                chunkSize: 220,
                chunkOverlap: 40,
                strategy: "dense",
                rerank: false,
                documents: [
                  "İK Yönetmeliği Madde 4: Tam zamanlı çalışanlara yılda bir kez ergonomi ve monitör alımı için 15.000 TL uzaktan çalışma ekipman desteği sağlanır. Deneme süresindeki çalışanlar 2. ayını doldurduktan sonra başvurabilir.",
                  "Yemek Kartı Politikası: Tüm saha ve ofis çalışanlarına günlük 350 TL yemek kartı bakiyesi her ayın ilk iş günü yüklenir.",
                  "Bilgi Güvenliği Kuralı: Şirket dizüstü bilgisayarlarında disk şifreleme (BitLocker/FileVault) ve VPN kullanımı zorunludur."
                ]
              },
              null,
              2
            ),
            explanation:
              "RAG arama motoru ilgisiz yemek kartı ve VPN belgelerini eleyip yalnızca İK Yönetmeliği Madde 4 parçasını getirir; böylece LLM 15.000 TL tutarını ve 2 ay şartını uydurmadan doğrudan kanıttan yanıtlar.",
            tryIt: {
              mode: "rag",
              title: "Kendin Dene: İlk RAG Sorgu Simülasyonu",
              starterCode: JSON.stringify(
                {
                  query: "Uzaktan çalışma ekipman desteği ne kadar ve başvuru şartı nedir?",
                  chunkSize: 220,
                  chunkOverlap: 40,
                  strategy: "dense",
                  rerank: true,
                  documents: [
                    "İK Yönetmeliği Madde 4: Tam zamanlı çalışanlara ergonomi ve monitör alımı için 15.000 TL uzaktan çalışma ekipman desteği sağlanır. Deneme süresindeki çalışanlar 2. ayını doldurduktan sonra başvurabilir.",
                    "Yemek Kartı Politikası: Tüm çalışanlara günlük 350 TL yemek kartı bakiyesi her ayın ilk iş günü yüklenir.",
                    "Seyahat Politikası: Şehir dışı görevlendirmelerde uçak bileti ve otel konaklaması departman bütçesinden karşılanır."
                  ]
                },
                null,
                2
              ),
              hint: "query alanındaki soruyu 'Günlük yemek ücreti ne kadar?' olarak değiştirip 'Çalıştır ❯' butonuna tıklayın."
            }
          }
        }
      ],
      quiz: [
        {
          question:
            "Her gün güncellenen ürün stok ve iade politikalarına göre kaynak maddesi göstererek yanıt vermesi gereken bir asistan için neden Fine-Tuning yerine RAG tercih edilir?",
          options: [
            "Fine-Tuning yapılan modeller Türkçe konuşamadığı için",
            "RAG yeniden eğitim gerektirmeden anlık veri güncellemesine, kullanıcı yetki filtrelemesine ve yanıtı kaynak belgeyle kanıtlamaya olanak tanıdığı için",
            "RAG hiçbir veritabanı kullanmadığı için",
            "Fine-Tuning yalnızca görüntü modellerinde çalıştığı için"
          ],
          correctIndex: 1,
          explanation:
            "Fine-Tuning statik davranış ve format öğretir; sık değişen olgusal veriler ve kaynak gösterme (citation) gereksinimleri RAG mimarisinin doğrudan kullanım alanıdır."
        },
        {
          question:
            "Bir şirkette İK maaş belgelerini yalnızca İK müdürlerinin görmesi gerekiyorsa tüm şirket belgeleriyle modeli Fine-Tune etmek neden ciddi bir güvenlik açığıdır?",
          options: [
            "Model ağırlıklarına gömülen bilgiler sorgu anında kullanıcı rolüne (ACL/RBAC) göre güvenilir şekilde filtrelenemeyeceği ve sızabileceği için",
            "Eğitim süresi 10 dakika uzayacağı için",
            "JSON çıktısı bozulacağı için",
            "Embedding boyutu küçüleceği için"
          ],
          correctIndex: 0,
          explanation:
            "Parametrik ağırlıklara karışan gizli veriye erişim kontrol listesi (ACL) uygulanamaz; RAG'da ise vektör araması sırasında metadata filtresiyle yetkisiz belgeler daha LLM'e hiç ulaşmadan elenir."
        }
      ]
    },
    {
      id: "rag-ingestion-ve-chunking",
      title: "Veri Hazırlama (Ingestion) & Chunking Stratejileri (Fixed, Recursive, Semantic)",
      summary:
        "RAG kalitesinin temelini belirleyen doküman ayrıştırma, metadata zenginleştirme ve doğru parçalama (chunking + overlap) stratejilerini ustalıkla uygulayın.",
      sections: [
        {
          heading: "Veri Hazırlama (Ingestion): \"Çöp Girerse Çöp Çıkar\"",
          paragraphs: [
            "Deneyimli yapay zeka mühendisleri bir RAG sistemindeki hataların büyük kısmının LLM'den değil, bozuk ayrıştırılmış PDF'lerden ve bağlamından koparılmış metin parçalarından kaynaklandığını bilir. İndekslemeden önce ham dokümanlar temiz bir <strong>Ingestion Pipeline (Veri Yükleme Hattı)</strong> üzerinden geçirilmelidir:",
            "Çok sütunlu PDF'lerde satırların birbirine karışması önlenmeli, HTML menü/footer gürültüleri silinmeli, tablolar Markdown veya JSON satır yapısını koruyacak şekilde dönüştürülmeli ve her parçaya mutlaka zengin <strong>Metadata</strong> (<code>kaynak_dosya</code>, <code>sayfa_no</code>, <code>ust_baslik_yolu</code>, <code>son_guncelleme</code>, <code>yetki_grubu</code>) iliştirilmelidir."
          ],
          callout: {
            type: "warning",
            title: "Yetim Parça (Orphan Chunk) Tuzağı",
            text: "Bir tablonun veya paragrafın başında '2025 Fiyat Tarifesi' yazıyor, 4 paragraf aşağıda ise sadece 'Kurumsal paket ücreti 900 USD olarak güncellenmiştir' yazıyorsa; alt paragraf tek başına parçalandığında hangi yıla ve hangi ürüne ait olduğu kaybolur! Parçalara üst bölüm başlığını (예: '[Bölüm: Bulut Sunucu > 2025 Fiyat Tarifesi]') önek olarak eklemek arama isabetini dramatik biçimde artırır."
          }
        },
        {
          heading: "Chunking Stratejileri ve Overlap (Örtüşme) Dengesi",
          paragraphs: [
            "50 sayfalık bir belgeyi tek bir vektöre sıkıştırırsanız tüm konuların ortalaması alınır ve spesifik sorular yakalanamaz; belgeyi 1'er cümlelik mikro parçalara bölerseniz de zamirler (<em>\"Bu tutar 30 gün içinde ödenir\"</em> — hangi tutar?) anlamını yitirir. Bu dengeyi kurmak için dört ana <strong>Chunking (Parçalama)</strong> stratejisi ve cümle sınırlarındaki anlam kopmasını önleyen <strong>%10-%20 Chunk Overlap (Örtüşme)</strong> kullanılır."
          ],
          diagram: [
            "  ORİJİNAL METİN AKIŞI:",
            "  [Cümle 1: Tanım] [Cümle 2: Şartlar] [Cümle 3: İstisna] [Cümle 4: Ceza Tutarı]",
            "",
            "  OVERLAP OLMADAN KESİM (Cümle 2-3 arası bağ kopabilir):",
            "  ├── Chunk 1: [Cümle 1] [Cümle 2] ──┤├── Chunk 2: [Cümle 3] [Cümle 4] ──┤",
            "",
            "  %20 OVERLAP İLE KESİM (Sınır bağlamı her iki parçada da korunur):",
            "  ├── Chunk 1: [Cümle 1] [Cümle 2] [Cümle 3] ──┤",
            "                         ├── Chunk 2: [Cümle 3] [Cümle 4] ──┤",
            "                         └───── Overlap ─────┘"
          ].join("\n"),
          table: {
            headers: ["Strateji", "Çalışma Mantığı", "Artıları & Eksileri", "Önerilen Kullanım"],
            rows: [
              [
                "Fixed-Size (Sabit Boyutlu)",
                "Metni sabit N token/karakterde bir (overlap ile) böler",
                "(+) Çok hızlı ve basit (-) Cümleyi ve tabloyu ortadan ikiye bölebilir",
                "Yapısız düz loglar, hızlı prototipleme"
              ],
              [
                "Recursive Character",
                "Önce paragraf (\\n\\n), sığmazsa satır (\\n), sonra cümle (.) ve kelime sınırından böler",
                "(+) Paragraf ve cümle bütünlüğünü korur, endüstri varsayılanıdır",
                "Genel kurumsal dokümanlar, makaleler (400-800 token, %15 overlap)"
              ],
              [
                "Structure-Aware (Markdown/Kod)",
                "# Başlık hiyerarşisine, HTML etiketine veya AST fonksiyon sınırlarına göre böler",
                "(+) Tablo ve kod bloklarını asla ortadan kırmaz",
                "Teknik API dokümanları, Markdown bilgi tabanı, kaynak kodlar"
              ],
              [
                "Semantic Chunking",
                "Ardışık cümlelerin embedding benzerliğini ölçer; konu değiştiği kırılma noktasından böler",
                "(+) Yüksek anlamsal tutarlılık (-) İndeksleme maliyeti daha yüksektir",
                "Başlık yapısı olmayan uzun transkriptler, kitap bölümleri"
              ]
            ]
          },
          example: {
            title: "Örnek: Chunk Boyutu ve Overlap Ayarının Erişim Üzerindeki Etkisi",
            language: "json",
            code: JSON.stringify(
              {
                query: "Kurumsal planda yedekleme sıklığı nedir ve veri saklama süresi kaç gündür?",
                chunkSize: 160,
                chunkOverlap: 35,
                strategy: "dense",
                rerank: true,
                documents: [
                  "Bölüm 1 - Standart Plan: Günlük otomatik yedekleme yapılır ve yedekler 7 gün boyunca saklanır. Tek tıkla geri yükleme panelden başlatılabilir.",
                  "Bölüm 2 - Kurumsal Plan: Her 15 dakikada bir artımlı (incremental) veritabanı yedeklemesi alınır. Tüm kurumsal yedekler coğrafi yedekli kasada 90 gün boyunca şifreli olarak saklanır.",
                  "Bölüm 3 - Destek Yanıt Süreleri: Kritik üretim kesintilerinde Kurumsal Plan müşterilerine 7/24 telefon ve 15 dakika ilk yanıt garantisi sunulur."
                ]
              },
              null,
              2
            ),
            explanation:
              "Bölüm başlıkları metinle birlikte korunduğu ve chunkSize/chunkOverlap dengeli seçildiği için 'Standart Plan (7 gün)' ile 'Kurumsal Plan (90 gün)' birbirine karışmadan doğru parça çekilir.",
            tryIt: {
              mode: "rag",
              title: "Kendin Dene: Chunk Size & Overlap Deneyi",
              starterCode: JSON.stringify(
                {
                  query: "Kurumsal planda yedekleme sıklığı ve saklama süresi kaç gündür?",
                  chunkSize: 150,
                  chunkOverlap: 30,
                  strategy: "dense",
                  rerank: true,
                  documents: [
                    "Standart Plan Yedekleme: Günlük otomatik yedekleme yapılır ve tüm yedekler 7 gün boyunca saklanır.",
                    "Kurumsal Plan Yedekleme: Her 15 dakikada bir artımlı yedekleme alınır. Kurumsal yedekler coğrafi yedekli depolamada 90 gün boyunca şifreli saklanır.",
                    "Ücretsiz Deneme Planı: Otomatik yedekleme bulunmaz, kullanıcılar manuel dışa aktarım yapabilir."
                  ]
                },
                null,
                2
              ),
              hint: "chunkSize değerini 60 gibi çok küçük veya 300 gibi büyük değerlere çekip oluşan parçaları (chunks) ve skorları 'Çalıştır ❯' ile karşılaştırın."
            }
          }
        }
      ],
      quiz: [
        {
          question:
            "Chunking (parçalama) sırasında %10-%20 oranında 'Chunk Overlap' (örtüşme) kullanılmasının temel amacı nedir?",
          options: [
            "Veritabanı disk kullanımını gereksiz yere büyütmek",
            "Kesim sınırına denk gelen cümlelerin ve zamirlerin bağlamının iki komşu parça arasında kopmasını engellemek",
            "Embedding vektör boyutunu 1536'dan 512'ye düşürmek",
            "LLM'in JSON şemasını doğrulamak"
          ],
          correctIndex: 1,
          explanation:
            "Kesim noktasına denk gelen bir fikir iki parçaya bölündüğünde overlap alanı her iki parçada da cümlenin öncesini/sonrasını koruyarak anlam kaybını önler."
        },
        {
          question:
            "Genel kurumsal metin dokümanlarını parçalarken başlangıç için endüstri standardı kabul edilen yaklaşım hangisidir?",
          options: [
            "Belgeyi her 10 karakterde bir kelimenin ortasından kesmek",
            "500 sayfalık PDF'i hiç bölmeden tek bir chunk yapmak",
            "Paragraf ve cümle sınırlarına saygı duyan Recursive Character / Structure-Aware parçalama + her parçaya üst başlık ve kaynak metadata'sı eklemek",
            "Tüm noktalama işaretlerini ve başlıkları silmek"
          ],
          correctIndex: 2,
          explanation:
            "Doğal dil ve yapı sınırlarını (başlık -> paragraf -> cümle) koruyan hiyerarşik parçalama ve üst başlık metadata zenginleştirmesi en yüksek erişim kalitesini sağlar."
        }
      ]
    },
    {
      id: "rag-embedding-ve-vektor-uzayi",
      title: "Embedding Modelleri & Vektör Uzayı Mantığı (Cosine Similarity)",
      summary:
        "Metinlerin çok boyutlu sayısal vektörlere nasıl dönüştürüldüğünü, Cosine Similarity matematiğini ve üretimde doğru Embedding modeli seçim kriterlerini kavrayın.",
      sections: [
        {
          heading: "Kelimelerden Anlam Koordinatlarına: Dense Embedding",
          paragraphs: [
            "Klasik kelime araması (<code>CTRL+F</code> veya SQL <code>LIKE '%kira%'</code>) yalnızca harf eşleşmesine bakar: Kullanıcı <em>\"iş sözleşmesi fesih tazminatı\"</em> yazdığında dokümanda <em>\"çalışan işten ayrılma kıdem ödemesi\"</em> geçiyorsa sıfır sonuç döndürür.",
            "<strong>Embedding Modelleri</strong> (Bi-Encoder Transformer ağları), bir cümleyi veya paragrafı 768, 1024 veya 1536 adet ondalıklı sayıdan oluşan yoğun bir vektöre (ör. <code>[0.021, -0.148, 0.892, ...]</code>) dönüştürür. Bu yüksek boyutlu geometrik uzayda <strong>farklı kelimelerle yazılmış olsalar bile aynı anlama gelen metinler birbirine çok yakın koordinatlara</strong> düşerken, alakasız konular birbirinden uzağa yerleşir."
          ],
          diagram: [
            "  YÜKSEK BOYUTLU VEKTÖR UZAYI (2B İzdüşüm):",
            "  ▲",
            "  │    ● \"Parolamı unuttum, giriş yapamıyorum\"",
            "  │      ● \"Şifre sıfırlama bağlantısı nasıl alınır?\"  ◄── Küçük Açı (Cosine ≈ 0.89)",
            "  │",
            "  │",
            "  │                                      ● \"Q4 sunucu elektrik maliyet raporu\"",
            "  │                                        (Büyük Açı / Uzak Bölge: Cosine ≈ 0.11)",
            "  └──────────────────────────────────────────────────────────►"
          ].join("\n")
        },
        {
          heading: "Cosine Similarity Matematiği ve Embedding Altın Kuralları",
          paragraphs: [
            "İki vektör <code>A</code> ve <code>B</code> arasındaki anlamsal yakınlığı ölçmek için en yaygın kullanılan metrik <strong>Cosine Similarity (Kosinüs Benzerliği)</strong> değeridir. Vektörlerin uzunluğundan bağımsız olarak aralarındaki açının kosinüsünü ölçer ve <code>-1</code> ile <code>+1</code> arasında (pratikte metin modellerinde <code>0.0</code> ile <code>1.0</code> arası) bir skor üretir. Vektörler birim uzunluğa normalize edilmişse (<code>||A|| = ||B|| = 1</code>), Cosine Similarity doğrudan çok hızlı hesaplanan <strong>Dot Product (İç Çarpım)</strong> işlemine eşit olur!"
          ],
          table: {
            headers: ["Metrik", "Formül Mantığı", "Özelliği", "Ne Zaman Kullanılır?"],
            rows: [
              [
                "Cosine Similarity",
                "(A · B) / (||A|| × ||B||)",
                "Metin uzunluğundan etkilenmez, yalnızca anlam yönünü (açıyı) ölçer",
                "Metin ve RAG sistemlerinde varsayılan standart"
              ],
              [
                "Dot Product (İç Çarpım)",
                "Σ (Ai × Bi)",
                "Normalize edilmiş vektörlerde Cosine ile birebir aynıdır ve SIMD ile en hızlısıdır",
                "Birim vektör üreten modern API'lerde (OpenAI, BGE, E5)"
              ],
              [
                "Euclidean Distance (L2)",
                "√ Σ (Ai - Bi)²",
                "İki nokta arasındaki düz çizgi mesafesi (küçük değer = daha yakın)",
                "Vektör büyüklüğünün de bilgi taşıdığı görsel/ses uzayları"
              ]
            ]
          },
          bullets: [
            "<strong>Model Eşleşmesi Zorunluluğu:</strong> Dokümanları hangi embedding modeliyle (ve boyutuyla) indekslediyseniz, kullanıcı sorgusunu da <strong>kesinlikle aynı modelin aynı sürümüyle</strong> vektöre çevirmelisiniz! İki farklı modelin vektör uzayları birbiriyle tamamen uyumsuzdur.",
            "<strong>Türkçe / Çok Dilli Kapasite:</strong> Yalnızca İngilizce eğitilmiş eski embedding modelleri Türkçe eklemeli yapıda düşük performans gösterir; Türkçe korpuslarda çok dilli (multilingual) veya Türkçe benchmark'ı yüksek modeller tercih edilmelidir.",
            "<strong>Matryoshka Embeddings (MRL):</strong> Yeni nesil modeller vektörün ilk 512 veya 256 boyutuna kırpılmasına izin vererek %2'den az doğruluk kaybıyla RAM kullanımını 3-4 kat azaltabilir."
          ],
          callout: {
            type: "warning",
            title: "Embedding Modelini Değiştirirseniz Yeniden İndeksleme Şarttır!",
            text: "Üretimde 'text-embedding-v1' modelinden 'text-embedding-v3' modeline geçmeye karar verdiğinizde, Vector DB'deki tüm mevcut doküman parçalarının yeni modelle baştan vektörleştirilmesi (re-indexing) zorunludur."
          },
          example: {
            title: "Örnek: JavaScript ile Cosine Similarity Hesaplama Fonksiyonu",
            language: "javascript",
            code: [
              "function cosineSimilarity(vecA, vecB) {",
              "  if (vecA.length !== vecB.length) {",
              "    throw new Error('Vektör boyutları eşleşmiyor!');",
              "  }",
              "  let dot = 0, normA = 0, normB = 0;",
              "  for (let i = 0; i < vecA.length; i++) {",
              "    dot += vecA[i] * vecB[i];",
              "    normA += vecA[i] * vecA[i];",
              "    normB += vecB[i] * vecB[i];",
              "  }",
              "  const denom = Math.sqrt(normA) * Math.sqrt(normB);",
              "  return denom === 0 ? 0 : +(dot / denom).toFixed(4);",
              "}",
              "",
              "// Örnek 4 boyutlu semantik vektörler:",
              "const queryVec = [0.82, 0.15, -0.10, 0.54]; // 'şifre sıfırlama'",
              "const doc1Vec  = [0.79, 0.18, -0.08, 0.58]; // 'parola yenileme adımları'",
              "const doc2Vec  = [-0.12, 0.91, 0.35, -0.05]; // 'yemekhane menüsü'",
              "",
              "console.log(cosineSimilarity(queryVec, doc1Vec)); // 0.9985 (Çok yakın!)",
              "console.log(cosineSimilarity(queryVec, doc2Vec)); // 0.0114 (Alakasız)"
            ].join("\n"),
            explanation:
              "Kelimeler farklı olsa bile ('şifre sıfırlama' vs 'parola yenileme') aynı yöne bakan vektörlerin kosinüs benzerliği 1.0'a çok yakın çıkarken, farklı konudaki doküman 0'a yakın skor alır.",
            tryIt: {
              mode: "rag",
              title: "Kendin Dene: Yoğun Vektör (Dense) vs Kelime (BM25) Eşleşmesi",
              starterCode: JSON.stringify(
                {
                  query: "Hesabıma giriş yapamıyorum, parolamı nasıl yenilerim?",
                  chunkSize: 200,
                  chunkOverlap: 30,
                  strategy: "dense",
                  rerank: true,
                  documents: [
                    "Kimlik Doğrulama Rehberi: Şifresini unutan kullanıcılar oturum açma ekranındaki 'Erişim Sıfırla' bağlantısına tıklayarak SMS doğrulama koduyla yeni anahtar belirleyebilir.",
                    "Ofis Giriş Kartı Prosedürü: Turnike giriş kartını kaybeden personel danışmadan geçici ziyaretçi kartı temin etmelidir.",
                    "Veritabanı Bakım Takvimi: Pazar gecesi 03:00-04:00 arası planlı indeks bakımı yapılacaktır."
                  ]
                },
                null,
                2
              ),
              hint: "strategy değerini 'dense', 'bm25' ve 'hybrid_rrf' arasında değiştirerek anlamsal eşleşme ile kelime eşleşmesinin farkını 'Çalıştır ❯' ile gözlemleyin."
            }
          }
        }
      ],
      quiz: [
        {
          question:
            "Normalize edilmiş (birim uzunluktaki) iki embedding vektörü arasındaki Cosine Similarity değeri 0.94 çıkıyorsa bu ne anlama gelir?",
          options: [
            "İki metnin karakter sayıları birebir aynıdır",
            "İki metin vektör uzayında neredeyse aynı yöne bakmaktadır, yani anlamsal olarak birbirine çok yakındır",
            "İki metin tamamen zıt konulardadır",
            "Vektör boyutları hatalıdır"
          ],
          correctIndex: 1,
          explanation:
            "Cosine Similarity 1.0'a yaklaştıkça iki vektör arasındaki açı 0 dereceye yaklaşır; bu da yüksek anlamsal benzerliği gösterir."
        },
        {
          question:
            "Dokümanlarınızı 1536 boyutlu A modeliyle indeksledikten sonra sorgu anında daha hızlı diye 768 boyutlu B modelini kullanırsanız ne olur?",
          options: [
            "Arama iki kat daha doğru çalışır",
            "Boyut uyuşmazlığı hatası alınır; boyutları aynı olsa bile farklı modellerin koordinat uzayları uyumsuz olduğu için arama sonuçları tamamen anlamsız çıkar",
            "Vector DB otomatik olarak modeli Fine-Tune eder",
            "Yalnızca Türkçe kelimeler eşleşir"
          ],
          correctIndex: 1,
          explanation:
            "Her embedding modeli kendi bağımsız geometrik uzayını öğrenir; indeksleme ve sorgulama vektörleri aynı model ailesinin aynı sürümünden üretilmelidir."
        }
      ]
    },
    {
      id: "rag-vector-database-mimarisi",
      title: "Vector Database Mimarisi (HNSW, IVF, Metadata İndeksleme)",
      summary:
        "Milyonlarca vektör içinde milisaniyeler altında arama yapan ANN (HNSW ve IVF) indekslerini, bellek nicemlemeyi (Quantization) ve Pre-Filtering mimarisini inceleyin.",
      sections: [
        {
          heading: "Neden ANN (Approximate Nearest Neighbor)? HNSW ve IVF Mimarisi",
          paragraphs: [
            "10.000 adet vektörünüz varken sorgu vektörünü tek tek hepsiyle karşılaştırmak (<strong>Flat / Brute-Force k-NN</strong>) birkaç milisaniye sürer ve %100 kesin sonuç verir. Ancak vektör sayısı 50 milyona çıktığında her sorguda 50 milyon × 1536 çarpım yapmak saniyeler sürer ve sistemi kilitler.",
            "<strong>Vector Database</strong> motorları (pgvector, Qdrant, Milvus, Weaviate, Pinecone), %98-%99 hatırlama doğruluğunu (recall) korurken aramayı <strong>3-10 milisaniyeye</strong> indiren <strong>ANN (Yaklaşık En Yakın Komşu)</strong> indeksleri kullanır. Endüstride iki temel indeks ailesi öne çıkar: Çok katmanlı otoyol grafı mantığıyla çalışan <strong>HNSW (Hierarchical Navigable Small World)</strong> ve uzayı Voronoi kümelerine (centroid) bölen <strong>IVF (Inverted File Index)</strong>."
          ],
          diagram: [
            "  HNSW ÇOK KATMANLI GRAF ARAMASI (Otoyoldan Sokağa İniş):",
            "",
            "  Katman 2 (Seyrek Otoyol) :  [Giriş] ───────────────► [Bölge Düğümü]",
            "                                                            │",
            "  Katman 1 (Ana Caddeler)  :       [Düğüm] ──────────► [Mahalle Düğümü]",
            "                                                            │",
            "  Katman 0 (Tüm Vektörler) :  ●──●──●──●──●──────────► [★ En Yakın Top-K!]"
          ].join("\n"),
          table: {
            headers: ["İndeks Türü", "Çalışma Prensibi", "Hız & Recall", "RAM Tüketimi & Maliyet"],
            rows: [
              [
                "Flat (Exact k-NN)",
                "Tüm vektörleri tek tek tarar",
                "%100 Recall, büyük veride çok yavaş — O(N)",
                "Ek indeks belleği yok (<50K vektör için ideal)"
              ],
              [
                "HNSW",
                "Üst katmanlarda uzun sıçramalar, alt katmanda yerel komşu gezintisi — O(log N)",
                "Çok yüksek hız + çok yüksek Recall (%97-%99)",
                "Yüksek RAM tüketir (Graf bağlantıları bellekte tutulur)"
              ],
              [
                "IVF / IVFPQ",
                "K-Means ile uzayı kümelere böler, sorguda sadece en yakın nprobe kümeye bakar",
                "Hızlı, Recall HNSW'den biraz düşük (nprobe ile ayarlanır)",
                "Düşük RAM! Product/Scalar Quantization (FP32 -> INT8/Binary) ile %75-%95 bellek tasarrufu"
              ]
            ]
          }
        },
        {
          heading: "Metadata İndeksleme: Pre-Filtering vs Post-Filtering Tuzağı",
          paragraphs: [
            "Gerçek üretim sistemlerinde neredeyse hiçbir vektör araması tek başına çalışmaz; her zaman bir iş kuralı filtresi eşlik eder: <code>WHERE tenant_id = 'musteri_42' AND yil >= 2025 AND yetki IN ('public', 'muhasebe')</code>.",
            "Eğer önce tüm veritabanında Top-5 vektörü bulup <strong>sonra</strong> metadata filtresi uygularsanız (<strong>Post-Filtering</strong>), gelen 5 sonucun tamamı başka müşterilere ait çıkabilir ve filtre sonrası elinizde <strong>0 sonuç</strong> kalır! Bu yüzden modern vektör veritabanları metadata alanları üzerinde ters indeks (inverted/payload index) kurarak HNSW graf gezintisi sırasında filtreyi eşzamanlı uygulayan <strong>Filterable ANN / Single-Stage Pre-Filtering</strong> mekanizmasını kullanır."
          ],
          callout: {
            type: "tip",
            title: "Teknoloji Seçim İpucu: Zaten PostgreSQL Kullanıyorsanız?",
            text: " birkaç milyon vektöre kadar ayrı bir altyapı yönetmek yerine PostgreSQL üzerinde 'pgvector' (HNSW indeksli + ACID işlemler + doğrudan SQL JOIN yeteneği) kullanmak operasyonel karmaşıklığı büyük ölçüde azaltır. Onlarca/yüzlerce milyon vektör ve yoğun dağıtık filtreleme gerektiğinde Qdrant, Milvus veya Weaviate gibi özel motorlara geçilir."
          },
          example: {
            title: "Örnek: pgvector Üzerinde HNSW İndeksi ve Metadata Filtreli RAG Sorgusu",
            language: "python",
            code: [
              "# 1. PostgreSQL + pgvector HNSW indeksi ve tenant metadata indeksi (SQL)",
              "CREATE_SQL = '''",
              "CREATE INDEX idx_chunks_embedding_hnsw",
              "  ON kb_chunks USING hnsw (embedding vector_cosine_ops)",
              "  WITH (m = 16, ef_construction = 64);",
              "",
              "CREATE INDEX idx_chunks_tenant_dept ON kb_chunks (tenant_id, department);",
              "'''",
              "",
              "# 2. Güvenli Çok Kiracılı (Multi-Tenant) Vektör Sorgusu",
              "QUERY_SQL = '''",
              "SELECT id, title, content,",
              "       1 - (embedding <=> %(query_vec)s::vector) AS cosine_score",
              "FROM kb_chunks",
              "WHERE tenant_id = %(tenant_id)s",
              "  AND department = ANY(%(allowed_depts)s)",
              "ORDER BY embedding <=> %(query_vec)s::vector",
              "LIMIT 5;",
              "'''"
            ].join("\n"),
            explanation:
              "hnsw indeksi cosine mesafesini (<=>) logaritmik sürede tararken WHERE tenant_id ve department koşulları başka müşteriye veya yetkisiz departmana ait hiçbir parçanın sorgu sonucuna sızmamasını garanti eder.",
            tryIt: {
              mode: "rag",
              title: "Kendin Dene: Hibrit ve Yeniden Sıralamalı (Reranked) Vektör Araması",
              starterCode: JSON.stringify(
                {
                  query: "HNSW indeksinde ef_search parametresi ne işe yarar?",
                  chunkSize: 220,
                  chunkOverlap: 35,
                  strategy: "hybrid_rrf",
                  rerank: true,
                  documents: [
                    "HNSW Parametreleri: m parametresi düğüm başına komşu bağlantı sayısını belirlerken, ef_search sorgu anında gezilecek aday havuzu genişliğini kontrol eder; ef_search yükseldikçe Recall doğruluğu artar ancak milisaniye gecikmesi bir miktar yükselir.",
                    "IVF-PQ Sıkıştırma: Product Quantization 32-bit float vektörleri alt uzaylara bölüp 8-bit kodlara sıkıştırarak RAM tüketimini %75 oranında düşürür.",
                    "Post-Filtering Riski: Top-K vektör çekildikten sonra tenant_id filtresi uygulanırsa sonuç kümesi boş dönebilir; bu nedenle filtreli HNSW taraması tercih edilmelidir."
                  ]
                },
                null,
                2
              ),
              hint: "query alanına 'RAM tüketimini düşürmek için hangi teknik kullanılır?' yazıp 'Çalıştır ❯' ile doğru parçanın çekilişini inceleyin."
            }
          }
        }
      ],
      quiz: [
        {
          question:
            "50 milyon vektörlük çok kiracılı (multi-tenant) bir veritabanında önce Top-5 en yakın vektörü bulup SONRA 'tenant_id = X' filtresi uygulamanın (Post-Filtering) en büyük tehlikesi nedir?",
          options: [
            "Gelen 5 vektörün tamamı diğer müşterilere ait olabileceği için filtre sonrası 0 sonuç dönmesi (boş yanıt)",
            "Vektör boyutunun iki katına çıkması",
            "Cosine Similarity değerinin negatif olması",
            "HNSW grafının silinmesi"
          ],
          correctIndex: 0,
          explanation:
            "Hedef müşterinin verisi toplam verinin %1'i ise global Top-5 içinde hiç yer almayabilir; bu yüzden filtreleme graf araması sırasında (Pre-Filtering / Filterable HNSW) yapılmalıdır."
        },
        {
          question:
            "HNSW indeks mimarisi yüksek arama hızını nasıl elde eder?",
          options: [
            "Rastgele 3 doküman seçip gerisini hiç okumayarak",
            "Üst katmanlarda uzun mesafeli seyrek sıçramalar yapıp alt katmanlara indikçe hedef bölgedeki yakın komşulara odaklanan hiyerarşik bir graf üzerinde O(log N) gezinti yaparak",
            "Tüm metinleri tek bir kelimede özetleyerek",
            "Vektörleri alfabetik sıralayarak"
          ],
          correctIndex: 1,
          explanation:
            "HNSW, skip-list ve küçük dünya (small-world) graf fikrini birleştirerek üst katmanlarda hızlı bölgeye yaklaşır, en alt katmanda hassas komşu taraması yapar."
        }
      ]
    },
    {
      id: "rag-uctan-uca-pipeline-ve-halusinasyon",
      title: "Uçtan Uca RAG Pipeline Kurulumu & Halüsinasyon Önleme",
      summary:
        "Sorgudan kaynak atıflı yanıta kadar üretim kalitesinde uçtan uca RAG hattı kurmayı ve halüsinasyonu engelleyen 5 savunma katmanını öğrenin.",
      sections: [
        {
          heading: "Üretim Seviyesi Uçtan Uca RAG Mimarisi",
          paragraphs: [
            "Temel bir RAG prototipi 15 satır kodla çalışsa da üretimde güvenilir çalışan bir RAG boru hattı yedi ardışık kalite kapısından oluşur: Sorgunun temizlenmesi, erişim (vektör/hibrit arama), <strong>benzerlik eşik kontrolü (similarity threshold / abstention)</strong>, sıralama iyileştirme (reranking), numaralı kaynak bloklarıyla <strong>Grounded Prompt</strong> montajı, satır içi atıflı (citation) üretim ve yanıt doğrulaması."
          ],
          diagram: [
            "  [1. Kullanıcı Sorusu]",
            "           │",
            "           ▼",
            "  [2. Embedding + Metadata Filtreli Arama (Top-15 Aday)]",
            "           │",
            "           ▼",
            "  [3. Reranker & Skor Eşiği Kontrolü (En İyi Top-4 Seçilir)]",
            "           │",
            "           ├──(En Yüksek Skor < 0.35 ise)──► \"Bilgi tabanında kayıt bulunamadı\"",
            "           │",
            "           ▼ (Yeterli Kanıt Var)",
            "  [4. Grounded Prompt Montajı: Kurallar + [K1..K4] Kanıtlar + Soru]",
            "           │",
            "           ▼",
            "  [5. LLM Üretimi: Kaynak Atıflı ([K1]) & Halüsinasyonsuz Yanıt]"
          ].join("\n")
        },
        {
          heading: "RAG Sistemlerinde Halüsinasyonu Önleyen 5 Mühendislik Kalkanı",
          paragraphs: [
            "Vektör veritabanından parça çekip isteme yapıştırmak tek başına halüsinasyonu sıfırlamaz! Eğer çekilen parçalar sorunun cevabını tam içermiyorsa, LLM yardımcı olma eğilimiyle kendi genel eğitim bilgisini kurumsal kuralmış gibi cevaba karıştırabilir. Bunu engellemek için aşağıdaki beş kalkan birlikte uygulanır:"
          ],
          table: {
            headers: ["Savunma Kalkanı", "Nasıl Uygulanır?", "Önlediği Hata"],
            rows: [
              [
                "1. Boş Sonuç Kapısı (Score Threshold)",
                "En iyi parçanın skoru eşik değerin (ör. 0.40) altındaysa LLM'i hiç çağırmadan 'Kayıt bulunamadı' dönülür",
                "Alakasız çöp parçalardan zorlama cevap uydurulmasını ve gereksiz token maliyetini önler"
              ],
              [
                "2. Strict Grounding Prompt",
                "'Ön bilgini KULLANMA; yalnızca sağlanan [Kaynak] bloklarına dayan, cevap yoksa BILGI_YOK de'",
                "Modelin dış dünyadaki genel kuralları şirket kuralı sanmasını engeller"
              ],
              [
                "3. Zorunlu Satır İçi Atıf (Citations)",
                "Her iddianın sonuna [Kaynak #1] şeklinde kanıt ID'si ve alıntı eklenmesi şemada zorunlu tutulur",
                "Kaynağı olmayan cümlenin hem model hem arayüz tarafından anında fark edilmesini sağlar"
              ],
              [
                "4. Tarih ve Sürüm Önceliği",
                "Her parçanın başına 'Yürürlük Tarihi: YYYY-MM-DD' yazılır ve çelişkide en güncel olanı seçme kuralı konur",
                "2023 ve 2026 yönetmelikleri aynı anda geldiğinde eski ücretin söylenmesini önler"
              ],
              [
                "5. Düşük Sıcaklık (temperature: 0)",
                "RAG yanıt sentezinde temperature 0.0 - 0.1 aralığına sabitlenir",
                "Yaratıcı kelime çeşitlemeleri sırasında rakam ve tarihlerin kaymasını önler"
              ]
            ]
          },
          callout: {
            type: "note",
            title: "Bilmediğini Söyleyebilen Sistem Güvenilirdir",
            text: "Kurumsal bir RAG sisteminin kalitesi yalnızca bildiği sorulara verdiği cevapla değil, dokümanlarda OLMAYAN bir soru sorulduğunda uydurmak yerine 'Bu konu sağlanan belgelerde yer almıyor' diyebilme başarısıyla ölçülür."
          },
          example: {
            title: "Örnek: Kaynak Atıflı ve Halüsinasyon Korumalı RAG Sentez Kodu",
            language: "javascript",
            code: [
              "async function answerWithGroundedRAG(query, vectorStore, llm) {",
              "  const hits = await vectorStore.search(query, { topK: 4, minScore: 0.42 });",
              "",
              "  // Kalkan 1: Yeterli kanıt yoksa LLM çağırmadan güvenli çıkış (Abstention)",
              "  if (hits.length === 0) {",
              "    return {",
              "      answer: 'Bilgi tabanında bu soruyla eşleşen doğrulanmış bir kayıt bulunamadı.',",
              "      citations: [],",
              "      grounded: true",
              "    };",
              "  }",
              "",
              "  const contextText = hits",
              "    .map((h, i) => `[K${i + 1} | Kaynak: ${h.source} | Tarih: ${h.date}]\\n${h.text}`)",
              "    .join('\\n\\n');",
              "",
              "  // Kalkan 2 & 3: Strict Grounding + Zorunlu Kaynak Şeması",
              "  const systemPrompt = [",
              "    'Yalnızca verilen [K#] kaynaklarına dayanarak yanıt ver.',",
              "    'Kendi genel bilgini ekleme; kaynaklarda cevap yoksa grounded=false döndür.',",
              "    'Her bilginin sonuna mutlaka [K1] gibi kaynak etiketi ekle.'",
              "  ].join(' ');",
              "",
              "  return await llm.generateJSON({",
              "    temperature: 0,",
              "    system: systemPrompt,",
              "    user: `KAYNAKLAR:\\n${contextText}\\n\\nSORU: ${query}`",
              "  });",
              "}"
            ].join("\n"),
            explanation:
              "minScore eşiği yetersiz aramalarda erken çıkış sağlarken; kaynakların tarih/dosya etiketiyle numaralandırılması ve temperature: 0 ile JSON çıktısı alınması uçtan uca izlenebilir, halüsinasyonsuz bir RAG yanıtı üretir.",
            tryIt: {
              mode: "rag",
              title: "Kendin Dene: Uçtan Uca Grounded RAG Laboratuvarı",
              starterCode: JSON.stringify(
                {
                  query: "API anahtarı sızdırıldığında kaç dakika içinde iptal edilmeli ve kime bildirilmelidir?",
                  chunkSize: 210,
                  chunkOverlap: 35,
                  strategy: "hybrid_rrf",
                  rerank: true,
                  documents: [
                    "[K1 | Guvenlik-SOP-2026.pdf]: Üretim API anahtarının sızdırıldığı tespit edildiği anda anahtar en geç 15 dakika içinde IAM panelinden iptal edilmeli (revoke) ve secops@sirket.com adresine olay raporu açılmalıdır.",
                    "[K2 | Log-Saklama-Politikasi.pdf]: Tüm kimlik doğrulama ve API erişim logları değiştirilemez (immutable) arşivde 365 gün boyunca saklanır.",
                    "[K3 | Sifre-Politikasi.pdf]: Çalışan hesaplarında donanım tabanlı MFA (FIDO2) kullanımı zorunludur ve oturum süresi 12 saattir."
                  ]
                },
                null,
                2
              ),
              hint: "Belgelerde hiç geçmeyen bir soru (ör. 'Şirket otopark ücreti ne kadar?') yazıp 'Çalıştır ❯' ile sistemin kanıt skorunu ve halüsinasyon korumasını test edin!"
            }
          }
        }
      ],
      quiz: [
        {
          question:
            "Vektör aramasından dönen en yüksek benzerlik skoru çok düşükse (ör. 0.18) üretimdeki bir RAG boru hattı ne yapmalıdır?",
          options: [
            "Yine de alakasız parçaları LLM'e gönderip yaratıcı bir cevap uydurmasını istemeli",
            "Skor eşiği (threshold / abstention) kapısıyla erken çıkış yaparak bilgi tabanında doğrulanmış yanıt bulunamadığını dürüstçe bildirmeli veya ek soru sormalı",
            "Temperature değerini 1.5'e çıkarmalı",
            "Tüm veritabanını silip yeniden indekslemeli"
          ],
          correctIndex: 1,
          explanation:
            "Eşik altındaki çöp parçaları modele göndermek hem maliyeti artırır hem de halüsinasyonu tetikler; güvenli sistemler yetersiz kanıtta 'bilgi bulunamadı' kapısını çalıştırır."
        },
        {
          question:
            "Aynı konuyla ilgili hem 2023 tarihli hem 2026 tarihli iki yönetmelik parçası RAG bağlamına girdiğinde modelin eski kuralı söylemesini önlemek için en etkili yöntem nedir?",
          options: [
            "Parçalara yürürlük/güncelleme tarihi metadata'sını açıkça ekleyip sistem isteminde çelişki halinde en güncel tarihli kaynağa öncelik verme (veya eski sürümü arşiv filtresiyle eleme) kuralı uygulamak",
            "Tüm tarihleri metinden silmek",
            "Chunk boyutunu 20 karaktere düşürmek",
            "Kaynak atıflarını kaldırmak"
          ],
          correctIndex: 0,
          explanation:
            "Arşivlenmiş belgeleri indeks/metadata düzeyinde filtrelemek ve her kanıt bloğuna açık tarih damgası basmak zamansal çelişkilerden doğan hataları önler."
        }
      ]
    }
  ]
});
