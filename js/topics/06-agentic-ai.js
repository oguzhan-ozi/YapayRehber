window.registerTopic({
  id: "agentic-ai",
  order: 6,
  checklistOrder: 5,
  title: "Agentic AI",
  checklistTitle: "Agentic AI öğrenilecek",
  defaultCompleted: false,
  badge: "Otonom",
  description:
    "Pasif metin üreten LLM'lerden kendi planını kuran, dış dünya araçlarını çalıştıran, hatalarından ders çıkarıp strateji değiştiren otonom Agentic AI sistemlerinin mühendisliği.",
  lessons: [
    {
      id: "agentic-ai-nedir-workflow-vs-agent",
      title: "1. Agentic AI Nedir? Pasif LLM'den Otonom Ajana Evrim (Workflow vs Agent)",
      summary:
        "Her LLM çağrısı bir ajan değildir: Workflow (İş Akışı) geliştiricinin kodladığı sabit adımları izlerken, gerçek bir Agent hedefe ulaşmak için hangi adımları hangi sırayla atacağına çalışma anında kendisi karar verir.",
      sections: [
        {
          heading: "Sohbet Robotundan (Chatbot) Otonom Ajana Evrim",
          paragraphs: [
            "Klasik bir LLM çağrısı <strong>durumsuz (stateless) bir beyin</strong> gibidir: Girdiyi alır, olasılıksal olarak en uygun kelimeleri üretir ve durur. Dış dünyayı göremez, dosya okuyamaz, test çalıştıramaz ve ürettiği kodun derlenip derlenmediğini kontrol edemez.",
            "<strong>Agentic AI (Ajanik Yapay Zekâ)</strong> ise LLM'e bir <strong>hedef (goal)</strong>, dış dünyayı değiştirebilen <strong>araçlar (tools)</strong>, <strong>bellek (memory)</strong> ve hedef tamamlanana kadar kendi çıktısını ortamdan gelen gerçek geri bildirimlerle düzeltebildiği bir <strong>yürütme döngüsü (control loop)</strong> kazandırılmasıdır."
          ],
          diagram:
            "OTONOMİ SPEKTRUMU:\n\n" +
            "[1. Tekil LLM Çağrısı]     Girdi ──► LLM ──► Metin Çıktısı (Araç yok, döngü yok)\n\n" +
            "[2. LLM Workflow (Akış)]   Girdi ──► Adım A (Kodla Sabit) ──► Adım B ──► Adım C ──► Çıktı\n\n" +
            "[3. Otonom Agent (Ajan)]   Hedef ──► ┌──► Düşün / Planla ──► Araç Seç & Çalıştır ──┐\n" +
            "                                     └──────── Gözlemle & Strateji Güncelle ◄──────┘\n" +
            "                                                          │ (Hedef Tamamlandı)\n" +
            "                                                          ▼\n" +
            "                                                 Doğrulanmış Sonuç",
          table: {
            headers: ["Kriter", "LLM Workflow (Sabit İş Akışı)", "Autonomous Agent (Otonom Ajan)"],
            rows: [
              [
                "Kontrol Akışı Sahibi",
                "Yazılımcının if/else ve sıralı fonksiyon kodu",
                "LLM'in çalışma zamanındaki dinamik kararları"
              ],
              [
                "Adım Sayısı & Sırası",
                "Önceden belli ve deterministik (ör. her zaman 3 adım)",
                "Problemin zorluğuna göre dinamik (2 adım da sürebilir, 18 adım da)"
              ],
              [
                "Hata Kurtarma",
                "Try/catch ile sabit hata mesajı veya iptal",
                "Hata çıktısını (stack trace) okuyup farklı yaklaşımla kendi kendini onarma"
              ],
              [
                "Maliyet & Öngörülebilirlik",
                "Çok yüksek öngörülebilirlik, düşük maliyet ve düşük gecikme",
                "Değişken maliyet ve gecikme; sıkı bütçe ve guardrail sınırları şart"
              ],
              [
                "İdeal Kullanım Alanı",
                "Fatura OCR veri çıkarma, standart e-posta sınıflandırma",
                "Yazılım hata ayıklama (coding agent), açık uçlu veri analizi, araştırma"
              ]
            ]
          }
        },
        {
          heading: "Anthropic'in Altın Kuralı: Gerektiği Kadar Ajanlık",
          paragraphs: [
            "Üretim sistemleri geliştiren mühendisler için en değerli ilke şudur: <strong>Çözebileceğiniz en basit mimariyle başlayın; otonomiyi yalnızca sabit iş akışlarının kırıldığı yerde ekleyin.</strong> Eğer görev her zaman <em>'1) Transkripti özetle -> 2) Aksiyon maddelerini JSON çıkar -> 3) Slack'e gönder'</em> şeklinde sabit 3 adımdan oluşuyorsa bunu otonom ajan yapmak yerine <strong>Prompt Chaining Workflow</strong> yapmak hem 3 kat hızlı hem 5 kat ucuz hem de çok daha güvenilirdir.",
            "Ancak görev <em>'Kullanıcının bildirdiği ödeme hatasını repoda bul, ilgili testi yazarak hatayı yeniden üret, düzelt ve tüm birim testleri yeşil olana kadar doğrula'</em> şeklindeyse kaç dosyanın okunacağı veya testin kaçıncı denemede geçeceği önceden bilinemez — işte burası gerçek <strong>Agentic AI</strong> alanıdır."
          ],
          callout: {
            type: "tip",
            title: "Mimari Pusula: Workflow mu, Agent mı?",
            text: "Kendinize şu soruyu sorun: 'Görev adımlarını beyaz tahtaya önceden eksiksiz bir akış şeması olarak çizebiliyor muyum?' Cevap Evet ise Workflow kurun. Cevap 'Her adım bir önceki adımın sürpriz çıktısına göre değişiyor' ise Agent kurun."
          },
          example: {
            title: "Örnek: Açık Uçlu Mühendislik Görevinde Ajan Konfigürasyonu",
            language: "json",
            code: JSON.stringify(
              {
                goal: "Sipariş servisindeki %5'lik 500 Internal Server Error artışının kök nedenini loglardan bul ve düzeltme önerisi çıkar.",
                pattern: "ReAct",
                tools: ["log_query_engine", "metrics_dashboard_reader", "git_recent_commits"],
                maxSteps: 6,
                guardrails: ["Üretim sunucusunda restart veya yazma komutu çalıştırma", "Maksimum 6 araç çağrısı bütçesi"]
              },
              null,
              2
            ),
            explanation:
              "Ajan önce hata loglarını sorgular, hatanın son dağıtımdan 4 dakika sonra başladığını fark eder, kendi kararıyla git_recent_commits aracını çağırarak hatalı commit'i tespit eder.",
            tryIt: {
              mode: "agent",
              title: "Kendin Dene: Kök Neden Analizi Yapan Otonom Ajan",
              starterCode: JSON.stringify(
                {
                  goal: "Sipariş servisindeki HTTP 500 hatalarının kök nedenini loglar ve son git commit kayıtlarını çapraz inceleyerek tespit et.",
                  pattern: "ReAct",
                  tools: ["log_query_engine", "metrics_dashboard_reader", "git_recent_commits"],
                  maxSteps: 5,
                  guardrails: [
                    "Salt-okunur teşhis modu (prod ortamında değişiklik yapma)",
                    "Kanıtsız tahmin yürütme"
                  ]
                },
                null,
                2
              ),
              hint: "goal veya tools listesini düzenleyip Çalıştır ❯ butonuna basarak ajanın dinamik karar döngüsünü inceleyin."
            }
          }
        }
      ],
      quiz: [
        {
          question: "Bir sistemi 'LLM Workflow' yerine gerçek bir 'Otonom Agent' yapan temel özellik nedir?",
          options: [
            "JSON formatında çıktı vermesi",
            "Adım sırasının ve hangi aracın ne zaman çağrılacağının sabit kod yerine çalışma anında ortam gözlemlerine göre model tarafından dinamik belirlenmesi",
            "Birden fazla prompt şablonu içermesi",
            "Bulutta çalışması"
          ],
          correctIndex: 1,
          explanation:
            "Workflow'da kontrol akışı önceden kodlanmıştır; Agent mimarisinde ise LLM gözlemlere göre kendi kontrol akışını, araç seçimini ve ne zaman duracağını dinamik yönetir."
        },
        {
          question: "Adımları %100 sabit ve önceden bilinen 'PDF faturadan vergi numarasını çıkar ve veritabanına kaydet' görevi için en doğru mühendislik seçimi hangisidir?",
          options: [
            "15 ajanlı otonom tartışma sürüsü kurmak",
            "Deterministik ve düşük maliyetli yapılandırılmış bir LLM Workflow (İş Akışı) kullanmak",
            "Her faturada modelin kendi Python kodunu sıfırdan yazmasını istemek",
            "Sonsuz döngülü ReAct ajanı kurmak"
          ],
          correctIndex: 1,
          explanation:
            "Sabit ve öngörülebilir süreçlerde Workflow mimarisi otonom ajana göre çok daha hızlı, ucuz ve hatasızdır."
        }
      ]
    },
    {
      id: "cekirdek-ajan-dongusu-perceive-plan-act-observe-reflect",
      title: "2. Çekirdek Ajan Döngüsü: Perceive -> Plan -> Act -> Observe -> Reflect",
      summary:
        "Her modern yapay zekâ ajanı kaputun altında beş aşamalı bilişsel bir kontrol döngüsü çalıştırır: Algıla, Planla, Eyleme Geç, Gözlemle ve Yansıt (Öz-Değerlendir).",
      sections: [
        {
          heading: "Beş Aşamalı Bilişsel Ajan Döngüsü",
          paragraphs: [
            "İster bir yazılım ajanı (ör. Claude Code, Antigravity), ister müşteri destek ajanı olsun, otonom sistemlerin tamamı kontrol teorisinden ilham alan 5 temel fazın tekrarıyla çalışır:",
            "<strong>1. Perceive (Algılama):</strong> Kullanıcı isteğini, sistem kurallarını, mevcut çalışma ortamı durumunu ve bellekten gelen geçmiş bağlamı toplar. <strong>2. Plan (Planlama):</strong> Hedefe ulaşmak için bir sonraki en mantıklı adımı veya alt görev ağacını oluşturur. <strong>3. Act (Eylem):</strong> Seçtiği aracın adını ve JSON argümanlarını üretir (<code>tool_call</code>); çalışma zamanı (runtime) bu aracı gerçek dünyada yürütür. <strong>4. Observe (Gözlem):</strong> Aracın döndürdüğü çıktıyı, API yanıtını veya hata mesajını ortamdan okur. <strong>5. Reflect (Yansıma):</strong> <em>'Hedefe ulaştım mı, yoksa planımı değiştirmeli miyim?'</em> kararını verir."
          ],
          diagram:
            "      ┌──────────────────────────────────────────────────────────────┐\n" +
            "      ▼                                                              │\n" +
            "[1. PERCEIVE] ──► [2. PLAN] ──► [3. ACT (Tool Call)] ──► [4. OBSERVE] ──► [5. REFLECT]\n" +
            " Girdi + Bellek    Alt Hedef     API / Kod / Arama       Çıktı / Hata      Hedef Tamam mı?\n" +
            "                                                                            │        │\n" +
            "                                                                     Hayır ─┘        └─ Evet\n" +
            "                                                                                        ▼\n" +
            "                                                                                  Nihai Teslimat",
          bullets: [
            "<strong>LLM Aracı Doğrudan Çalıştırmaz!</strong> Bu çok kritik bir ayrımdır: LLM yalnızca <code>{\"tool\": \"run_sql\", \"args\": {...}}</code> şeklinde yapılandırılmış bir <em>niyet metni</em> üretir. Aracı gerçekten çalıştıran, izinleri denetleyen ve sonucu LLM'e <code>Observation</code> mesajı olarak geri besleyen katman <strong>Agent Runtime / Harness</strong> katmanıdır.",
            "<strong>Hatalar Durdurucu Değil, Bilgi Kaynağıdır:</strong> Klasik yazılımda bir API'den dönen <code>400 Bad Request: date must be YYYY-MM-DD</code> hatası programı çökertir. Ajan döngüsünde ise bu hata mesajı <code>Observe</code> adımında modele gösterilir; model <code>Reflect</code> adımında tarih formatını düzeltip 2 saniye içinde başarılı çağrıyı yapar!"
          ]
        },
        {
          heading: "Minimal Bir Ajan Döngüsünün Kod Anatomisi",
          paragraphs: [
            "Ajan çerçeveleri (frameworks) karmaşık görünse de çekirdek bir ajan döngüsü aslında bir <code>while</code> döngüsü ve mesaj geçmişi listesinden (<code>messages</code>) ibarettir. Döngü yalnızca iki koşulda sonlanır: Model hiçbir araç çağırmadan son yanıtını ürettiğinde (başarılı bitiş) veya <code>step &gt;= max_steps</code> güvenlik sınırına ulaşıldığında."
          ],
          callout: {
            type: "note",
            title: "Neden Temiz Hata Mesajları Ajan Başarısını İkiye Katlar?",
            text: "Araçlarınız hata verdiğinde sadece 'Error 500' döndürmeyin. 'Error: start_date alanı 2025-13-01 geçersizdir; YYYY-MM-DD formatında geçerli bir tarih girin' gibi açıklayıcı hata mesajları döndürürseniz ajan Observe->Reflect adımında hatasını %95 oranında tek seferde düzeltir."
          },
          example: {
            title: "Örnek: 20 Satırda Saf Python Ajan Çalışma Döngüsü",
            language: "python",
            code:
              "def run_agent_loop(goal: str, tools: dict, max_steps: int = 8):\n" +
              '    messages = [{"role": "system", "content": SYSTEM_PROMPT},\n' +
              '                {"role": "user", "content": goal}]\n' +
              "    for step in range(1, max_steps + 1):\n" +
              "        response = llm.generate(messages=messages, tools=list(tools.values()))\n" +
              "        messages.append(response.message)  # Plan & Act kaydı\n\n" +
              "        if not response.tool_calls:        # Reflect: Araç çağrısı yoksa hedef tamam!\n" +
              "            return response.message.content\n\n" +
              "        for call in response.tool_calls:\n" +
              "            result = execute_safely(tools[call.name], call.arguments)  # Act\n" +
              '            messages.append({"role": "tool", "tool_call_id": call.id,\n' +
              '                             "content": str(result)})                  # Observe\n' +
              '    return "Maksimum adım bütçesi (max_steps) aşıldı; kısmi bulgular raporlanıyor."',
            explanation:
              "Devasa kütüphanelerin altında yatan tüm sihir bu <code>while / for</code> döngüsüdür: Model araç istedikçe çalıştırıp sonucu mesaj dizisine ekle, araç istemeyi bıraktığında çıktıyı döndür.",
            tryIt: {
              mode: "agent",
              title: "Kendin Dene: Perceive -> Act -> Observe -> Reflect İzleyici",
              starterCode: JSON.stringify(
                {
                  goal: "Müşteri #4821'in son sipariş durumunu sorgula, kargo gecikmesi 3 günü aştıysa özür kuponu tanımlama kuralını kontrol et ve yanıt taslağı hazırla.",
                  pattern: "ReAct",
                  tools: ["get_order_status", "shipping_sla_checker", "coupon_policy_reader"],
                  maxSteps: 5,
                  guardrails: [
                    "Müşteri kimliğini doğrulamadan sipariş detayı paylaşma",
                    "Kupon tutarı politika üst limitini aşamaz"
                  ]
                },
                null,
                2
              ),
              hint: "Çalıştır ❯ butonuna tıklayarak her adımda Thought (Plan), Action (Act) ve Observation (Observe) geçişlerini canlı izleyin."
            }
          }
        }
      ],
      quiz: [
        {
          question: "Bir ajan döngüsünde dış dünyadaki API veya veritabanı aracını fiziksel olarak kim çalıştırır?",
          options: [
            "LLM ağırlıklarının kendisi doğrudan TCP soketi açarak çalıştırır",
            "LLM yalnızca çağrılacak aracın adını ve JSON parametrelerini üretir; asıl yürütmeyi ve güvenlik kontrolünü Agent Runtime (Çalışma Zamanı / Harness) yapar",
            "Tokenizer çalıştırır",
            "Embedding modeli çalıştırır"
          ],
          correctIndex: 1,
          explanation:
            "LLM'ler yalnızca token üretir. Üretilen tool_call JSON çıktısını yakalayıp yetki kontrolüyle çalıştıran ve sonucu Observation olarak modele geri veren uygulama katmanıdır."
        },
        {
          question: "Bir araç çağrısı geçersiz parametre hatası döndürdüğünde iyi tasarlanmış bir ajan döngüsünde ne yapılması gerekir?",
          options: [
            "Uygulamayı anında çökertmek",
            "Açıklayıcı hata mesajını Observation olarak modele geri besleyip Reflect adımında parametreyi düzelterek yeniden denemesine izin vermek",
            "Hatayı gizleyip boş string döndürmek",
            "Kullanıcının hesabını silmek"
          ],
          correctIndex: 1,
          explanation:
            "Açıklayıcı hata mesajları Observe adımında modele verildiğinde model hatanın nedenini anlar ve kendi kendini iyileştirir (self-healing)."
        }
      ]
    },
    {
      id: "ajan-tasarim-desenleri-react-plan-reflexion",
      title: "3. Temel Tasarım Desenleri: ReAct, Plan-and-Solve, Reflexion & Orchestrator-Workers",
      summary:
        "Her problem tek tip ajan döngüsüyle çözülmez: Hızlı keşif için ReAct, uzun ufuklu görevler için Plan-and-Solve, yüksek kalite için Reflexion ve paralel iş bölümü için Orchestrator-Workers desenleri kullanılır.",
      sections: [
        {
          heading: "Dört Temel Ajanik Tasarım Deseni (Agentic Design Patterns)",
          paragraphs: [
            "Yazılım mühendisliğindeki Gang of Four tasarım desenleri gibi, Agentic AI dünyasında da üretimde rüştünü ispatlamış dört ana mimari desen öne çıkmıştır:",
            "<strong>1. ReAct (Reason + Act):</strong> Yao ve ark. tarafından önerilen en yaygın desendir. Ajan her adımda yalnızca <em>bir sonraki hamleyi</em> düşünür (<code>Thought</code>), aracı çağırır (<code>Action</code>), sonucu görür (<code>Observation</code>) ve bir sonraki adıma karar verir. Esnektir ama uzun görevlerde büyük resmi kaybedip yön değiştirebilir.",
            "<strong>2. Plan-and-Solve (Plan-and-Execute):</strong> Ajan hemen araç çağırmak yerine önce baştan sona numaralı bir <strong>Ana Plan</strong> çıkarır, ardından alt adımları sırayla yürütür ve beklenmedik bir bulgu çıkarsa kalan adımları yeniden planlar (<strong>Re-planning</strong>). Uzun ufuklu görevlerde ReAct'tan çok daha tutarlıdır."
          ],
          bullets: [
            "<strong>3. Reflexion (Üretici + Eleştirmen Döngüsü):</strong> Ajan ilk çözümünü ürettikten sonra hemen durmaz; ayrı bir <em>Eleştirmen (Critic / Verifier)</em> rolü veya birim testi çıktıyı denetler, somut kusurları listeler ve ajan kendi çıktısını revize eder. Kod yazımı ve hukuki metin üretiminde kaliteyi dramatik artırır.",
            "<strong>4. Orchestrator-Workers (Orkestratör - İşçiler):</strong> Merkezdeki bir yönetici ajan görevi dinamik olarak bağımsız parçalara böler (ör. değişmesi gereken 6 ayrı dosya), bunları paralel çalışan uzman <em>Worker</em> ajanlara dağıtır ve gelen sonuçları tek bir tutarlı çıktıda birleştirir."
          ],
          diagram:
            "[ReAct]                Düşün ──► Eylem 1 ──► Gözlem 1 ──► Düşün ──► Eylem 2 ...\n\n" +
            "[Plan-and-Solve]       Tam Plan [1,2,3,4] ──► Yürüt(1) ──► Yürüt(2) ──► Planı Güncelle ...\n\n" +
            "[Reflexion]            Taslak Üret ──► [Test / Eleştirmen] ──Hata──► Düzelt & Geliştir\n\n" +
            "[Orchestrator-Workers] Orkestratör ──┬──► İşçi Ajan 1 ──┐\n" +
            "                                     ├──► İşçi Ajan 2 ──┼──► Sentezleyici\n" +
            "                                     └──► İşçi Ajan 3 ──┘",
          table: {
            headers: ["Desen", "En Güçlü Yönü", "Zayıf Yönü / Riski", "Tipik Kullanım Örneği"],
            rows: [
              [
                "ReAct",
                "Basit, esnek, keşif odaklı görevlerde hızlı",
                "10+ adımda bağlam şişmesi ve ana hedeften sapma",
                "Müşteri destek asistanı, hızlı teşhis botu"
              ],
              [
                "Plan-and-Solve",
                "Büyük resmi korur; yürütme adımlarında küçük/ucuz model kullanılabilir",
                "İlk planlama gecikmesi; katı plan yapılırsa esneklik azalır",
                "Çok adımlı veri göçü, karmaşık rapor otomasyonu"
              ],
              [
                "Reflexion",
                "Doğruluk ve kalite çıtasını tek atımlık üretime göre çok yükseltir",
                "Her revizyon turu token maliyetini 2-3x çarpar",
                "Otomatik kod üretimi + test geçirme, sözleşme inceleme"
              ],
              [
                "Orchestrator-Workers",
                "Paralel yürütme ile hız + izole context pencereleri",
                "Koordinasyon karmaşıklığı ve çakışan düzenleme riski",
                "Çok dosyalı refactoring, kapsamlı pazar araştırması"
              ]
            ]
          }
        },
        {
          heading: "Desenleri Birleştirmek: Üretim Mimarisi",
          paragraphs: [
            "Gerçek dünyadaki üst düzey ajanlar bu desenleri katmanlı olarak birleştirir. Örneğin gelişmiş bir yazılım mühendisliği ajanı en üst seviyede <strong>Plan-and-Solve</strong> ile görev listesini çıkarır, bağımsız modülleri <strong>Orchestrator-Workers</strong> ile alt ajanlara böler, her alt ajan kendi dosya düzenlemelerini <strong>ReAct</strong> ile yapar ve son aşamada derleyici/linter üzerinden <strong>Reflexion</strong> döngüsüyle hatalarını temizler.",
            "Önemli bir maliyet optimizasyonu da <strong>Model Yönlendirmedir (Model Tiering)</strong>: Plan-and-Solve deseninde ana planı en güçlü akıl yürütme modeliyle (Frontier Reasoning Model) çıkarıp, listedeki her bir rutin alt adımı 10 kat daha ucuz ve hızlı bir küçük modelle yürütebilirsiniz."
          ],
          callout: {
            type: "warning",
            title: "Dış Kanıt Olmadan Öz-Eleştiri (Intrinsic Self-Correction) Tuzağı",
            text: "Araştırmalar gösteriyor ki dış bir doğrulama aracı (linter, birim testi, hesap makinesi, arama sonucu veya net bir rübrik) OLMADAN LLM'e sadece 'Emin misin, cevabını tekrar kontrol et' demek bazen doğru cevabı yanlış cevaba çevirebilmektedir! Reflexion desenini her zaman somut bir doğrulayıcı sinyalle besleyin."
          },
          example: {
            title: "Örnek: Plan-and-Solve + Reflexion Birleşik Desen Konfigürasyonu",
            language: "json",
            code: JSON.stringify(
              {
                goal: "Yeni REST endpoint'i için OpenAPI şemasını oluştur, doğrulama testlerini çalıştır ve şema hatası varsa kendi kendine düzelt.",
                pattern: "Plan-and-Solve",
                tools: ["read_route_code", "generate_openapi_spec", "openapi_linter_validator"],
                maxSteps: 6,
                guardrails: [
                  "Linter sıfır hata döndürmeden görevi tamamlandı işaretleme",
                  "Mevcut geriye dönük uyumlu (v1) alanları silme"
                ]
              },
              null,
              2
            ),
            explanation:
              "Ajan önce kodu okuma -> şema üretme -> linter ile doğrulama planını kurar; linter hata bulursa Reflexion adımıyla şemayı onarır.",
            tryIt: {
              mode: "agent",
              title: "Kendin Dene: Ajan Tasarım Desenleri Karşılaştırıcısı",
              starterCode: JSON.stringify(
                {
                  goal: "Kullanıcı kayıt servisinin OpenAPI 3.1 şemasını çıkar, linter aracından geçir ve tüm doğrulama uyarılarını sıfırla.",
                  pattern: "Plan-and-Solve",
                  tools: ["read_route_code", "generate_openapi_spec", "openapi_linter_validator"],
                  maxSteps: 6,
                  guardrails: [
                    "Linter doğrulaması geçmeden teslim etme",
                    "Zorunlu alanlarda tip güvenliğini koru"
                  ]
                },
                null,
                2
              ),
              hint: "pattern alanını \"ReAct\" ve \"Plan-and-Solve\" arasında değiştirerek üretilen yürütme izinin nasıl farklılaştığını karşılaştırın."
            }
          }
        }
      ],
      quiz: [
        {
          question: "Plan-and-Solve deseninin saf ReAct desenine kıyasla uzun görevlerde sağladığı en büyük avantaj nedir?",
          options: [
            "Hiç araç kullanmaması",
            "Araç çağırmaya başlamadan önce uçtan uca bir yol haritası oluşturarak ajanın ara detaylarda kaybolup ana hedeften sapmasını engellemesi",
            "Sadece tek adımda çalışması",
            "Bellek kullanmaması"
          ],
          correctIndex: 1,
          explanation:
            "Saf ReAct adım adım miyop (yerel) kararlar verirken, Plan-and-Solve önce bütünsel planı kurar ve gerektiğinde kontrollü yeniden planlama (re-planning) yapar."
        },
        {
          question: "Reflexion deseninin gerçekten kalite artışı sağlaması için eleştiri (critique) adımında ne bulunmalıdır?",
          options: [
            "Sadece 'Tekrar düşün' yazan boş bir mesaj",
            "Birim testi sonucu, şema doğrulayıcı, arama kanıtı veya somut kontrol rübriği gibi dışsal/nesnel bir doğrulama sinyali",
            "Rastgele sıcaklık artışı",
            "Daha kısa bir sistem istemi"
          ],
          correctIndex: 1,
          explanation:
            "Nesnel bir doğrulama sinyali (test çıktısı, derleyici hatası, kanıt kontrolü) olmadan yapılan kör öz-eleştiri modeli kararsızlığa sürükleyebilir; dış kanıtla desteklenen Reflexion ise dramatik iyileşme sağlar."
        }
      ]
    },
    {
      id: "tool-use-function-calling-ve-bellek-yonetimi",
      title: "4. Tool Use (Araç Kullanımı), Function Calling & Bellek Yönetimi",
      summary:
        "Bir ajanın başarısı modelin büyüklüğü kadar ona sunduğunuz araçların (Tools) ergonomik tasarımına ve kısa/uzun vadeli bellek (Memory) mimarisinin temizliğine bağlıdır.",
      sections: [
        {
          heading: "Ajan-Bilgisayar Arayüzü (ACI): İyi Bir Tool Nasıl Tasarlanır?",
          paragraphs: [
            "İnsanlar için UI/UX tasarımı ne kadar önemliyse, ajanlar için de <strong>ACI (Agent-Computer Interface / Araç Şeması Tasarımı)</strong> o kadar hayatidir. Modelin bir aracı ne zaman ve hangi parametrelerle çağıracağına karar verirken gördüğü tek şey aracın <code>name</code>, <code>description</code> ve <code>JSON Schema</code> alanlarıdır!",
            "En sık yapılan mühendislik hatası, iç mikroservis REST endpoint'lerini ham haliyle (50 parametreli, kısaltma dolu <code>usr_upd_v2_flg</code> gibi alanlarla) doğrudan ajana açmaktır. Bunun yerine ajanın tek hamlede anlamlı iş yapabileceği, hata yapması zor, yüksek seviyeli ve sıkı şema doğrulamalı araçlar tasarlanmalıdır."
          ],
          table: {
            headers: ["Tasarım İlkesi", "❌ Kötü Araç Tasarımı (Anti-Pattern)", "✅ İyi Araç Tasarımı (Best Practice)"],
            rows: [
              [
                "İsim & Açıklama",
                "name: 'proc_db_2', desc: 'Veri çeker'",
                "name: 'search_customer_orders', desc: 'Müşteri e-postası veya ID ile son siparişleri getirir. İade kontrolü öncesi kullanın.'"
              ],
              [
                "Parametre Şeması",
                "Serbest string: 'type' (model ne yazacağını tahmin eder)",
                "Strict Enum: type: 'string', enum: ['pending', 'shipped', 'refunded']"
              ],
              [
                "Çıktı Boyutu",
                "15.000 satırlık ham JSON dump döndürmek (Context patlar!)",
                "Sayfalanmış (limit=10), sadece gerekli alanları içeren özet + toplam kayıt sayısı"
              ],
              [
                "Yan Etki Güvenliği",
                "Parametresiz doğrudan silme yapan araç",
                "dry_run: true önizleme desteği ve idempotency_key kullanımı"
              ]
            ]
          }
        },
        {
          heading: "Ajanlarda Dört Katmanlı Bellek (Memory) Mimarisi",
          paragraphs: [
            "Uzun süreli çalışan veya kullanıcıyı haftalar sonra hatırlaması gereken ajanlarda tek bir sohbet geçmişi dizisi yetmez. Bilişsel bilimden uyarlanan dört bellek katmanı birlikte kullanılır:",
            "<strong>1. Çalışma Belleği (Working / Short-Term Memory):</strong> Mevcut görevin aktif context penceresidir (hedef, son araç gözlemleri, geçici scratchpad). <strong>2. Episodik Bellek (Episodic Memory):</strong> Ajanın geçmiş görev deneyimlerinin (<em>'Geçen hafta bu API hatasını X yöntemiyle çözmüştüm'</em>) vektör/zaman damgalı kaydıdır; few-shot örnek olarak geri çağrılır. <strong>3. Semantik Bellek (Semantic Memory):</strong> Kullanıcı tercihleri ve doğrulanmış olguların yapılandırılmış deposudur (ör. <em>'Kullanıcı yanıtları TypeScript ve tablo formatında istiyor'</em>). <strong>4. Prosedürel Bellek (Procedural Memory):</strong> Sistem istemleri, beceri dosyaları (<code>SKILL.md</code>) ve kurallarda kodlanmış 'nasıl yapılır' bilgisidir."
          ],
          diagram:
            "┌─────────────────────────────────────────────────────────────────┐\n" +
            "│                 AKTİF CONTEXT WINDOW (Working Memory)           │\n" +
            "│  Sistem Kuralları + Mevcut Hedef + Son Araç Gözlemleri          │\n" +
            "└───────────▲───────────────────────▲─────────────────────▲───────┘\n" +
            "            │                       │                     │\n" +
            "   [Prosedürel Bellek]     [Semantik Bellek]     [Episodik Bellek]\n" +
            "   SKILL.md & Kurallar     Kullanıcı Profili &   Geçmiş Görev İzleri &\n" +
            "   (Nasıl Yapılır?)        Kalıcı Olgular        Çözülmüş Hata Deneyimleri",
          callout: {
            type: "tip",
            title: "Araç Sayısı Limiti: 15-20 Aracı Aşmayın!",
            text: "Tek bir ajana aynı anda 80 farklı tool şeması verirseniz hem binlerce token boşa harcanır hem de modelin doğru aracı seçme isabeti hızla düşer. Çok sayıda aracınız varsa ya İhtiyaç Anında Araç Arama (Tool Search / Dynamic Tool Loading) kullanın ya da araçları uzman alt ajanlara bölün."
          },
          example: {
            title: "Örnek: Kusursuz Bir Function Calling JSON Schema Tanımı",
            language: "json",
            code: JSON.stringify(
              {
                name: "issue_customer_refund",
                description:
                  "Doğrulanmış bir sipariş için kısmi veya tam ücret iadesi başlatır. Çağırmadan önce mutlaka get_order_details ile iade uygunluğunu kontrol edin. 5000 TL üzeri iadelerde onay kuyruğuna düşer.",
                parameters: {
                  type: "object",
                  properties: {
                    order_id: {
                      type: "string",
                      description: "ORD- ile başlayan benzersiz sipariş kimliği (ör. ORD-90412)"
                    },
                    amount_try: {
                      type: "number",
                      description: "İade edilecek TL tutarı (sipariş toplamını aşamaz)"
                    },
                    reason_code: {
                      type: "string",
                      enum: ["DAMAGED_ITEM", "LATE_DELIVERY", "WRONG_PRODUCT", "CUSTOMER_WITHDRAWAL"],
                      description: "Standart iade gerekçe kodu"
                    },
                    dry_run: {
                      type: "boolean",
                      description: "true ise işlemi gerçekleştirmeden etki ve komisyon önizlemesi döndürür"
                    }
                  },
                  required: ["order_id", "amount_try", "reason_code"]
                }
              },
              null,
              2
            ),
            explanation:
              "Net açıklama ('ne zaman kullanılmalı + ön koşulu nedir + yan etkisi nedir'), enum kısıtlaması ve dry_run parametresi sayesinde modelin yanlış argüman üretme ihtimali sıfıra yaklaşır.",
            tryIt: {
              mode: "agent",
              title: "Kendin Dene: Güvenli Tool Calling & Bellek Destekli Ajan",
              starterCode: JSON.stringify(
                {
                  goal: "Kullanıcı tercihini bellekten oku, ORD-90412 siparişinin hasarlı ürün kaydını doğrula ve dry_run önizlemesiyle 1250 TL iade işlemini hazırla.",
                  pattern: "ReAct",
                  tools: ["memory_read_user_profile", "get_order_details", "issue_customer_refund"],
                  maxSteps: 5,
                  guardrails: [
                    "Önce get_order_details çağrılmadan issue_customer_refund çalıştırılamaz",
                    "İlk çağrıda dry_run=true zorunludur"
                  ]
                },
                null,
                2
              ),
              hint: "tools veya guardrails alanlarını düzenleyerek ajanın ön koşullu araç çağırma disiplinini test edin."
            }
          }
        }
      ],
      quiz: [
        {
          question: "Bir aracın (Tool) veritabanındaki 20.000 satırın tamamını ham JSON olarak ajanın Observation mesajına döndürmesi neye yol açar?",
          options: [
            "Modelin daha hızlı çalışmasına",
            "Context penceresinin taşmasına/kirlenmesine, maliyetin patlamasına ve 'Lost in the Middle' yüzünden ajanın dikkatinin dağılmasına",
            "Vektör boyutunun küçülmesine",
            "Hiçbir etkisi olmaz"
          ],
          correctIndex: 1,
          explanation:
            "İyi tasarlanmış araçlar ham veri yığını döndürmez; sayfalama (pagination), filtreleme ve özlü alan seçimi ile yalnızca yüksek sinyalli veriyi döndürür."
        },
        {
          question: "Ajanın geçmişte çözdüğü benzer arıza kayıtlarını ve hangi adımların işe yaradığını hatırlamasını sağlayan bellek türü hangisidir?",
          options: [
            "Episodik Bellek (Episodic Memory)",
            "CPU L1 Önbelleği",
            "DNS Önbelleği",
            "Piksel Tampon Belleği"
          ],
          correctIndex: 0,
          explanation:
            "Episodik bellek geçmiş olay ve görev deneyimlerini (başarılı/başarısız yörüngeleri) saklar; semantik bellek genel olguları, prosedürel bellek ise kuralları/becerileri tutar."
        }
      ]
    },
    {
      id: "multi-agent-hitl-ve-sonsuz-dongu-onleme",
      title: "5. Multi-Agent Sistemler, Human-in-the-Loop (HITL) & Sonsuz Döngü Önleme",
      summary:
        "Çoklu ajan (Multi-Agent) topolojileri uzmanlaşma ve bağlam izolasyonu sağlarken; yüksek riskli eylemlerde İnsan Onayı (HITL) ve sonsuz döngü kesiciler (Circuit Breakers) üretimin emniyet kemeridir.",
      sections: [
        {
          heading: "Neden ve Ne Zaman Multi-Agent (Çoklu Ajan) Mimarisi?",
          paragraphs: [
            "Tek bir ajan (Single Agent) 10-15 araca ve makul bir bağlam boyutuna kadar çoğu problemi başarıyla çözer — üstelik hata ayıklaması çok daha kolaydır. Ancak görev hem <em>veritabanı şeması tasarımı</em>, hem <em>güvenlik sızma analizi</em>, hem <em>ön yüz arayüz kodlaması</em> gerektiriyorsa tek bir sistem istemine 40 sayfa kural ve 50 araç yüklemek modeli felç eder.",
            "<strong>Multi-Agent (Çoklu Ajan) Sistemler</strong> her alt ajana yalnızca kendi uzmanlık kurallarını, yalnızca yetkili olduğu 4-5 aracı ve <strong>temiz, izole bir context penceresi</strong> vererek bu darboğazı aşar. Başlıca üç topoloji kullanılır: <strong>1) Supervisor / Hiyerarşik</strong> (merkezi yönetici dağıtır ve toplar), <strong>2) Handoff / Pipeline</strong> (Triage ajanı uzman ajana konuşmayı devreder), <strong>3) Peer-to-Peer Swarm / Tartışma</strong> (Yazar ajan ile Bağımsız Doğrulayıcı ajan ortak pano üzerinden işbirliği yapar)."
          ],
          diagram:
            "1) SUPERVISOR (MERKEZİ):        2) HANDOFF (DEVİR):           3) AUTHOR + VERIFIER:\n" +
            "      [Yönetici Ajan]           [Triage] ──► [Fatura Uzmanı]   [Yazar Ajan] ──► Kod/Çıktı\n" +
            "      /      │      \\                            │                  ▲               │\n" +
            "     ▼       ▼       ▼                           ▼                  └─── Düzelt ────▼\n" +
            " [SQL]    [Kod]   [Güvenlik]              [Teknik Uzman]                   [Bağımsız Verifier]",
          table: {
            headers: ["Topoloji", "Avantajı", "Dikkat Edilmesi Gereken Risk", "İdeal Senaryo"],
            rows: [
              [
                "Tek Ajan (Single Agent)",
                "Düşük gecikme, az token, kolay izlenebilirlik",
                "Çok fazla araç (>20) yüklendiğinde karar kalitesi düşer",
                "Odaklı tek alan görevleri (varsayılan başlangıç tercihi!)"
              ],
              [
                "Supervisor (Orkestratör)",
                "Net sorumluluk sınırları, paralel alt görev yürütme",
                "Yönetici ajan darboğaz olabilir veya bağlamı eksik aktarabilir",
                "Çok disiplinli araştırma, büyük yazılım projeleri"
              ],
              [
                "Handoff (Durum Devri)",
                "Kullanıcı doğrudan ilgili uzmanla düşük gecikmeyle konuşur",
                "Yanlış uzmana devir sonrası ping-pong döngüsü",
                "Çağrı merkezi / çok departmanlı müşteri hizmetleri"
              ],
              [
                "Author + Verifier Çifti",
                "Yazarın kendi kör noktasını bağımsız denetçi yakalar",
                "İki ajanın aynı dosya üzerinde aynı anda çakışması",
                "Kritik kod üretimi, güvenlik ve uyumluluk incelemesi"
              ]
            ]
          }
        },
        {
          heading: "Human-in-the-Loop (HITL) ve Sonsuz Döngü Önleme (Loop Prevention)",
          paragraphs: [
            "Otonom bir ajanın <em>geri döndürülemez (irreversible)</em> veya yüksek finansal/güvenlik etkili bir eylemi insan onayı olmadan yapmasına asla izin verilmez. <strong>Human-in-the-Loop (HITL)</strong> mimarisinde araçlar risk sınıfına ayrılır: Salt-okunur araçlar (<code>search</code>, <code>read_file</code>) otomatik çalışırken; yıkıcı veya dış dünyaya giden araçlarda (<code>delete_records</code>, <code>send_bulk_email</code>, <code>transfer_funds</code>) ajan durumu diske kaydederek <strong>duraklar (Checkpoint &amp; Interrupt)</strong> ve insan yöneticinin <em>Onayla / Düzenle / Reddet</em> kararını bekler.",
            "Üretimdeki ikinci büyük tehlike ise <strong>Sonsuz Döngü ve Maliyet Patlamasıdır</strong>: Bir ajan aynı hatalı aracı aynı argümanlarla yüzlerce kez çağırıp bir gecede binlerce dolarlık fatura çıkarabilir! Bunu önlemek için dört katmanlı emniyet şalteri (Circuit Breaker) zorunludur:"
          ],
          bullets: [
            "<strong>1. Sert Adım ve Süre Bütçesi:</strong> <code>max_steps</code> (ör. 12 adım) ve <code>wall_clock_timeout</code> (ör. 60 saniye).",
            "<strong>2. Token / Maliyet Üst Sınırı:</strong> Görev başına maksimum harcama bütçesi (ör. <code>max_budget_usd = 0.25</code>).",
            "<strong>3. Tekrarlayan Çağrı Dedektörü (Duplicate Action Hash):</strong> Aynı araç + aynı parametre çifti üst üste 2 kez çağrılırsa çalışma zamanı çağrıyı bloke eder ve modele <em>'Bu çağrıyı az önce yaptın, farklı bir strateji dene veya dur'</em> uyarısı enjekte eder.",
            "<strong>4. Ping-Pong Koruması:</strong> Çoklu ajan sistemlerinde Ajan A ile Ajan B'nin görevi birbirine en fazla 2 kez geri paslamasına izin verilir."
          ],
          callout: {
            type: "warning",
            title: "Üretim Emniyet Kuralı: Tersinirlik (Reversibility) Testi",
            text: "Bir aracı otomatik onaya açmadan önce şu soruyu sorun: 'Ajan bu aracı yanlışlıkla çağırırsa tek tuşla geri alabilir miyiz (Ctrl+Z)?' Taslak oluşturmak geri alınabilir (otomatik çalışsın); ancak müşteriye e-postayı göndermek veya üretim tablosunu silmek geri alınamaz (mutlaka HITL onay kapısı koyun!)."
          },
          example: {
            title: "Örnek: HITL Onay Kapılı ve Döngü Korumalı Çoklu Ajan Konfigürasyonu",
            language: "json",
            code: JSON.stringify(
              {
                goal: "Üretim veritabanındaki 90 günden eski geçici oturum kayıtlarını analiz et, silinecek satır sayısını doğrula ve silme komutu öncesi yönetici HITL onayı iste.",
                pattern: "Orchestrator-Workers",
                tools: [
                  "db_analyze_stale_sessions",
                  "verifier_audit_query",
                  "request_human_approval",
                  "db_purge_records_destructive"
                ],
                maxSteps: 6,
                guardrails: [
                  "db_purge_records_destructive aracı request_human_approval=APPROVED olmadan kesinlikle çalışamaz",
                  "Aynı araç aynı argümanla 2 kez çağrılırsa Circuit Breaker döngüyü keser",
                  "Görev başına maksimum token bütçesi: 25.000 token"
                ]
              },
              null,
              2
            ),
            explanation:
              "Analiz ve denetim araçları otonom çalışırken, yıkıcı silme aracı (db_purge_records_destructive) donanımsal/kodsal HITL onay kilidi arkasında korunur.",
            tryIt: {
              mode: "agent",
              title: "Kendin Dene: HITL Onay Kapısı & Döngü Kesici Simülasyonu",
              starterCode: JSON.stringify(
                {
                  goal: "90 günden eski oturum kayıtlarını say, bağımsız doğrulayıcıyla kontrol et ve insan onayı (HITL) alarak güvenli temizlik planını çalıştır.",
                  pattern: "Orchestrator-Workers",
                  tools: [
                    "db_analyze_stale_sessions",
                    "verifier_audit_query",
                    "request_human_approval",
                    "db_purge_records_destructive"
                  ],
                  maxSteps: 6,
                  guardrails: [
                    "Yıkıcı silme işlemi öncesi request_human_approval zorunludur",
                    "Tekrarlayan özdeş araç çağrılarında döngüyü kes (max_duplicate_calls=1)"
                  ]
                },
                null,
                2
              ),
              hint: "guardrails ve maxSteps değerlerini değiştirerek çoklu ajan orkestrasyonu ve güvenlik kilitlerinin davranışını test edin."
            }
          }
        }
      ],
      quiz: [
        {
          question: "Hangi durumda tek ajan (Single Agent) yerine Multi-Agent mimarisine geçmek mühendislik açısından gerçekten anlamlıdır?",
          options: [
            "Sadece metin özetleme yapılacağında",
            "Araç ve uzmanlık kuralları tek bir context penceresini kirletecek kadar büyüdüğünde, paralel yürütme veya bağımsız yazar-doğrulayıcı izolasyonu gerektiğinde",
            "Token maliyetini sıfırlamak istendiğinde",
            "Hiçbir araç kullanılmadığında"
          ],
          correctIndex: 1,
          explanation:
            "Çoklu ajan mimarisi ek koordinasyon maliyeti getirir; yalnızca bağlam izolasyonu, paralel uzmanlık dağılımı veya bağımsız doğrulama gerektiğinde tercih edilmelidir."
        },
        {
          question: "Bir ajanın aynı bozuk API çağrısını aynı parametrelerle sonsuza dek tekrarlayıp bütçeyi tüketmesini en doğrudan hangi mekanizma engeller?",
          options: [
            "Sistem istemine 'Lütfen dikkatli ol' yazmak",
            "Çalışma zamanında (Runtime) max_steps sınırı, maliyet bütçesi ve özdeş araç+argüman tekrar dedektörü (Circuit Breaker) uygulamak",
            "Daha uzun değişken isimleri kullanmak",
            "Dark mode açmak"
          ],
          correctIndex: 1,
          explanation:
            "Prompt ricaları deterministik garanti vermez; sonsuz döngü önleme mutlaka kod seviyesinde adım sayacı, bütçe freni ve duplicate tool-call hash kontrolüyle uygulanmalıdır."
        }
      ]
    }
  ]
});
