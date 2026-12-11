window.registerTopic({
  id: "context-engineering",
  order: 2,
  checklistOrder: 2,
  title: "Context Engineering",
  checklistTitle: "Context engineering öğrenilecek",
  defaultCompleted: false,
  badge: "Temel",
  description:
    "Tekil istem yazımının ötesine geçerek LLM'in çalışma belleğini (Context Window) bir işletim sistemi RAM'i gibi yönetme: token bütçesi, Lost in the Middle, çok katmanlı bellek, bağlam sıkıştırma (compaction) ve KV-Cache optimizasyonu.",
  lessons: [
    {
      id: "ce-prompttan-contexte-gecis",
      title: "Prompt'tan Context Engineering'e Geçiş (Neden Sadece İstem Yetmez?)",
      summary:
        "Tek seferlik cümle parlatmaktan çıkıp modelin karar anında ihtiyaç duyduğu tüm bilgi, araç, bellek ve durumu dinamik olarak inşa etme disiplinine geçiş yapın.",
      sections: [
        {
          heading: "LLM Bir İşlemciyse, Context Window Onun RAM'idir",
          paragraphs: [
            "Erken dönem yapay zeka uygulamalarında başarı, sihirli kelimeler bulup tek bir metin kutusuna yazmakla (klasik Prompt Engineering) eş tutuluyordu. Ancak gerçek dünya kurumsal uygulamalarında ve otonom ajanlarda başarısızlıkların büyük çoğunluğu <strong>\"istemin üslubu kötü olduğu için\" değil, karar anında modelin penceresinde doğru bilginin bulunmaması veya gürültü içinde boğulması</strong> nedeniyle yaşanır.",
            "<strong>Context Engineering (Bağlam Mühendisliği)</strong>; modelin bir sonraki adımı doğru atabilmesi için bağlam penceresini (Context Window) tam kararında bilgi, geçmiş durum, araç tanımları ve bellek kayıtlarıyla dinamik olarak doldurma sanatı ve mühendisliğidir. Bilgisayar mimarisi analojisiyle: <strong>LLM bir CPU ise, Context Window onun sınırlı ve değerli RAM belleğidir</strong>; Context Engineer ise bu RAM'e hangi sayfaların yüklenip hangilerinin boşaltılacağına karar veren işletim sistemi çekirdeğidir."
          ],
          table: {
            headers: ["Boyut", "Prompt Engineering", "Context Engineering"],
            rows: [
              [
                "Odak Noktası",
                "Talimatları nasıl ifade ettiğimiz (ifade, rol, şablon)",
                "Modelin çağrı anında gördüğü tüm bilgi ekosisteminin orkestrasyonu"
              ],
              [
                "Zaman Boyutu",
                "Çoğunlukla tek turlu (single-turn) ve statik metin",
                "Çok turlu (multi-turn), durum bilgili (stateful) ve her adımda değişen dinamik yapı"
              ],
              [
                "Girdi Bileşenleri",
                "System Prompt + Kullanıcı Sorusu",
                "Talimatlar + Kullanıcı Profili + Sohbet Özeti + RAG Kanıtları + Araç Şemaları + Ara Çıktılar"
              ],
              [
                "Temel Mühendislik Sorusu",
                "\"Bu görevi en net hangi kelimelerle anlatırım?\"",
                "\"Bu 32K token bütçesine hangi veriyi koymalı, hangisini sıkıştırmalı veya dışarıda bırakmalıyım?\""
              ]
            ]
          },
          callout: {
            type: "note",
            title: "Kapsayıcı İlişki",
            text: "Context Engineering, Prompt Engineering'in yerini almaz; onu bir alt küme olarak kapsar. İyi yazılmış bir sistem talimatı hala şarttır, ancak güncel veritabanı durumu ve bellek olmadan tek başına kördür."
          }
        },
        {
          heading: "Modern Bir LLM Çağrısının 6 Bağlam Bileşeni",
          paragraphs: [
            "Üretimdeki bir yapay zeka uygulamasında kullanıcı ekrana yalnızca <em>\"Siparişim neden gecikti?\"</em> yazdığında, arka plandaki Context Assembler (Bağlam Birleştirici) modele göndermeden önce altı farklı kaynaktan gelen veriyi tek bir tutarlı pencereye monte eder."
          ],
          diagram: [
            "                   ┌───────────────────────────┐",
            "  [1. Sistem Rolü]─┤                           ├─[4. RAG Dokümanları]",
            "  [2. Araç Şeması]─┤   DİNAMİK CONTEXT WINDOW  ├─[5. Uzun Vadeli Bellek]",
            "  [3. Kısa Bellek]─┤      (Çalışma Belleği)    ├─[6. Anlık Kullanıcı İsteği]",
            "                   └─────────────┬─────────────┘",
            "                                 ▼",
            "                        [LLM Çıkarım Motoru]"
          ].join("\n"),
          bullets: [
            "<strong>Eksik Bağlam (Under-Contextualization):</strong> Müşterinin abonelik paketi ve son sipariş durumu bağlama eklenmezse model ya genel geçer özür diler ya da uydurma tarih verir.",
            "<strong>Aşırı Bağlam (Context Bloat):</strong> Müşterinin son 5 yıldaki 400 siparişinin tamamını ham JSON olarak pencereye dökmek ise dikkat mekanizmasını dağıtarak güncel siparişi yanlış okutur."
          ],
          example: {
            title: "Örnek: Çıplak İstem vs Zenginleştirilmiş Context Paketi",
            language: "prompt",
            code: [
              "SYSTEM ROLE:",
              "Sen 'BulutMarket' müşteri çözüm asistanısın. Yalnızca sağlanan bağlam verilerine dayanarak konuş; tahmin yürütme.",
              "",
              "USER PROFILE (LONG-TERM MEMORY):",
              "- Müşteri: Mert Yılmaz | Paket: Kurumsal VIP | Tercih: Kısa ve net yanıt, teknik detay sever.",
              "",
              "ACTIVE ORDER STATE (LIVE API CONTEXT):",
              "- Sipariş No: #BM-9042 | Ürün: NVMe Sunucu Diski",
              "- Kargo Durumu: Gümrük doğrulamasında bekliyor | Tahmini Teslim: 14 Aralık Cuma",
              "",
              "POLICY CONTEXT (RAG):",
              "- Kural 7B: Kurumsal VIP müşterilerin kargosu 48 saatten fazla gecikirse otomatik 250 TL telafi kuponu tanımlanır (Durum: Tanımlandı, Kod: VIP250).",
              "",
              "TASK & OUTPUT FORMAT:",
              "Müşterinin 'Siparişim neden hala gelmedi?' sorusunu VIP iletişim kurallarına uygun olarak 3 kısa maddede (Durum, Yeni Tarih, Telafi) yanıtla."
            ].join("\n"),
            explanation:
              "Kullanıcı yalnızca 4 kelimelik bir soru sormuş olmasına rağmen, arka plan sistemi kullanıcı belleğini, canlı sipariş API durumunu ve RAG politikasını birleştirerek sıfır halüsinasyonlu, kişiselleştirilmiş bir yanıt üretilmesini sağlar.",
            tryIt: {
              mode: "prompt",
              title: "Kendin Dene: Dinamik Context Paketi Tasarımı",
              starterCode: [
                "SYSTEM ROLE:",
                "Sen kurumsal bir Teknik Destek Asistanısın. Yanıtlarını yalnızca aşağıdaki çalışma zamanı bağlamına dayandır.",
                "",
                "CONTEXT (RUNTIME STATE & MEMORY):",
                "- Kullanıcı Rolü: DevOps Mühendisi (Linux ortamı kullanıyor)",
                "- Açık Hata Kaydı: #INC-408 (Redis bağlantı havuzu zaman aşımı - maxclients=100 sınırına ulaşıldı)",
                "- Şirket Standart Çözümü: redis.conf içinde maxclients değerini 1000'e çıkarıp servisi rolling-restart ile yeniden başlatmak.",
                "",
                "TASK:",
                "Kullanıcının 'Sistem yine bağlantı reddediyor, ne yapmalıyım?' sorusuna adım adım düşünerek doğrudan uygulanabilir çözüm üret.",
                "",
                "OUTPUT FORMAT:",
                "JSON: {\"teshis\": \"...\", \"komutlar\": [\"...\"], \"uyari\": \"...\"}"
              ].join("\n"),
              hint: "CONTEXT içindeki kullanıcı rolünü veya hata kaydını değiştirip 'Çalıştır ❯' ile modelin yanıtının bağlama nasıl adapte olduğunu inceleyin."
            }
          }
        }
      ],
      quiz: [
        {
          question:
            "Gerçek dünya LLM uygulamalarında 'Context Engineering' yaklaşımının temel felsefesi aşağıdakilerden hangisidir?",
          options: [
            "Modelin sahip olduğu en büyük bağlam penceresini her çağrıda bütün veritabanı dökümüyle sonuna kadar doldurmak",
            "Her adımda modelin doğru karar verebilmesi için gereken en alakalı durum, bellek, araç ve kanıtları yüksek sinyal/gürültü oranıyla bağlam penceresine monte etmek",
            "Hiç dış veri vermeden yalnızca daha kibar ve uzun sıfatlar içeren istemler yazmak",
            "Sistem istemini tamamen kaldırıp tüm kuralları kullanıcıya yazdırmak"
          ],
          correctIndex: 1,
          explanation:
            "Context Engineering, sınırlı dikkat bütçesini gürültüyle kirletmeden doğru anda doğru bilgi parçalarını (sinyal) çalışma belleğine yerleştirme disiplinidir."
        },
        {
          question:
            "Bilgisayar mimarisi benzetmesinde LLM 'CPU' olarak düşünülürse 'Context Window' neye karşılık gelir?",
          options: [
            "Güç kaynağına (PSU)",
            "Sınırlı kapasiteli çalışma belleğine (RAM)",
            "Ekran kartı fanına",
            "Ağ kablosuna"
          ],
          correctIndex: 1,
          explanation:
            "Context Window tıpkı RAM gibi modelin o an aktif olarak işleyebildiği sınırlı çalışma alanıdır; kalıcı disk (vektör/SQL veritabanı) ise gerektiğinde RAM'e sayfalanır."
        }
      ]
    },
    {
      id: "ce-context-window-lost-in-the-middle",
      title: "Context Window Mimarisi, Token Bütçesi & \"Lost in the Middle\" Problemi",
      summary:
        "Büyük bağlam pencerelerinde yaşanan dikkat bozulmasını (Context Rot), U-eğrisi şeklindeki 'Lost in the Middle' fenomenini ve token bütçesi planlamasını öğrenin.",
      sections: [
        {
          heading: "Büyük Pencere Yanılgısı: Token Bütçesi ve Context Rot",
          paragraphs: [
            "Modern modellerin 128K, 200K veya 1M token bağlam penceresi sunması, <em>\"artık RAG veya filtrelemeye gerek yok, tüm dokümanları içeri atalım\"</em> yanılgısını doğurmuştur. Oysa bağlam uzadıkça üç kritik mühendislik maliyeti hızla büyür:",
            "Birincisi, Transformer mimarisindeki öz-dikkat (self-attention) mekanizmasında her token diğer tüm token'larla etkileşime girdiği için hesaplama maliyeti karesel büyür ve <strong>İlk Token Süresi (TTFT - Time to First Token)</strong> saniyelerden onlarca saniyeye çıkar. İkincisi, alakasız metinler eklendikçe <strong>Context Rot (Bağlam Çürümesi)</strong> oluşur; çelişkili veya benzer kelimeler içeren yan pasajlar modelin dikkat ağırlıklarını sulandırır."
          ],
          table: {
            headers: ["Bağlam Dilimi", "Önerilen Bütçe Payı", "İçerik", "Taşma Politikası"],
            rows: [
              ["Sistem & Güvenlik Kuralları", "%5 - %10", "Kimlik, değişmez kurallar, çıktı şeması", "Asla kesilmez (Sabit)"],
              ["Araç (Tool) Şemaları", "%5 - %15", "Aktif görevle ilgili fonksiyon tanımları", "Dinamik araç filtreleme (yalnızca ilgili araçlar)"],
              ["RAG & Bilgi Kanıtları", "%35 - %50", "Rerank edilmiş en yüksek skorlu Top-K parça", "Skor eşiği (threshold) altındakiler elenir"],
              ["Sohbet Geçmişi & Bellek", "%15 - %25", "Son N mesaj + eski turların sıkıştırılmış özeti", "Eski turlar özetlenir (Compaction)"],
              ["Çıktı & CoT Rezervi", "%15 - %20", "Modelin düşünce zinciri ve yanıtı için ayrılan boşluk", "max_tokens olarak garantiye alınır"]
            ]
          }
        },
        {
          heading: "\"Lost in the Middle\" (Ortada Kaybolma) Problemi",
          paragraphs: [
            "Stanford ve Berkeley araştırmacılarının (Liu et al.) meşhur çalışması, dil modellerinin uzun bağlamlardaki bilgiyi tekdüze bir başarıyla okumadığını kanıtlamıştır. Aranan kritik kanıt bağlamın <strong>en başında (Primacy Bias)</strong> veya <strong>en sonunda (Recency Bias)</strong> yer aldığında doğruluk çok yüksekken, 20 dokümanlık bir listenin <strong>tam ortasına (8.-12. sıraya)</strong> düştüğünde doğruluk %20 ila %40 oranında çakılmaktadır!",
            "Bu U-şekilli dikkat eğrisini yenmek için kanıt sıralaması ve talimat yerleşimi bilinçli tasarlanmalıdır."
          ],
          diagram: [
            "  Hatırlama Doğruluğu (%)",
            "  100% │ ★ Yüksek (Primacy)                         ★ Yüksek (Recency)",
            "   85% │   ╲                                      ╱",
            "   70% │     ╲                                  ╱",
            "   55% │       ╲___   LOST IN THE MIDDLE    ___╱",
            "   40% │           ╲_______________________╱",
            "       └──────────────────────────────────────────────────────►",
            "         Bağlamın Başı          Orta Bölge         Bağlamın Sonu",
            "        (Sistem Kuralları)   (Zayıf Dikkat Alanı)  (En Güçlü Kanıt + Soru)"
          ].join("\n"),
          bullets: [
            "<strong>Uçlara Yerleştirme (Edge Packing):</strong> Reranker'dan dönen en alakalı 1. dokümanı listenin en başına, 2. en alakalı dokümanı ise kullanıcı sorusunun hemen üstüne (en sona) yerleştirin.",
            "<strong>Soru ve Kısıt Tekrarı:</strong> Uzun bir doküman bloğundan <em>önce</em> ne aranacağını kısaca belirtin, asıl görev sorusunu ve JSON format kuralını ise doküman bloğunun <em>en sonuna</em> koyun.",
            "<strong>Az Ama Öz Kanıt:</strong> Top-20 ham parça göndermek yerine Cross-Encoder ile filtrelenmiş Top-5 yüksek sinyalli parça göndermek neredeyse her zaman daha yüksek doğruluk üretir."
          ],
          callout: {
            type: "tip",
            title: "Altın Yerleşim Kuralı",
            text: "Uzun bağlamlarda kullanıcı sorusunu dokümanların üstünde bırakmayın! 30 sayfalık metin okunduktan sonra en üstteki soru dikkatten düşer. Soruyu ve çıktı formatını her zaman bağlamın EN SONUNA yerleştirin."
          },
          example: {
            title: "Örnek: Lost in the Middle Karşıtı Bağlam Yerleşim Şablonu",
            language: "prompt",
            code: [
              "SYSTEM ROLE:",
              "Sen finansal uyumluluk denetçisisin. Yalnızca kanıt bloklarındaki rakamları kullan ve her iddiaya [Kaynak #] referansı ekle.",
              "",
              "ÖN YÖNLENDİRME (QUERY PRIMING):",
              "Birazdan okuyacağın belgelerde '2026 Q2 Ar-Ge bütçe tavanı ve onay makamı' bilgisini arayacaksın.",
              "",
              "KANIT BLOKLARI (EN YÜKSEK SKORLULAR BAŞTA VE SONDA):",
              "[Kaynak #1 - Skor: 0.94]: 2026 yılı Q2 döneminde Ar-Ge projeleri için azami bütçe tavanı 4.500.000 TL olarak belirlenmiştir.",
              "[Kaynak #3 - Skor: 0.76]: Ofis kırtasiye giderleri aylık bazda idari işler müdürlüğünce raporlanır.",
              "[Kaynak #2 - Skor: 0.91]: 2.000.000 TL üzerindeki tüm Ar-Ge harcamaları CTO ve CFO ortak imzasıyla onaylanır.",
              "",
              "TASK & OUTPUT FORMAT (RECENCY ZONE - EN SONDA):",
              "Soru: 3.200.000 TL tutarındaki yeni bir Q2 Ar-Ge projesi bütçe tavanına uygun mudur ve kimlerin onayı gerekir?",
              "Adım adım kaynak numaralarıyla doğrula ve JSON döndür:",
              "{\"tavana_uygun\": true, \"onay_makami\": \"...\", \"kaynaklar\": [\"#1\", \"#2\"]}"
            ].join("\n"),
            explanation:
              "Ön yönlendirme (priming) modelin belgeleri okurken neye dikkat edeceğini hazırlar; en yüksek skorlu iki kanıt (#1 ve #2) bloğun başı ve sonuna yerleştirilirken asıl soru ve JSON şeması en yüksek dikkat bölgesi olan Recency (son) katmanında tutulur.",
            tryIt: {
              mode: "prompt",
              title: "Kendin Dene: Edge-Packing & Recency Yerleşimi",
              starterCode: [
                "SYSTEM ROLE:",
                "Sen teknik doküman doğrulama uzmanısın. Yanıtlarında mutlaka [Kaynak #] belirt.",
                "",
                "CONTEXT (KANITLAR):",
                "[Kaynak #1 - Yüksek Alaka]: Servis SLA hedefimiz aylık %99.95 çalışma süresidir (maksimum ~21.6 dk kesinti).",
                "[Kaynak #3 - Düşük Alaka]: Şirket yemekhanesi hafta içi 12:00-14:00 arası hizmet vermektedir.",
                "[Kaynak #2 - Yüksek Alaka]: SLA ihlali durumunda müşteriye aylık faturanın %15'i oranında hizmet kredisi iade edilir.",
                "",
                "TASK & OUTPUT FORMAT:",
                "Bu ay toplam 45 dakika kesinti yaşayan bir müşterinin SLA durumunu adım adım hesapla ve JSON formatında yanıtla:",
                "{\"sla_ihlali\": true, \"iade_orani\": \"...\", \"dayanak_kaynaklar\": [\"...\"]}"
              ].join("\n"),
              hint: "Kesinti süresini 10 dakikaya düşürüp veya yeni kaynaklar ekleyip 'Çalıştır ❯' ile test edin."
            }
          }
        }
      ],
      quiz: [
        {
          question:
            "'Lost in the Middle' araştırmasına göre uzun bir bağlam penceresinde model hangi bölgelerdeki bilgiyi hatırlamakta en çok zorlanır?",
          options: [
            "Bağlamın en ilk paragrafındaki sistem kurallarını",
            "Bağlamın en sonundaki kullanıcı sorusunu",
            "Çok sayıda dokümanın yer aldığı bağlamın tam orta sıralarındaki pasajları",
            "JSON şemasındaki ilk alanı"
          ],
          correctIndex: 2,
          explanation:
            "Primacy (başlangıç) ve Recency (son) yanlılığı nedeniyle model uçlardaki bilgiyi güçlü şekilde yakalarken orta bölgedeki kanıtlarda belirgin doğruluk kaybı yaşar."
        },
        {
          question:
            "30 adet RAG doküman parçasını doğrudan bağlama eklemek yerine Cross-Encoder sonrası en alakalı 5 parçayı baş ve sona odaklayarak koymanın temel faydası nedir?",
          options: [
            "Sinyal/gürültü oranını yükselterek hem Context Rot etkisini hem de TTFT gecikmesini ve maliyeti düşürmek",
            "Modelin ağırlık sayısını artırmak",
            "İnternet bağlantısı ihtiyacını ortadan kaldırmak",
            "Tokenizasyon algoritmasını değiştirmek"
          ],
          correctIndex: 0,
          explanation:
            "Gürültülü pasajları elemek dikkat dağılmasını (Context Rot) önler, hesaplama maliyetini azaltır ve doğruluğu yükseltir."
        }
      ]
    },
    {
      id: "ce-bellek-katmanlari",
      title: "Bellek Katmanları: Short-Term, Long-Term, Episodic & Semantic Memory",
      summary:
        "Doğası gereği durumsuz (stateless) olan LLM API'leri üzerinde insan bilişinden esinlenen kısa ve uzun vadeli bellek mimarilerini nasıl kuracağınızı öğrenin.",
      sections: [
        {
          heading: "Stateless LLM Üzerinde Bilişsel Bellek Mimarisi",
          paragraphs: [
            "Her LLM API çağrısı doğası gereği <strong>durumsuzdur (stateless)</strong>: Model bir önceki HTTP isteğinde ne konuştuğunuzu ağırlıklarında tutmaz. Uygulamanızın kullanıcıyı hatırlaması, geçmiş hatalardan ders çıkarması ve çok adımlı bir görevi sürdürmesi tamamen sizin kurduğunuz bellek katmanlarına bağlıdır.",
            "Modern ajan mimarilerinde (ör. CoALA - Cognitive Architectures for Language Agents) bellek dört tamamlayıcı katmana ayrılır: O anki konuşma penceresini tutan <strong>Short-Term (Working) Memory</strong> ile oturumlar arasında kalıcı veritabanlarında yaşayan üç <strong>Long-Term Memory</strong> türü (Semantic, Episodic ve Procedural)."
          ],
          table: {
            headers: ["Bellek Türü", "Ne Saklar?", "Depolama Yeri", "Gerçek Dünya Örneği"],
            rows: [
              [
                "Short-Term (Working)",
                "Aktif oturumun mesajları, ara araç çıktıları ve anlık görev planı",
                "Bellek içi durum (RAM / Redis checkpointer)",
                "\"Az önce yüklediğim CSV dosyasındaki 3. sütunu filtrele\""
              ],
              [
                "Semantic Memory (Anlamsal)",
                "Kullanıcı ve alan hakkındaki kalıcı olgular, tercihler, ilişkiler",
                "İlişkisel DB / Vector DB / Knowledge Graph",
                "\"Kullanıcı TypeScript ve PostgreSQL kullanıyor, yanıtları Türkçe istiyor\""
              ],
              [
                "Episodic Memory (Anısal)",
                "Geçmişteki somut olaylar, başarılı/başarısız görev izleri",
                "Zaman damgalı vektör indeksi (Few-Shot deneyim havuzu)",
                "\"Geçen ay benzer ödeme hatası timeout değerini 15sn yaparak çözülmüştü\""
              ],
              [
                "Procedural Memory (Yordamsal)",
                "Nasıl yapılır bilgisi, iş akışı kuralları ve öğrenilmiş beceriler",
                "System Prompt kuralları, kodlanmış Skill/SOP dosyaları",
                "\"Üretim veritabanı migrasyonundan önce her zaman dry-run çalıştır\""
              ]
            ]
          }
        },
        {
          heading: "Bellek Yaşam Döngüsü: Hot-Path vs Arka Plan Çıkarımı",
          paragraphs: [
            "Bellek tasarımındaki en kritik mimari karar <strong>ne zaman ve nasıl bellek yazılacağıdır</strong>. Her kullanıcı mesajında senkron olarak bellek veritabanını güncellemek (Hot-Path writing) yanıt gecikmesini ikiye katlayabilir.",
            "Bunun yerine çoğu üretim sistemi <strong>Okumayı Senkron, Yazmayı Asenkron</strong> çalıştırır: Kullanıcı mesajı geldiğinde milisaniyeler içinde ilgili Semantic ve Episodic bellek kayıtları çekilip bağlama eklenir; yanıt kullanıcıya döndükten sonra arka plandaki hafif bir işçilik (background worker) konuşmadan yeni gerçekleri çıkarır, eski çelişen kayıtları günceller (upsert/consolidate) veya geçerliliği bitenleri siler."
          ],
          diagram: [
            "  Kullanıcı Mesajı ──► [1. Bellek Geri Çağırma (Semantic + Episodic)]",
            "                                        │",
            "                                        ▼",
            "                       [2. Çalışma Belleği (Working Context) Montajı]",
            "                                        │",
            "                                        ▼",
            "                       [3. LLM Yanıtı ──► Kullanıcıya Anında Teslim]",
            "                                        │",
            "                                        └──(Asenkron Arka Plan)──► [4. Yeni Olgu Çıkar & Çelişkileri Güncelle]"
          ].join("\n"),
          callout: {
            type: "warning",
            title: "Bellek Zehirlenmesi ve Eskime (Memory Staleness)",
            text: "Kullanıcı 6 ay önce 'React 17 kullanıyoruz' demiş, bugün ise 'React 19'a geçtik' demiş olabilir. Yeni bellek yazarken yalnızca append (ekleme) yaparsanız bağlamda iki çelişkili gerçek oluşur! Bellek kayıtlarında her zaman zaman damgası (updated_at) ve çelişki ezme (conflict resolution) mantığı kullanın."
          },
          example: {
            title: "Örnek: Çok Katmanlı Bellek Enjeksiyonu Yapan Ajan Bağlamı",
            language: "json",
            code: JSON.stringify(
              {
                session_id: "sess_8821",
                injected_context: {
                  procedural_memory: [
                    "SQL sorgularında asla SELECT * kullanma; her zaman açık sütun adları ve LIMIT ekle."
                  ],
                  semantic_memory: [
                    { fact: "Veritabanı motoru: PostgreSQL 16", updated_at: "2026-11-20" },
                    { fact: "Tablo şeması: orders(id, tenant_id, total_amount, created_at)", updated_at: "2026-12-01" }
                  ],
                  episodic_memory: [
                    {
                      past_issue: "tenant_id filtresi unutulduğunda çapraz müşteri verisi riski oluştu",
                      resolution: "Her sorgunun WHERE koşuluna zorunlu tenant_id = :current_tenant eklendi"
                    }
                  ],
                  working_memory_last_turn: "Kullanıcı son 30 günün en yüksek 10 siparişini listelemek istiyor."
                }
              },
              null,
              2
            ),
            explanation:
              "Dört bellek katmanı bir araya geldiğinde model kullanıcı tekrar söylemese bile PostgreSQL 16 sözdizimini kullanır, SELECT * yazmaz ve geçmişteki hatadan (episodic memory) ders çıkararak WHERE tenant_id filtresini otomatik ekler.",
            tryIt: {
              mode: "prompt",
              title: "Kendin Dene: Semantic + Episodic Bellek Destekli İstem",
              starterCode: [
                "SYSTEM ROLE (PROCEDURAL MEMORY):",
                "Sen şirket içi SQL Sorgu Asistanısın. Asla SELECT * kullanma ve her sorguya mutlaka tenant_id filtresi ile LIMIT ekle.",
                "",
                "SEMANTIC MEMORY (KULLANICI & ŞEMA OLGULARI):",
                "- Veritabanı: PostgreSQL 16",
                "- Tablo: invoices (id, tenant_id, status, amount_tl, due_date)",
                "",
                "EPISODIC MEMORY (GEÇMİŞ DENEYİM KAYDI):",
                "- Geçmiş Not #12: 'Gecikmiş faturalar' sorulduğunda iptal edilmiş (status = 'CANCELLED') kayıtlar hariç tutulmalıdır, aksi halde rapor hatalı çıkıyor.",
                "",
                "TASK & OUTPUT FORMAT:",
                "Kullanıcı İsteği: 'Vadesi geçmiş en yüksek tutarlı 5 faturayı getiren sorguyu yaz.'",
                "Adım adım hangi bellek kurallarını uyguladığını açıkla ve JSON formatında {\"aciklama\": \"...\", \"sql\": \"...\"} döndür."
              ].join("\n"),
              hint: "EPISODIC MEMORY veya SEMANTIC MEMORY içine yeni bir tablo kuralı ekleyip 'Çalıştır ❯' butonuna tıklayın."
            }
          }
        }
      ],
      quiz: [
        {
          question:
            "Bir kodlama ajanının 'Geçen hafta bu mikroserviste oluşan OOM (Out-of-Memory) hatasını worker sayısını 4'e düşürerek çözmüştük' şeklindeki geçmiş vaka kaydını hatırlaması hangi bellek katmanına örnektir?",
          options: [
            "Episodic Memory (Anısal / Deneyimsel Bellek)",
            "Tokenizer Vocabulary",
            "Constrained Decoding",
            "Temperature Sampling"
          ],
          correctIndex: 0,
          explanation:
            "Geçmişte yaşanmış spesifik olayların, bağlamının ve sonucunun deneyim olarak saklanıp benzer yeni durumlarda geri çağrılması Episodic Memory katmanıdır."
        },
        {
          question:
            "Uzun vadeli kullanıcı belleğinde yalnızca yeni kayıt eklemek (append-only) neden tehlikelidir?",
          options: [
            "JSON formatını bozduğu için",
            "Zamanla değişen kullanıcı tercihleri (ör. eski teknoloji vs yeni teknoloji) birbiriyle çelişerek bağlam kirliliği ve yanlış kararlar üreteceği için",
            "Modelin sıcaklık değerini sıfırladığı için",
            "İngilizce kelimeleri sildiği için"
          ],
          correctIndex: 1,
          explanation:
            "Güncellenmeyen eski olgular yeni olgularla çelişir (memory staleness); bu yüzden bellek katmanında çelişki çözümü (upsert/consolidation) uygulanmalıdır."
        }
      ]
    },
    {
      id: "ce-sikistirma-compaction-dinamik-montaj",
      title: "Bağlam Sıkıştırma, Özetleme (Compaction) & Dinamik Context Montajı",
      summary:
        "Uzun süren ajan görevlerinde bağlam penceresinin taşmasını önleyen budama (pruning), yapılandırılmış özetleme (compaction) ve dinamik bağlam montaj algoritmalarını inceleyin.",
      sections: [
        {
          heading: "Uzun Oturumlarda Taşmayı Önlemek: Trimming, Pruning ve Compaction",
          paragraphs: [
            "Bir otonom araştırma veya yazılım ajanı 30-40 araç çağrısı yaptığında; okunan dosyalar, arama sonuçları ve terminal çıktıları saniyeler içinde 100.000 token sınırını aşar. Bağlam penceresi dolduğunda uygulanabilecek üç temel küçültme stratejisi vardır:",
            "<strong>1) Sliding Window (Kayan Pencere):</strong> En eski mesajları doğrudan siler; hızlıdır ama konuşmanın başındaki ana hedefi unutma riski taşır. <strong>2) Tool Output Pruning (Araç Çıktısı Budama):</strong> Eski adımlardaki 5.000 satırlık ham arama/dosya çıktılarını kaldırıp yerine yalnızca <code>[Dosya okundu: config.py -> port=8080 bulundu]</code> referansını bırakır. <strong>3) Structured Compaction (Yapılandırılmış Sıkıştırma):</strong> Token kullanımı örneğin %80 eşiğine ulaştığında geçmiş turları sabit şemalı bir durum özetine (Hedef, Tamamlananlar, Açık Sorunlar, Kritik Kararlar) dönüştürerek yeni ve temiz bir pencere başlatır."
          ],
          table: {
            headers: ["Strateji", "Ek LLM Çağrısı", "Bilgi Kaybı Riski", "En İyi Kullanım Yeri"],
            rows: [
              ["Sliding Window (FIFO Kesme)", "Yok (0 ms)", "Yüksek (İlk hedefler silinir)", "Basit gündelik sohbet botları"],
              ["Tool Output Masking / Pruning", "Yok veya kural tabanlı", "Düşük (Ham log gider, sonuç kalır)", "Kodlama, SQL ve web tarama ajanları"],
              ["Structured Compaction", "Var (Eşik aşıldığında 1 kez)", "Çok Düşük (Kritik durum korunur)", "Uzun süreli çok adımlı mühendislik görevleri"]
            ]
          },
          callout: {
            type: "tip",
            title: "Serbest Özet Yerine Şemalı Compaction Kullanın",
            text: "'Şimdiye kadarki konuşmayı özetle' derseniz model dosya adlarını, hata kodlarını ve ID'leri yuvarlayıp kaybeder. Compaction isteminde mutlaka 'Tamamlanan Adımlar, Değişen Dosyalar/ID'ler, Kesinleşen Kısıtlar ve Sıradaki Adım' başlıklarını zorunlu tutun!"
          }
        },
        {
          heading: "Dinamik Context Assembly (Bütçe Duyarlı Montaj Hattı)",
          paragraphs: [
            "Profesyonel bir uygulamada bağlam metin birleştirme (<code>str1 + str2</code>) ile rastgele oluşturulmaz; öncelik (priority) ve token bütçesi (token budget) kurallarıyla çalışan bir <strong>Context Assembler</strong> fonksiyonu tarafından paketlenir."
          ],
          diagram: [
            "  [Aday Bağlam Parçaları + Öncelik & Token Sayısı]",
            "                         │",
            "                         ▼",
            "    ┌─────────────────────────────────────────┐",
            "    │ P0 (Zorunlu): System Prompt + Son Soru  │ ──► Bütçeden Düş",
            "    │ P1 (Yüksek) : Compaction Özeti + Top RAG│ ──► Sığdığı Kadar Ekle",
            "    │ P2 (Orta)   : Son K Mesaj + Ham Loglar  │ ──► Limit Dolunca Buda!",
            "    └─────────────────────────────────────────┘",
            "                         │",
            "                         ▼",
            "       [Garantili Bütçe İçi Nihai Prompt Paketi]"
          ].join("\n"),
          example: {
            title: "Örnek: JavaScript ile Öncelik ve Token Bütçesi Duyarlı Context Assembler",
            language: "javascript",
            code: [
              "function assembleContext(blocks, maxTokenBudget = 8000, outputReserve = 1500) {",
              "  const limit = maxTokenBudget - outputReserve;",
              "  // Önceliğe göre sırala (0 = en kritik, asla düşürülmez)",
              "  const sorted = [...blocks].sort((a, b) => a.priority - b.priority);",
              "  const selected = [];",
              "  let usedTokens = 0;",
              "",
              "  for (const block of sorted) {",
              "    const estTokens = Math.ceil(block.content.length / 4);",
              "    if (usedTokens + estTokens <= limit) {",
              "      selected.push({ ...block, estTokens });",
              "      usedTokens += estTokens;",
              "    } else if (block.priority === 0) {",
              "      throw new Error(`Zorunlu blok (${block.id}) bütçeye sığmıyor!`);",
              "    }",
              "  }",
              "  // Modele gönderirken önbellek ve dikkat sırasına (order) göre diz",
              "  return selected.sort((a, b) => a.positionOrder - b.positionOrder);",
              "}"
            ].join("\n"),
            explanation:
              "Bu desen iki farklı sıralamayı birbirinden ayırır: Hangi parçaların pencereye gireceğine 'priority' (önem derecesi) karar verirken, seçilen parçaların pencerenin neresinde duracağına 'positionOrder' (KV-Cache ve Recency uyumu) karar verir!",
            tryIt: {
              mode: "prompt",
              title: "Kendin Dene: Yapılandırılmış Oturum Sıkıştırma (Compaction) İstemi",
              starterCode: [
                "SYSTEM ROLE:",
                "Sen uzun süreli ajan oturumları için Kayıpsız Bağlam Sıkıştırma (Structured Compaction) motorusun.",
                "",
                "CONTEXT & CONSTRAINTS:",
                "- Tüm kesin ID'leri, hata kodlarını, dosya yollarını ve alınan mimari kararları birebir koru.",
                "- Gereksiz selamlaşmaları ve başarısız deneme loglarının ham metnini çıkar.",
                "",
                "HAM OTURUM GEÇMİŞİ:",
                "Tur 1: Kullanıcı auth-service/jwt.ts içindeki 401 hatasını çözmemizi istedi.",
                "Tur 2: config/env.json okundu; CLOCK_SKEW_SEC=0 olduğu görüldü.",
                "Tur 3: test çalıştırıldı (240 satır stack trace) -> NTP farkı yüzünden token 2 sn erken reddediliyor.",
                "Tur 4: CLOCK_SKEW_SEC=30 yapılmasına karar verildi, sırada birim testi yazmak var.",
                "",
                "TASK & OUTPUT FORMAT:",
                "Bir sonraki ajan penceresine devredilecek sıkıştırılmış durumu adım adım doğrula ve JSON şemasıyla üret:",
                "{\"ana_hedef\": \"...\", \"kok_neden\": \"...\", \"korunacak_degerler\": [\"...\"], \"siradaki_adim\": \"...\"}"
              ].join("\n"),
              hint: "HAM OTURUM GEÇMİŞİ'ne yeni bir tur ekleyip kritik dosya adı ve sayısal değerlerin korunup korunmadığını test edin."
            }
          }
        }
      ],
      quiz: [
        {
          question:
            "Çok adımlı bir kodlama ajanında 10 adım önce okunan 4.000 satırlık ham log çıktısını pencereden kaldırıp yalnızca çıkarılan 2 satırlık bulguyu tutmaya ne ad verilir?",
          options: [
            "Zero-Shot Prompting",
            "Tool Output Pruning / Masking (Araç Çıktısı Budama)",
            "Fine-Tuning",
            "Vector Quantization"
          ],
          correctIndex: 1,
          explanation:
            "Artık işlenmiş olan devasa ham araç çıktılarının budanıp yalnızca karar özetinin bırakılması bağlam bütçesini dramatik şekilde korur."
        },
        {
          question:
            "Structured Compaction (Yapılandırılmış Sıkıştırma) sırasında serbest metin özetleme yerine zorunlu alanlara sahip bir şablon kullanılmasının nedeni nedir?",
          options: [
            "Dosya adları, hata kodları, ID'ler ve sıradaki görev adımı gibi kesin (exact) teknik detayların özetleme sırasında yuvarlanıp kaybolmasını engellemek",
            "Modelin daha uzun hikayeler yazmasını sağlamak",
            "JSON ayrıştırıcısını devre dışı bırakmak",
            "Sistem istemini silmek"
          ],
          correctIndex: 0,
          explanation:
            "Serbest özetleme kritik tanımlayıcıları (ör. sipariş/dosya ID'leri) atlayabilir; yapılandırılmış şema nelerin kayıpsız devredileceğini zorunlu kılar."
        }
      ]
    },
    {
      id: "ce-kv-cache-prefix-uretim",
      title: "KV-Cache Dostu Prefix Tasarımı & Üretim En İyi Pratikleri",
      summary:
        "LLM çıkarım motorlarındaki KV-Cache (Prompt Caching) mekanizmasını anlayarak gecikmeyi %80, girdi token maliyetini %50-%90 düşüren prefix mimarisini öğrenin.",
      sections: [
        {
          heading: "KV-Cache (Prompt Caching) Kaputun Altında Nasıl Çalışır?",
          paragraphs: [
            "Bir LLM'in yanıt üretimi iki aşamadan oluşur: Girdi istemindeki tüm token'ların Key (K) ve Value (V) matrislerinin paralel hesaplandığı <strong>Prefill</strong> aşaması ve yanıt token'larının tek tek üretildiği <strong>Decode</strong> aşaması. Uzun bağlamlarda gecikmenin ve maliyetin asıl yükü Prefill aşamasındadır.",
            "Modern sağlayıcılar (OpenAI, Anthropic, Google Gemini, vLLM) ardışık isteklerde istemin <strong>başlangıç kısmının (prefix)</strong> birebir aynı olduğunu tespit ettiğinde bu K/V matrislerini GPU belleğinden doğrudan yeniden kullanır (<strong>Prompt Caching</strong>). Ancak çok kritik bir teknik kural vardır: <strong>KV-Cache yalnızca en baştan itibaren karakteri karakterine aynı olan kesintisiz önek (exact prefix match) boyunca geçerlidir!</strong> İstemin en başındaki tek bir karakter bile değişirse, ondan sonra gelen 50.000 token'lık sabit metnin tamamı önbellekten düşer (Cache Miss)."
          ],
          diagram: [
            "  ❌ YANLIŞ SIRALAMA (HER İSTEKTE %0 CACHE HIT):",
            "  ┌─────────────────────────┬──────────────────────┬────────────────────┐",
            "  │ Şu anki Saat: 14:05:22! │ Sabit System + Tools │ Kullanıcı Sorusu   │",
            "  └───────────▲─────────────┴──────────▲───────────┴────────────────────┘",
            "        Her saniye değişir!     5.000 token her seferinde sıfırdan hesaplanır!",
            "",
            "  ✅ DOĞRU SIRALAMA (%90+ CACHE HIT):",
            "  ┌────────────────────────────────────┬───────────────┬────────────────┐",
            "  │ Sabit System Prompt + Sabit Tools  │ Sohbet Geçmişi│ Dinamik Veri   │",
            "  └─────────────────▲──────────────────┴───────▲───────┴────────▲───────┘",
            "        %100 KV-Cache'ten Okunur!         Eklenerek büyür    Sadece burası yeni!"
          ].join("\n"),
          callout: {
            type: "warning",
            title: "En Yaygın Üretim Hatası: En Başa Zaman Damgası Koymak!",
            text: "System Prompt'un ilk satırına 'Current timestamp: 2026-12-11T14:22:08Z' veya her istekte sırası rastgele değişen JSON anahtarları koymak, tüm Prompt Cache önbelleğini her çağrıda sıfırlar ve faturanızı 5 katına çıkarır!"
          }
        },
        {
          heading: "Üretim İçin KV-Cache Dostu 5 Altın Kural",
          paragraphs: [
            "Yüksek ölçekli ajan ve sohbet sistemlerinde (ör. Claude Code, Cursor, kurumsal kopilotlar) tüm bağlam mimarisi KV-Cache isabet oranını (cache hit rate) maksimize edecek şekilde katmanlandırılır."
          ],
          table: {
            headers: ["Katman Sırası", "Değişim Sıklığı", "İçerik Örneği", "Önbellek Davranışı"],
            rows: [
              ["1. Katman (En Baş)", "Hiç değişmez (Sürüm bazlı)", "Temel System Prompt, güvenlik kuralları, sabit araç (tool) şemaları", "Tüm kullanıcılar/istekler arası yüksek Cache Hit"],
              ["2. Katman", "Oturum boyunca sabit", "Proje özeti, yüklenen ana doküman veya kullanıcı sabit profili", "Aynı oturumdaki tüm turlarda Cache Hit"],
              ["3. Katman (Append-Only)", "Her turda sona eklenir", "Mesaj geçmişi (Tur 1, Tur 2, Tur 3...)", "Önceki turlar önbellekten gelir, yalnızca yeni tur hesaplanır"],
              ["4. Katman (En Son)", "Her çağrıda değişir", "Anlık saat, son RAG araması, kullanıcının yeni mesajı", "Yalnızca bu küçük kuyruk Prefill maliyetine girer"]
            ]
          },
          bullets: [
            "<strong>Deterministik JSON Serileştirme:</strong> Araç listesini ve şemaları her seferinde aynı alfabetik/sabit sırada serileştirin; Python/JS sözlük sırası kaymaları önbelleği bozar.",
            "<strong>Araçları Silmek Yerine Maskeleyin:</strong> Her adımda araç şemalarını sistem isteminden ekleyip çıkarmak yerine araç tanımlarını sabit tutup izinleri durum makinesiyle kısıtlayın.",
            "<strong>Ortadan Mesaj Silmeyin:</strong> Her turda en eski 1 mesajı silmek (sliding window) tüm diziyi sola kaydırdığı için KV-Cache'i her turda patlatır! Bunun yerine mesajları sona ekleyin (append-only) ve yalnızca eşik dolduğunda tek seferde Compaction yapın."
          ],
          example: {
            title: "Örnek: KV-Cache Dostu Katmanlı Bağlam Şablonu",
            language: "prompt",
            code: [
              "=== [KATMAN 1: STATİK SYSTEM PREFIX - ÖNBELLEKLENİR] ===",
              "SYSTEM ROLE: Sen kurumsal kod inceleme ve mimari danışman ajanısın.",
              "SABİT KURALLAR:",
              "1. Yanıtları her zaman Türkçe ve kanıta dayalı üret.",
              "2. Değişiklik önerilerinde geriye dönük uyumluluğu (backward compatibility) koru.",
              "SABİT ARAÇLAR: [read_file, search_code, run_tests]",
              "",
              "=== [KATMAN 2: OTURUM SABİT BAĞLAMI - OTURUM BOYU ÖNBELLEKLENİR] ===",
              "PROJE MİMARİSİ: Node.js 22, TypeScript 5, PostgreSQL 16, Redis 7.",
              "",
              "=== [KATMAN 3: DİNAMİK KUYRUK - YALNIZCA İSTEK BAZLI HESAPLANIR] ===",
              "İSTEK ZAMANI: 2026-12-11 (Gün bazlı yuvarlanmış tarih)",
              "AKTİF GÖREV: Kullanıcı oturum açma servisindeki rate-limit tasarımını adım adım incele ve JSON önerisi sun:",
              "{\"mimari_oneri\": \"...\", \"cache_uyumlu_mu\": true}"
            ].join("\n"),
            explanation:
              "Değişmeyen kurallar, araçlar ve proje mimarisi en üstte kilitlenmiştir; saniye bazlı zaman damgası yerine yalnızca en sonda yer alan dinamik görev kuyruğu değiştiği için ardışık tüm çağrılarda maksimum KV-Cache tasarrufu sağlanır.",
            tryIt: {
              mode: "prompt",
              title: "Kendin Dene: KV-Cache Uyumlu İstem Mimarisi",
              starterCode: [
                "SYSTEM ROLE:",
                "Sen yüksek ölçekli yapay zeka sistemleri tasarlayan bir LLM Altyapı Mimarısın.",
                "",
                "STATIC RULES & OUTPUT SCHEMA (CACHEABLE PREFIX):",
                "- Mimari incelemelerde gecikme (TTFT), token maliyeti ve KV-Cache isabet oranını analiz et.",
                "- Yanıtı yalnızca aşağıdaki JSON formatında üret:",
                "  {\"sorunlar\": [\"...\"], \"duzeltilmis_siralama\": [\"...\"], \"tahmini_tasarruf\": \"...\"}",
                "",
                "DYNAMIC TASK (REQUEST TAIL):",
                "Bir ekip her API çağrısında System Prompt'un 1. satırına milisaniye cinsinden zaman damgası ve rastgele sıralı kullanıcı etiketleri koyuyor, ardından 15.000 token'lık sabit ürün kataloğunu ekliyor. Bu tasarımdaki hatayı adım adım analiz et ve düzelt."
              ].join("\n"),
              hint: "DYNAMIC TASK bölümündeki senaryoyu değiştirip 'Çalıştır ❯' ile mimari analizi test edin."
            }
          }
        }
      ],
      quiz: [
        {
          question:
            "20.000 token'lık sabit bir System Prompt kullanan uygulamada her çağrıda ilk satıra 'Saat: HH:MM:SS.mmm' eklenirse KV-Cache nasıl etkilenir?",
          options: [
            "Önbellek %100 isabetle çalışmaya devam eder",
            "İlk satırdaki karakter değişimi kendisinden sonra gelen tüm prefix eşleşmesini bozduğu için 20.000 token'ın tamamı her istekte sıfırdan hesaplanır (Cache Miss)",
            "Model otomatik olarak zaman damgasını en sona taşır",
            "Yalnızca çıktı token'ları hızlanır"
          ],
          correctIndex: 1,
          explanation:
            "Otoregresif dikkat mekanizmasında her token kendisinden önceki tüm token'lara bağımlıdır; bu yüzden en baştaki tek bir değişiklik sonraki tüm K/V matrislerini geçersiz kılar."
        },
        {
          question:
            "Her turda en eski tek mesajı silen 'Sliding Window' yerine, mesajları sona ekleyip (append-only) yalnızca pencere %80 dolduğunda tek seferde Compaction yapmanın KV-Cache açısından avantajı nedir?",
          options: [
            "Her turda dizinin başını sabit tuttuğu için ara turların tamamında önceki konuşma geçmişinin KV-Cache üzerinden neredeyse bedava okunmasını sağlar",
            "Veritabanı bağlantısını kapatır",
            "Modelin JSON üretmesini engeller",
            "Token sayısını sonsuza çıkarır"
          ],
          correctIndex: 0,
          explanation:
            "Her turda en baştan 1 mesaj silmek tüm mesaj dizisini kaydırıp önbelleği her turda bozar; append-only + periyodik compaction ise prefix kararlılığını korur."
        }
      ]
    }
  ]
});
