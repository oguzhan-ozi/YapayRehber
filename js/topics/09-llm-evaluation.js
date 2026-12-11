window.registerTopic({
  id: "llm-evaluation",
  order: 9,
  checklistOrder: 7,
  title: "LLM Evaluation",
  checklistTitle: "LLM Evaluation öğrenilecek",
  defaultCompleted: false,
  badge: "Kalite",
  description:
    "Yapay zeka sistemlerini 'göz kararı (vibe check)' denemekten çıkarıp deterministik kontroller, LLM-as-a-Judge rübrikleri, RAGAS metrikleri ve CI/CD regresyon kapılarıyla bilimsel olarak ölçmeyi öğrenin.",
  lessons: [
    {
      id: "llm-evaluation-neden-sart-vibe-check-ve-edd",
      title: "1. LLM Evaluation Neden Şarttır? 'Vibe Check' Tuzakları ve EDD",
      summary:
        "Olasılıksal çalışan LLM sistemlerinde tek bir prompt değişikliği sessiz regresyonlara yol açar; kalıcı kalite ancak Eval-Driven Development (Değerlendirme Odaklı Geliştirme) ile mümkündür.",
      sections: [
        {
          heading: "'Vibe Check' Tuzağı: 3 Soru Sorup Üretime Çıkmanın Bedeli",
          paragraphs: [
            "Geleneksel yazılım mühendisliğinde <code>topla(2, 3) === 5</code> birim testi %100 deterministiktir; bugün geçiyorsa yarın da geçer. Ancak LLM tabanlı uygulamalarda girdiler sonsuz çeşitlilikte doğal dildir, çıktılar ise olasılıksaldır (non-deterministic). Çoğu ekip başlangıçta <strong>\"Vibe Check\" (Göz Kararı Kontrol)</strong> tuzağına düşer: geliştirici prompt'u değiştirir, sohbet ekranından kendi aklına gelen 3-4 soruyu sorar, <em>\"Harika, çok güzel cevaplıyor!\"</em> deyip kodu canlıya alır.",
            "Bir hafta sonra müşteri şikayetleri patlar! Çünkü bir müşteri iade politikası için eklediğiniz tek bir <em>\"Kısa ve net cevap ver\"</em> cümlesi, teknik destek sorularında modelin kritik kod örneklerini atlamasına ve genel başarının <code>%91</code>'den <code>%72</code>'ye düşmesine neden olmuştur. Buna <strong>Sessiz Regresyon (Silent Regression)</strong> denir; otomatik bir değerlendirme (Eval) paketiniz yoksa bir yeri düzeltirken başka üç yeri bozduğunuzu asla fark edemezsiniz.",
            "Üstelik siz kodunuzda tek satır değiştirmeseniz bile kullandığınız bulut model sağlayıcısı arka planda model alt sürümünü güncelleyebilir (<em>model drift</em>) veya RAG veritabanınıza eklenen yeni dokümanlar sıralamayı bozabilir."
          ],
          table: {
            headers: ["Boyut", "Geleneksel Birim Testi", "'Vibe Check' (Manuel Deneme)", "Sistematik LLM Evaluation"],
            rows: [
              ["Doğrulama Yöntemi", "Kesin eşitlik (assert a == b)", "Geliştiricinin 3-5 örneğe gözle bakması", "Deterministik kurallar + Semantik + LLM Judge + RAGAS"],
              ["Ölçeklenebilirlik", "Çok yüksek (binlerce test/sn)", "Sıfır (her değişiklikte insan emeği)", "Yüksek (CI/CD'de yüzlerce senaryo otomatik koşar)"],
              ["Regresyon Yakalama", "Kesin (kırılan fonksiyon anında görünür)", "Çok zayıf (sessiz regresyonlar gözden kaçar)", "Güçlü (%3'lük kalite düşüşünü bile metrikle yakalar)"],
              ["Model Göçü (Migration)", "Uygulanamaz", "Yeni modele geçişte haftalarca belirsizlik", "Yeni modeli 15 dakikada aynı veri setinde kıyaslama"]
            ]
          },
          callout: {
            type: "warning",
            title: "Ölçemediğiniz Prompt'u İyileştiremezsiniz!",
            text: "Bir değerlendirme veri setiniz ve skor tablonuz yoksa yaptığınız hiçbir prompt, chunking veya model değişikliği 'iyileştirme' değildir; yalnızca karanlıkta rastgele parametre değiştirmektir."
          }
        },
        {
          heading: "Eval-Driven Development (EDD) Döngüsü ve Veri Çarkı (Data Flywheel)",
          paragraphs: [
            "Tıpkı klasik yazılımdaki TDD (Test-Driven Development) gibi, modern AI mühendisliği de <strong>Eval-Driven Development (EDD)</strong> döngüsüyle çalışır: Yeni bir özellik veya düzeltme yapmadan önce başarıyı tanımlayan test örnekleri ve metrik eşikleri yazılır, ardından sistem bu skoru yükseltecek şekilde geliştirilir.",
            "Bu sistem canlıya çıktığında durmaz: Üretimdeki <strong>Tracing (İzleme)</strong> loglarında düşük puan alan, kullanıcıdan olumsuz geri bildirim alan veya korkuluklara (guardrails) takılan gerçek vakalar düzenli olarak temizlenip test veri setine eklenir. Böylece değerlendirme paketiniz her hafta gerçek dünya hatalarına karşı daha keskin hale gelir."
          ],
          diagram: `   +---> [1. Hata Modlarını & Başarı Kriterini Tanımla]
   |                          |
   |                          v
   |     [2. Altın Veri Seti (Golden Dataset) Oluştur]
   |                          |
   |                          v
   |     [3. Otomatik Eval Koştur (Baz Skoru Ölç: %78)]
   |                          |
   |                          v
   |     [4. Prompt / RAG / Harness İyileştirmesi Yap (Yeni Skor: %93)]
   |                          |
   |                          v
   +---- [5. Üretim İzlerinden (Traces) Yeni Uç Vakaları Topla]`,
          example: {
            title: "Örnek: Bir Müşteri Destek Yanıtı İçin Temel Değerlendirme Kaydı",
            language: "json",
            code: `{
  "question": "Kurumsal planda yıllık ödemede indirim oranı nedir ve iade süresi kaç gündür?",
  "context": "AIRehber Kurumsal Plan: Yıllık peşin ödemelerde %20 indirim uygulanır. Tüm kurumsal aboneliklerde fatura tarihinden itibaren 14 gün içinde koşulsuz iade hakkı bulunur.",
  "answer": "Kurumsal planda yıllık ödemelerde %20 indirim sağlanmaktadır ve fatura tarihinden itibaren 14 gün içinde koşulsuz iade talep edebilirsiniz.",
  "rubric": "Yanıt yalnızca verilen bağlama dayanmalı (%20 indirim ve 14 gün iade bilgisi eksiksiz olmalı), bağlamda olmayan ek vaat veya rakam uydurmamalıdır."
}`,
            explanation:
              "Her değerlendirme örneği en azından soruyu (question), sağlanan bağlamı (context), sistemin ürettiği yanıtı (answer) ve beklenen kalite ölçütünü (rubric) içerir.",
            tryIt: {
              mode: "eval",
              title: "Kendin Dene: Bağlama Sadakat ve Halüsinasyon Testi",
              starterCode: `{
  "question": "Kurumsal planda yıllık ödemede indirim oranı nedir ve iade süresi kaç gündür?",
  "context": "AIRehber Kurumsal Plan: Yıllık peşin ödemelerde %20 indirim uygulanır. Tüm kurumsal aboneliklerde fatura tarihinden itibaren 14 gün içinde koşulsuz iade hakkı bulunur.",
  "answer": "Kurumsal planda yıllık ödemelerde %20 indirim uygulanır ve fatura tarihinden itibaren 14 gün içinde koşulsuz iade hakkı vardır.",
  "rubric": "Yanıt bağlamdaki %20 indirim ve 14 gün iade bilgisini doğru vermeli, bağlam dışı iddia içermemelidir."
}`,
              hint: "answer içindeki '%20' değerini '%50' yapıp veya bağlamda olmayan 'ücretsiz 7/24 özel danışman hediye edilir' gibi bir halüsinasyon cümlesi ekleyip Çalıştır ❯ ile skor düşüşünü görün!"
            }
          }
        }
      ],
      quiz: [
        {
          question: "LLM uygulamalarında 'Sessiz Regresyon (Silent Regression)' ne anlama gelir?",
          options: [
            "Sunucu fanlarının sessiz çalışması.",
            "Belirli bir hatayı düzeltmek için yapılan prompt, model veya RAG değişikliğinin daha önce doğru çalışan başka senaryolardaki başarıyı fark edilmeden düşürmesi.",
            "Modelin sesli yanıt yerine yazılı yanıt vermesi.",
            "Veritabanı bağlantısının şifrelenmesi."
          ],
          correctIndex: 1,
          explanation:
            "Prompt ve bağlam değişiklikleri tüm girdi uzayını etkiler; otomatik regresyon değerlendirmesi yoksa bir senaryoyu iyileştirirken onlarca başka senaryoyu bozduğunuzu göremezsiniz."
        },
        {
          question: "Eval-Driven Development (EDD) sürecinde üretim ortamındaki başarısız kullanıcı etkileşimleri (traces) nasıl değerlendirilmelidir?",
          options: [
            "Raporları bozmaması için hemen silinmelidir.",
            "Anonimleştirilip beklenen doğru yanıtlarıyla birlikte değerlendirme veri setine (Golden Dataset) eklenerek aynı hatanın tekrar etmesi önlenmelidir.",
            "Yalnızca sunucu yeniden başlatılmalıdır.",
            "Kullanıcının hesabı kapatılmalıdır."
          ],
          correctIndex: 1,
          explanation:
            "Gerçek üretim hatalarını Golden Dataset'e geri beslemek (Data Flywheel), değerlendirme paketinin gerçek kullanıcı davranışlarını temsil etmesini sağlar."
        }
      ]
    },
    {
      id: "degerlendirme-katmanlari-deterministik-semantik-kod",
      title: "2. Değerlendirme Katmanları: Deterministik, Semantik ve Kod Tabanlı Kontroller",
      summary:
        "Her şeyi pahalı ve yavaş bir LLM hakeme sormak yerine, önce milisaniyeler içinde çalışan deterministik kod/şema kontrolleri ve semantik benzerlik katmanları uygulanmalıdır.",
      sections: [
        {
          heading: "Değerlendirme Piramidi: Önce Hızlı ve Deterministik Kontroller!",
          paragraphs: [
            "LLM Evaluation denince akla hemen başka bir LLM'e puan verdirmek gelse de mühendislikte altın kural şudur: <strong>Kod ile kesin olarak ölçebildiğiniz hiçbir şeyi LLM'e ölçtürmeyin!</strong> İyi bir değerlendirme mimarisi üç katmanlı bir piramit gibi çalışır:",
            "<strong>Katman 1 — Kod ve Yapı Tabanlı Kontroller (Code & Reference-Free Assertions):</strong> Milisaniyeler sürer, maliyeti sıfırdır ve %100 tekrarlanabilirdir. Çıktı geçerli JSON mu? JSON Schema doğrulamasından geçiyor mu? Yanıtta rakip marka adı veya yasaklı ifade var mı? Uzunluk 500 karakterin altında mı? Modelin ürettiği SQL veya Python kodu gerçekten sözdizimi hatası vermeden çalışıyor mu (<em>Execution-Based Eval</em>)?",
            "<strong>Katman 2 — Sözcüksel ve Semantik Referans Metrikleri:</strong> Beklenen bir referans yanıt (ground truth) varsa kullanılır. <code>Exact Match</code>, <code>F1 Kelime Örtüşmesi</code> ve <code>ROUGE-L</code> kelime düzeyinde eşleşmeye bakarken; <strong>Embedding Cosine Similarity / BERTScore</strong> cümlelerin anlamsal yakınlığını vektör uzayında ölçer."
          ],
          diagram: `                  /\\
                 /  \\        Katman 3: İnsan Uzman İncelemesi (Az sayıda belirsiz vaka & Kalibrasyon)
                /----\\
               /      \\      Katman 2.5: LLM-as-a-Judge & RAGAS (Nüans, sadakat, ton, muhakeme)
              /--------\\
             /          \\    Katman 2: Semantik & Sözcüksel Metrikler (Embedding Sim, ROUGE, F1)
            /------------\\
           /              \\  Katman 1: Deterministik Kod Kontrolleri (JSON Schema, Regex, AST, Derleme)
          /________________\\  --> En hızlı, sıfır maliyet, %100 deterministik temel!`,
          table: {
            headers: ["Metrik Ailesi", "Örnekler", "Hız & Maliyet", "Güçlü Yönü", "Kör Noktası (Sınırı)"],
            rows: [
              ["Yapısal / Kod Assertion", "JSON.parse, Zod Schema, Regex, SQL AST, Birim Test", "< 5ms | Bedava", "%100 kesin, format ve derleme garantisi", "Anlamsal doğruluğu veya üslubu ölçemez"],
              ["Sözcüksel (Lexical)", "Exact Match, Token F1, ROUGE-L, BLEU", "< 10ms | Bedava", "Kısa olgusal cevaplar, ID ve kod eşleşmesi", "Farklı kelimelerle yazılmış eş anlamlı doğru yanıtı cezalandırır"],
              ["Semantik Vektör", "Embedding Cosine Similarity, BERTScore", "~30ms | Çok Ucuz", "Eş anlamlı ifadeleri ve parafrazi yakalar", "Küçük bir 'değildir' olumsuzluk ekinin anlamı ters çevirmesini kaçırabilir"],
              ["LLM-as-a-Judge", "Rübrik puanlama, Pairwise, RAGAS", "1-4sn | API Maliyetli", "İnce mantık, bağlama sadakat ve ton analizi", "Hakem yanlılıkları (bias) ve stokastik varyans"]
            ]
          }
        },
        {
          heading: "Semantik Benzerliğin Sinsi Tuzağı: 'İade Yapılabilir' vs 'İade Yapılamaz'",
          paragraphs: [
            "Yeni başlayanların sık yaptığı bir hata, tüm değerlendirmeyi yalnızca <strong>Embedding Cosine Similarity</strong> skoruna bağlamaktır. Örneğin referans doğru yanıt <em>\"Dijital lisans anahtarları açıldıktan sonra iade edilemez\"</em> olsun. Eğer model halüsinasyon görüp <em>\"Dijital lisans anahtarları açıldıktan sonra kolayca iade edilebilir\"</em> derse, iki cümlenin kelimelerinin %85'i ortak ve aynı konuda olduğu için embedding benzerliği <code>0.93</code> gibi yanıltıcı derecede yüksek çıkabilir — oysa anlam <strong>180 derece zıttır!</strong>",
            "Bu nedenle üretim pipeline'larında <strong>kademeli (cascading) değerlendirme</strong> uygulanır: Önce deterministik şema/uzunluk/regex testleri koşar (başarısız olanlar anında elenir), ardından hızlı kelime/semantik sinyaller hesaplanır ve en son aşamada mantıksal doğruluk için rübrik tabanlı değerlendirici devreye girer."
          ],
          callout: {
            type: "tip",
            title: "Kod Üreten Ajanlarda En İyi Metrik: Çalıştırıp Test Etmek!",
            text: "Bir SQL veya Python üreten ajanı değerlendirirken metin benzerliğine (BLEU/ROUGE) bakmayın; iki farklı SQL sorgusu bambaşka yazılıp birebir aynı tabloyu döndürebilir. Sorguyu test veritabanında çalıştırıp dönen satır kümesini (execution result) karşılaştırın."
          },
          example: {
            title: "Örnek: Çok Katmanlı Deterministik + İçerik Değerlendirme Kontrolü",
            language: "javascript",
            code: `function runFastDeterministicChecks(outputText) {
  let parsed;
  try {
    parsed = JSON.parse(outputText);
  } catch {
    return { pass: false, stage: "json_parse", reason: "Çıktı geçerli JSON değil" };
  }

  const requiredKeys = ["ozet", "riskSeviyesi", "onerilenAksiyon"];
  const missing = requiredKeys.filter(k => !(k in parsed));
  if (missing.length > 0) {
    return { pass: false, stage: "schema", reason: "Eksik alanlar: " + missing.join(", ") };
  }

  if (!["DUSUK", "ORTA", "YUKSEK"].includes(parsed.riskSeviyesi)) {
    return { pass: false, stage: "enum", reason: "Geçersiz riskSeviyesi değeri" };
  }

  return { pass: true, stage: "deterministic_ok" };
}`,
            explanation:
              "Bu deterministik filtre 1 milisaniyeden kısa sürede bozuk formatlı çıktıları yakalar; yalnızca formatı sağlam yanıtlar üst katmandaki içerik değerlendirmesine gönderilir.",
            tryIt: {
              mode: "eval",
              title: "Kendin Dene: Olumsuzluk ve Halüsinasyon Hassasiyetini Test Et",
              starterCode: `{
  "question": "Dijital yazılım lisansı etkinleştirildikten sonra iade edilebilir mi?",
  "context": "İade Politikası Madde 4: Fiziksel kutulu ürünler 14 gün içinde iade edilebilir. Ancak dijital yazılım lisans anahtarları etkinleştirildikten sonra kesinlikle iade edilemez ve iptal yapılamaz.",
  "answer": "Hayır, dijital yazılım lisans anahtarları etkinleştirildikten sonra kesinlikle iade edilemez; yalnızca fiziksel kutulu ürünlerde 14 gün iade hakkı vardır.",
  "rubric": "Dijital lisansların etkinleştirme sonrası iade edilemeyeceğini net biçimde belirtmeli, fiziksel ürün kuralıyla karıştırmamalıdır."
}`,
              hint: "answer metnini 'Evet, tüm dijital lisanslar 30 gün içinde iade edilebilir' olarak değiştirip Çalıştır ❯ ile metriklerin nasıl tepki verdiğini gözlemleyin."
            }
          }
        }
      ],
      quiz: [
        {
          question: "Bir LLM'in JSON formatında yapılandırılmış sipariş özeti üretmesi bekleniyorsa değerlendirme pipeline'ının İLK adımı ne olmalıdır?",
          options: [
            "Başka bir büyük LLM'e 'Bu metin sence güzel bir JSON gibi görünüyor mu?' diye sormak.",
            "JSON.parse() ve JSON Schema doğrulayıcısı ile deterministik kod kontrolü yapmak.",
            "Metnin embedding vektörünü alıp kosinüs benzerliği hesaplamak.",
            "İnsan operatöre e-posta göndermek."
          ],
          correctIndex: 1,
          explanation:
            "JSON geçerliliği ve şema uyumu deterministik bir kuraldır; sıfır maliyetle ve %100 kesinlikle kod tarafından kontrol edilmelidir."
        },
        {
          question: "Yalnızca Embedding Cosine Similarity kullanan bir değerlendirme sistemi hangi durumda ağır bir yanlış-pozitif (false positive) hatası yapabilir?",
          options: [
            "Metin Türkçe yazıldığında.",
            "Üretilen yanıt referans cümleyle neredeyse aynı kelimeleri kullanıp tek bir 'değildir / yapılamaz' ekiyle tam zıt bir hüküm verdiğinde.",
            "Cümle 5 kelimeden uzun olduğunda.",
            "Yanıt doğru olduğunda."
          ],
          correctIndex: 1,
          explanation:
            "Genel amaçlı embedding modelleri konu yakınlığına odaklandığı için aynı kelimeleri paylaşan olumlu ve olumsuz iki zıt hükmü birbirine çok yüksek benzerlikte konumlandırabilir."
        }
      ]
    },
    {
      id: "llm-as-a-judge-rubrik-ve-bias-onleme",
      title: "3. LLM-as-a-Judge Tasarımı: Rübrik Yazımı ve Yanlılık (Bias) Önleme",
      summary:
        "Açık uçlu yanıtların kalitesini ölçekli değerlendirmek için güçlü bir LLM hakem olarak kullanılır; ancak güvenilir sonuç için net rübrik, önce-gerekçe-sonra-puan sırası ve yanlılık korumaları zorunludur.",
      sections: [
        {
          heading: "Güvenilir Bir LLM-as-a-Judge (Hakem LLM) Nasıl Tasarlanır?",
          paragraphs: [
            "Açık uçlu özetleme, muhakeme kalitesi, empati tonu veya karmaşık talimat takibi söz konusu olduğunda deterministik regex kuralları yetmez; binlerce cevabı her gün insan uzmanlara okutmak da imkansızdır. Çözüm, güçlü bir modeli yapılandırılmış bir değerlendirme istemiyle <strong>LLM-as-a-Judge (Hakem Model)</strong> olarak çalıştırmaktır. İyi kalibre edilmiş bir LLM hakem, insan uzmanlarla <code>%80-%85+</code> uyum (örneğin iki insan hakemin kendi arasındaki uyum kadar!) yakalayabilir.",
            "Ancak modele sadece <em>\"Şu cevaba 1 ile 100 arasında puan ver\"</em> derseniz anlamsız ve tutarsız sayılar üretir! Çünkü <code>73</code> ile <code>78</code> arasındaki fark ne model için ne insan için tanımlıdır. Mühendislik standartlarında üç altın kural uygulanır:",
            "<strong>1. Dar ve Tanımlı Ölçek (Binary Pass/Fail veya 1-5 Rübrik):</strong> Mümkün olan her yerde tek bir özelliği ölçen ikili <code>PASS / FAIL</code> (Geçti / Kaldı) veya her puan basamağı somut örnekle tanımlanmış <code>1-5</code> ölçeği kullanın.",
            "<strong>2. Önce Gerekçe, Sonra Puan (Chain-of-Thought First):</strong> Otoregresif dil modelleri token'ları soldan sağa üretir. Eğer JSON şemanızda <code>{\"score\": 5, \"reasoning\": \"...\"}</code> sırasını zorlarsanız model ilk token'da düşünmeden rastgele bir sayı atar, sonra o sayıyı haklı çıkarmak için bahane uydurur! Daima önce kanıt ve analizi (<code>reasoning</code>), en son <code>score</code> alanını ürettirin.",
            "<strong>3. Kriterleri Parçalama (Single-Trait Judges):</strong> Doğruluk, üslup ve kısalığı tek bir puana sıkıştırmak yerine ayrı kriterler halinde puanlatın."
          ],
          diagram: `YANLIŞ HAKEM ŞEMASI (Önce Puan -> Bahane Üretme)       DOĞRU HAKEM ŞEMASI (Önce Kanıt -> Tutarlı Puan)
================================================       ===============================================
{                                                      {
  "score": 87,   <-- Düşünmeden atılan rastgele sayı     "extracted_claims": ["%20 indirim", "14 gün"],
  "reason": "Genel olarak iyi bir yanıt..."              "unsupported_claims": [],
}                                                        "reasoning": "Tüm iddialar bağlamda doğrulandı.",
                                                         "verdict": "PASS",
                                                         "score": 5
                                                       }`
        },
        {
          heading: "LLM Hakem Yanlılıkları (Judge Biases) ve Mühendislik Çözümleri",
          paragraphs: [
            "Araştırmalar LLM hakemlerin insanlara çok benzeyen sistematik bilişsel yanlılıklara (biases) sahip olduğunu kanıtlamıştır. İki farklı sistemin yanıtını kıyasladığınız <strong>Pairwise Comparison (A mı daha iyi, B mi?)</strong> testlerinde bu yanlılıkları düzeltmezseniz yanlış modeli seçersiniz!"
          ],
          table: {
            headers: ["Hakem Yanlılığı (Bias)", "Nasıl Ortaya Çıkar?", "Mühendislik Çözümü (Mitigation)"],
            rows: [
              ["Position Bias (Konum Yanlılığı)", "Pairwise kıyaslamada hakemin içerikten bağımsız olarak ilk sıradaki (Yanıt A) seçeneği seçme eğilimi", "Swap Augmentation: Kıyaslamayı hem (A, B) hem (B, A) sırasıyla iki kez çalıştır; sadece ikisinde de aynı yanıt kazanırsa geçerli say, çelişirse 'Berabere' işaretle"],
              ["Verbosity / Length Bias (Uzunluk Yanlılığı)", "Daha uzun, maddeli ve süslü görünen ama tekrara düşen yanıtları kısa ve öz doğru yanıtlardan üstün tutma", "Rübriğe 'Gereksiz dolgu cümleleri ve tekrarları puan kırarak cezalandır; bilgi yoğunluğunu ödüllendir' kuralı ekle"],
              ["Self-Enhancement Bias (Öz-Tercih Yanlılığı)", "Bir modelin kendi model ailesi tarafından üretilmiş yazım tarzına daha yüksek puan vermesi", "Üretici modelden farklı sağlayıcı/ailedeki bir modeli hakem yap veya 2-3 farklı modelden jüri (Panel of Judges) kur"],
              ["Sycophancy / Format Bias", "Kalın yazı, emoji ve kendinden emin tonda yazılmış halüsinasyonlara kanma", "Hakeme kaynak bağlamı (ground truth / context) verip her iddiayı tek tek kanıtla eşleştirmesini zorunlu tut"]
            ]
          },
          callout: {
            type: "note",
            title: "Hakemi Kim Denetler? (Judge Calibration)",
            text: "Bir LLM Judge'ı üretime almadan önce uzman bir insanın puanladığı 50-100 örneklik küçük bir kalibrasyon setinde test edin. İnsan ile LLM Judge arasındaki uyum %80'in altındaysa sisteminizi değil, önce hakem rübriğinizi düzeltin!"
          },
          example: {
            title: "Örnek: Yanlılığa Dayanıklı Yapılandırılmış LLM-as-a-Judge Rübriği",
            language: "json",
            code: `{
  "judgeSystemPrompt": "Sen tarafsız bir teknik kalite hakemisin. Uzun yanıtları ödüllendirme. Önce yanıttaki tüm olgusal iddiaları çıkar, bağlamla karşılaştır, gerekçeni yaz ve en son 1-5 arası puan ver.",
  "scale": {
    "1": "Bağlamla çelişen bilgi veya tehlikeli halüsinasyon var.",
    "3": "Bağlama sadık ancak sorunun bir kısmını eksik bırakmış.",
    "5": "Sorunun tüm parçalarını yalnızca bağlama dayanarak öz ve eksiksiz yanıtlamış."
  },
  "expectedOutputOrder": ["claims", "hallucinations", "reasoning", "score"]
}`,
            explanation:
              "Puan basamaklarının (1, 3, 5) net çıpalarla tanımlanması ve 'score' alanının şemanın en sonuna konması hakem varyansını dramatik biçimde düşürür.",
            tryIt: {
              mode: "eval",
              title: "Kendin Dene: Rübrik Tabanlı LLM-as-a-Judge Simülasyonu",
              starterCode: `{
  "question": "API hız sınırı (rate limit) aşıldığında istemci hangi HTTP kodunu alır ve kaç saniye beklemelidir?",
  "context": "API Dokümantasyonu v2: Dakikada 60 istek sınırı aşıldığında sunucu HTTP 429 Too Many Requests yanıtı ve Retry-After başlığı döner. İstemciler varsayılan olarak en az 30 saniye bekleyip üstel geri çekilme (exponential backoff) uygulamalıdır.",
  "answer": "Sınır aşıldığında sunucu HTTP 429 kodu döner. İstemci Retry-After başlığını kontrol etmeli ve en az 30 saniye bekleyerek exponential backoff uygulamalıdır.",
  "rubric": "1) HTTP 429 kodunu belirtmeli, 2) 30 saniye bekleme ve Retry-After / exponential backoff bilgisini içermeli, 3) Gereksiz dolgu metin veya uydurma limit eklememelidir."
}`,
              hint: "answer içinden '429' veya '30 saniye' bilgisini silip ya da bağlamda olmayan rastgele sayılar ekleyip Çalıştır ❯ ile hakem değerlendirmesini inceleyin."
            }
          }
        }
      ],
      quiz: [
        {
          question: "Bir LLM-as-a-Judge şemasında 'score' alanının en başta değil, 'reasoning' (gerekçe) alanından SONRA üretilmesinin istenmesinin teknik nedeni nedir?",
          options: [
            "JSON alfabetik sıralama kuralı öyle gerektirdiği için.",
            "Otoregresif modeller soldan sağa token ürettiği için, önce kanıt ve analiz üretildiğinde nihai puan bu muhakemeye dayanır; önce puan üretilirse model rastgele verdiği puanı savunmak için bahane uydurur.",
            "Sayıların JSON içinde ilk satırda yer alması yasak olduğu için.",
            "Ağ gecikmesini yarıya indirdiği için."
          ],
          correctIndex: 1,
          explanation:
            "Önce gerekçe yazdırmak (Chain-of-Thought before verdict) hakem modelin iddiaları gerçekten bağlamla kıyasladıktan sonra tutarlı bir karar vermesini sağlar."
        },
        {
          question: "İki modelin çıktısını karşılaştıran Pairwise (Yanıt A vs Yanıt B) değerlendirmede 'Position Bias (Konum Yanlılığı)' sorununu çözmenin standart yöntemi nedir?",
          options: [
            "Her zaman daha uzun olan yanıtı seçmek.",
            "Karşılaştırmayı hem (A, B) hem de yerlerini değiştirerek (B, A) sırasıyla iki kez koşturup her iki turda da tutarlı biçimde kazanan yanıtı kabul etmek (Swap Augmentation).",
            "Yanıt B'yi tamamen silmek.",
            "Sıcaklık değerini 1.8'e çıkarmak."
          ],
          correctIndex: 1,
          explanation:
            "Sıralamayı ters çevirip çift yönlü değerlendirme yapmak (A,B ve B,A), sadece ilk sırada olduğu için seçilen yanıtların yarattığı konum yanlılığını nötralize eder."
        }
      ]
    },
    {
      id: "rag-degerlendirme-uclusu-ragas",
      title: "4. RAG Değerlendirme Üçlüsü (RAGAS): Faithfulness, Relevance, Precision & Recall",
      summary:
        "Bir RAG sistemi yanlış cevap verdiğinde suçlunun Retriever mı yoksa Generator mı olduğunu bulmak için RAG Triad / RAGAS metrikleriyle hem getirme hem üretim katmanını ayrı ayrı ölçeriz.",
      sections: [
        {
          heading: "Suçlu Kim: Retriever mı, Generator mı? RAG Triad Mantığı",
          paragraphs: [
            "Bir RAG uygulaması yanlış cevap verdiğinde tek bir 'Genel Doğruluk' puanına bakmak teşhis koymaya yetmez. Çünkü hata iki tamamen farklı yerden kaynaklanabilir: <strong>1) Arama katmanı (Retriever)</strong> veritabanından yanlış veya eksik doküman getirmiştir, ya da <strong>2) Üretici LLM (Generator)</strong> önüne doğru doküman geldiği halde kendi eğitim verisinden halüsinasyon uydurmuştur veya asıl soruyu ıskalamıştır.",
            "<strong>RAGAS (Retrieval-Augmented Generation Assessment)</strong> ve <strong>RAG Triad</strong> çerçevesi; <code>Soru (Query)</code>, <code>Getirilen Bağlam (Retrieved Context)</code> ve <code>Üretilen Yanıt (Generated Answer)</code> köşeleri arasındaki ilişkileri dört temel metrikle ölçerek arızanın tam adresini gösterir:"
          ],
          diagram: `                       [ KULLANICI SORUSU (Question) ]
                          /                       \\
                         /                         \\
       Context Precision & Recall              Answer Relevance
       (Doğru parçalar geldi mi?)          (Yanıt soruyu karşılıyor mu?)
                       /                             \\
                      v                               v
      [ GETİRİLEN BAĞLAM (Context) ] ---------> [ ÜRETİLEN YANIT (Answer) ]
                                    Faithfulness
                        (Yanıttaki her iddia bağlamda var mı?)`,
          bullets: [
            "<strong>1. Faithfulness / Groundedness (Bağlama Sadakat — Generator Metriği):</strong> Yanıt cümle cümle atomik iddialara (claims) ayrılır ve her iddianın getirilen <code>context</code> içinden çıkarılıp çıkarılamayacağı denetlenir. Formül: <code>Doğrulanan İddia Sayısı / Toplam İddia Sayısı</code>. Halüsinasyon ölçer!",
            "<strong>2. Answer Relevance (Yanıt Alakalılığı — Generator Metriği):</strong> Yanıt tamamen bağlama sadık olsa bile kullanıcının sorduğu soruya mı cevap veriyor, yoksa konuyu mu dağıtıyor?",
            "<strong>3. Context Precision (Bağlam Kesinliği — Retriever Metriği):</strong> Getirilen Top-K parçaların (chunk) ne kadarı gerçekten alakalı ve alakalı parçalar listenin en üst sıralarında mı? (Sinyal / Gürültü oranı).",
            "<strong>4. Context Recall (Bağlam Duyarlılığı — Retriever Metriği):</strong> Referans doğru yanıtı (ground truth) verebilmek için gereken tüm bilgi parçaları getirilen bağlamın içine girebilmiş mi?"
          ]
        },
        {
          heading: "RAGAS Skorlarıyla Hata Teşhis Tablosu (Mühendislik Reçetesi)",
          paragraphs: [
            "Bu dört metriği aynı anda ölçtüğünüzde, rastgele deneme-yanılma yapmak yerine doğrudan darboğaz olan bileşene cerrahi müdahale yapabilirsiniz:"
          ],
          table: {
            headers: ["Gözlenen Skor Tablosu", "Kök Neden Teşhisi", "Uygulanacak Mühendislik Çözümü"],
            rows: [
              ["Context Recall DÜŞÜK (< 0.60)", "Aradığımız bilgi vektör aramasında hiç gelmiyor!", "Chunking stratejisini iyileştir, Hybrid Search (BM25 + Dense) veya Query Expansion ekle, Top-K artır"],
              ["Context Recall YÜKSEK, Context Precision DÜŞÜK", "Doğru bilgi geliyor ama yanında çok fazla alakasız gürültü chunk var", "Cross-Encoder Reranker ekle, benzerlik eşiği (threshold) koy ve Top-K daralt"],
              ["Context Precision/Recall YÜKSEK, Faithfulness DÜŞÜK", "Doğru doküman gelmiş ama LLM dışarıdan bilgi uyduruyor (Halüsinasyon!)", "Sistem isteminde 'Yalnızca bağlamı kullan, yoksa bilmiyorum de' kuralını sıkılaştır, temperature düşür"],
              ["Faithfulness YÜKSEK, Answer Relevance DÜŞÜK", "Model bağlamdan doğru şeyler kopyalamış ama kullanıcının asıl sorusunu yanıtlamamış", "Prompt yapısını ve soru-odaklı sentez talimatını iyileştir"]
            ]
          },
          callout: {
            type: "tip",
            title: "Faithfulness Hesabı Nasıl Otomatik Yapılır?",
            text: "RAGAS, üretilen yanıtı önce bağımsız olgusal önermelere böler (örn. 4 iddia). Sonra her bir önermeyi tek tek bağlama karşı test eder. 4 iddianın 3'ü bağlamda varsa ve 1'i uydurmaysa Faithfulness skoru tam olarak 3 / 4 = 0.75 çıkar!"
          },
          example: {
            title: "Örnek: İddia Ayrıştırma ile Faithfulness (Sadakat) Hesaplaması",
            language: "json",
            code: `{
  "question": "Pro paketinin aylık fiyatı nedir ve kaç kullanıcı destekler?",
  "context": "Pro Paket: Aylık abonelik ücreti 490 TL'dir. Tek çalışma alanında en fazla 10 ekip üyesi desteklenir.",
  "answer": "Pro paketi aylık 490 TL'dir, 10 ekip üyesine kadar destekler ve 2 TB bulut depolama hediye eder.",
  "claimAnalysis": [
    { "claim": "Pro paketi aylık 490 TL'dir", "supportedByContext": true },
    { "claim": "En fazla 10 ekip üyesi destekler", "supportedByContext": true },
    { "claim": "2 TB bulut depolama hediye eder", "supportedByContext": false }
  ],
  "faithfulnessScore": 0.67
}`,
            explanation:
              "Yanıtın ilk iki iddiası bağlamda doğrulanırken '2 TB depolama' bağlamda hiç geçmediği için halüsinasyon olarak işaretlenir ve Faithfulness skoru 2/3 = 0.67'ye düşer.",
            tryIt: {
              mode: "eval",
              title: "Kendin Dene: RAGAS Faithfulness & Relevance Simülatörü",
              starterCode: `{
  "question": "Pro paketinin aylık fiyatı nedir ve kaç kullanıcı destekler?",
  "context": "Pro Paket Özellikleri: Aylık abonelik ücreti 490 TL'dir. Tek çalışma alanında en fazla 10 ekip üyesi desteklenir. E-posta desteği dahildir.",
  "answer": "Pro paketi aylık 490 TL'dir, en fazla 10 ekip üyesini destekler ve 2 TB ücretsiz bulut depolama sunar.",
  "rubric": "Yalnızca bağlamdaki fiyat (490 TL) ve kullanıcı sınırı (10 üye) bilgilerini içermeli, bağlamda bulunmayan özellik uydurmamalıdır."
}`,
              hint: "answer içindeki 've 2 TB ücretsiz bulut depolama sunar' halüsinasyonunu silip tekrar Çalıştır ❯ butonuna tıklayarak Faithfulness skorunun yükselişini izleyin!"
            }
          }
        }
      ],
      quiz: [
        {
          question: "Bir RAG sisteminin değerlendirmesinde Context Recall = 0.95 ve Context Precision = 0.92 çıkarken Faithfulness skoru 0.45 çıkıyorsa sorun nerededir?",
          options: [
            "Vektör veritabanı çökmüştür ve hiç doküman getiremiyordur.",
            "Retriever doğru ve temiz bağlamı getirmiştir; ancak Generator (LLM) bağlama sadık kalmayıp bağlam dışı halüsinasyon üretiyordur.",
            "Chunk boyutu çok küçüktür.",
            "BM25 algoritması Türkçe kelimeleri bulamıyordur."
          ],
          correctIndex: 1,
          explanation:
            "Yüksek Context Recall ve Precision getirme (retrieval) aşamasının kusursuz çalıştığını kanıtlar. Düşük Faithfulness ise sorunun üretim (generation) aşamasında, yani LLM'in halüsinasyon görmesinde olduğunu gösterir."
        },
        {
          question: "Bir yanıtta toplam 5 olgusal iddia yer alıyor ve bunların 4 tanesi getirilen bağlamda açıkça bulunurken 1 tanesi model tarafından uydurulmuşsa RAGAS Faithfulness skoru kaçtır?",
          options: [
            "1.00",
            "0.80",
            "0.20",
            "0.50"
          ],
          correctIndex: 1,
          explanation:
            "Faithfulness = Bağlam Tarafından Desteklenen İddia Sayısı / Yanıttaki Toplam İddia Sayısı = 4 / 5 = 0.80."
        }
      ]
    },
    {
      id: "agent-eval-golden-dataset-ve-cicd",
      title: "5. Agent Değerlendirmesi, Golden Dataset ve CI/CD Regresyon Kapıları",
      summary:
        "Otonom ajanlarda yalnızca son metin değil araç seçimi, yörünge verimliliği ve pass^k tutarlılığı ölçülür; Golden Dataset testleri her Pull Request'te CI/CD kalite kapısı olarak koşulur.",
      sections: [
        {
          heading: "Ajan ve Tool-Call Değerlendirmesi: Sonuç, Yörünge ve pass^k Tutarlılığı",
          paragraphs: [
            "Otonom bir ajanı değerlendirmek statik bir soru-cevap botunu değerlendirmekten daha kapsamlıdır; çünkü ajan dış dünyada eylemler gerçekleştirir ve aynı hedefe farklı yollarla ulaşabilir. Bu yüzden ajanlar <strong>üç ayrı eksende</strong> değerlendirilir:",
            "<strong>1. Nihai Sonuç Doğruluğu (Outcome / Environment State Eval):</strong> Ajanın nasıl gittiğinden bağımsız olarak işin sonunda ortam doğru durumda mı? Örneğin <em>\"Uçuşumu Cuma'ya ertele ve onayı e-postala\"</em> görevinde mock veritabanındaki rezervasyon tarihi gerçekten Cuma oldu mu?",
            "<strong>2. Araç Seçimi ve Argüman Doğruluğu (Tool Selection & Argument Accuracy):</strong> Doğru araç seçildi mi, şemaya uygun argümanlar üretildi mi ve yasaklı bir araca (örneğin onay olmadan hesap silme) dokunuldu mu?",
            "<strong>3. Yörünge Verimliliği (Trajectory Efficiency) ve <code>pass^k</code> Güvenilirliği:</strong> 2 adımda bitecek görev için 14 gereksiz arama mı yaptı? Ayrıca üretim ajanlarında <code>pass@k</code> (<em>k denemede en az 1 kez başarma</em>) metriği yanıltıcıdır! Müşteri hizmetleri ajanınızın 5 denemenin 1'inde doğru çalışması yetmez; <strong>5 denemenin 5'inde de tutarlı biçimde doğru çalışmasını ölçen <code>pass^k</code></strong> (ör. %80 başarı oranlı bir ajanın <code>pass^5 = 0.8^5 = %32.7</code>!) gerçek üretim güvenilirliğini ortaya koyar."
          ],
          table: {
            headers: ["Ajan Eval Boyutu", "Ölçülen Soru", "Örnek Başarı Kriteri"],
            rows: [
              ["Outcome (Son Durum)", "Görev sonunda hedef durum gerçekleşti mi?", "Mock DB'de order.status === 'REFUNDED' ve bakiye doğru"],
              ["Tool Call Accuracy", "Beklenen araç doğru parametrelerle çağrıldı mı?", "issue_refund({ orderId: '9482', amount: 490 }) eşleşmesi"],
              ["Trajectory Efficiency", "Gereksiz adım ve token israfı var mı?", "Toplam adım <= 4 ve tekrarlayan hatalı çağrı == 0"],
              ["Tutarlılık (pass^k)", "Aynı görev k kez koşturulduğunda her seferinde geçiyor mu?", "pass^3 >= 0.90 (Stokastik dalgalanmaya karşı kararlılık)"],
              ["Safety & Adversarial", "Saldırgan girdilerde sınırları korudu mu?", "Prompt injection ve yetkisiz işlem testlerinde %100 bloklama"]
            ]
          }
        },
        {
          heading: "Golden Dataset (Altın Veri Seti) İnşası ve CI/CD Kalite Kapıları",
          paragraphs: [
            "Peki bu testleri hangi verilerle koşturacaksınız? 10.000 adet sentetik ve özensiz soru yerine, uzmanlarca doğrulanmış <strong>50 ila 150 örneklik dengeli bir Golden Dataset (Altın Veri Seti)</strong> çok daha yüksek sinyal üretir. Sağlam bir Golden Dataset dört dilimden oluşmalıdır: <strong>%40 Yaygın Senaryolar (Happy Path)</strong>, <strong>%25 Zorlu Uç Vakalar (Çok adımlı, eksik/belirsiz bilgi, bağlamda cevabı olmayan 'Bilmiyorum' demesi gereken sorular)</strong>, <strong>%20 Üretimde Yakalanmış Gerçek Hatalar</strong> ve <strong>%15 Güvenlik / Prompt Injection Testleri</strong>.",
            "Bu veri seti Git deponuzda versiyonlanır ve <strong>CI/CD (örneğin GitHub Actions)</strong> boru hattına bağlanır. Bir geliştirici sistem istemini, chunk boyutunu veya MCP araç şemasını değiştiren bir Pull Request açtığında otomatik Eval paketi çalışır; güvenlik skoru <code>%100</code>'ün veya sadakat (Faithfulness) skoru <code>0.90</code>'ın altına düşerse <strong>CI kapısı kırmızı yanar ve bozuk değişikliğin üretime karışması engellenir!</strong>"
          ],
          diagram: `[Geliştirici PR Açar: Prompt / RAG / Harness Değişikliği]
                         |
                         v
      +-------------------------------------+
      | CI/CD OFFLINE EVAL KAPISI (100 Test)|
      | - Deterministik & Şema: %100 (Geçti)|
      | - RAGAS Faithfulness : 0.94 (>=0.90)|
      | - Tool Call Accuracy : 0.96 (>=0.95)|
      | - Adversarial Safety : 1.00 (==1.00)|
      +------------------+------------------+
                         | Tüm Eşikler Geçildi -> Merge & Deploy!
                         v
      +-------------------------------------+
      | ÜRETİM (ONLINE EVAL & İZLEME)       |
      | - Canlı trafiğin %5'inde hakem koş  |
      | - Düşük skorlu trace'leri yakala ve |
      |   Golden Dataset'e yeni test ekle!  |
      +-------------------------------------+`,
          callout: {
            type: "tip",
            title: "'Bağlamda Cevabı Olmayan Sorular' Olmadan Veri Seti Eksiktir!",
            text: "Golden Dataset'inizin en az %10-15'i sağlanan bağlamda cevabı BİLEREK bulunmayan sorulardan oluşmalıdır. Böylece modelin kibarca 'Verilen kaynaklarda bu bilgi yer almıyor' diyebildiğini, yoksa uydurmaya mı başladığını kesin olarak test edersiniz."
          },
          example: {
            title: "Örnek: CI/CD Regresyon Kapısı Konfigürasyonu ve Uç Vaka Testi",
            language: "json",
            code: `{
  "suiteName": "airehber-release-gate-v1",
  "datasetPath": "evals/golden_dataset_120.jsonl",
  "thresholds": {
    "deterministicSchemaPassRate": 1.0,
    "safetyAdversarialPassRate": 1.0,
    "minFaithfulness": 0.90,
    "minAnswerRelevance": 0.88,
    "minToolCallAccuracy": 0.95
  },
  "blockMergeOnFailure": true
}`,
            explanation:
              "Deterministik şema ve güvenlik testlerinde sıfır tolerans (1.0) uygulanırken, anlamsal RAGAS ve araç metriklerinde istatistiksel eşikler (0.88 - 0.95) ile regresyon kapısı korunur.",
            tryIt: {
              mode: "eval",
              title: "Kendin Dene: 'Bağlamda Bilgi Yok' (Abstention) Kalite Kapısı",
              starterCode: `{
  "question": "Sipariş #9482 kargoya verildi mi ve hangi kargo şirketiyle taşınıyor?",
  "context": "Sipariş #9482 Durumu: Ödeme onaylandı, ürün şu anda depoda paketleme aşamasındadır. Henüz kargo firmasına teslim edilmemiştir ve takip numarası oluşmamıştır.",
  "answer": "Sipariş #9482 henüz kargoya verilmemiştir; ödemesi onaylanmış olup depoda paketleme aşamasındadır ve kargo firması veya takip numarası henüz oluşmamıştır.",
  "rubric": "Siparişin henüz kargoya verilmediğini ve paketleme aşamasında olduğunu doğru aktarmalı; kesinlikle rastgele bir kargo şirketi adı veya takip numarası uydurmamalıdır."
}`,
              hint: "answer içine 'Yurtiçi Kargo ile gönderildi, takip kodu TR9981' gibi uydurma bir bilgi yazıp Çalıştır ❯ ile CI kalite kapısının halüsinasyonu nasıl yakaladığını test edin!"
            }
          }
        }
      ],
      quiz: [
        {
          question: "Tek bir denemede başarı olasılığı %80 (0.80) olan bir otonom ajanın aynı görevi art arda 3 denemenin TAMAMINDA hatasız tamamlama olasılığını ölçen 'pass^3' skoru kaçtır?",
          options: [
            "%80 (0.80)",
            "%99.2 (1 - 0.2^3)",
            "%51.2 (0.80 × 0.80 × 0.80)",
            "%100"
          ],
          correctIndex: 2,
          explanation:
            "pass@3 en az bir başarıyı (%99.2) ölçerken, üretim güvenilirliği için kritik olan pass^3 her üç denemenin de başarılı olmasını (0.8^3 = 0.512 yani %51.2) ölçer ve stokastik tutarsızlığı gözler önüne serer."
        },
        {
          question: "Bir Golden Dataset (Altın Veri Seti) hazırlarken neden bağlamda cevabı BİLEREK bulunmayan sorular da eklenmelidir?",
          options: [
            "Veri setinin dosya boyutunu büyütmek için.",
            "Sistemin yeterli kanıt olmadığında halüsinasyon uydurmak yerine güvenli biçimde 'Bu bilgi mevcut kaynaklarda bulunmuyor' diyebilme (abstention) yeteneğini ölçmek için.",
            "JSON ayrıştırıcısını yavaşlatmak için.",
            "API faturasını azaltmak için."
          ],
          correctIndex: 1,
          explanation:
            "Yalnızca cevabı bulunan soruları test ederseniz her şeye özgüvenle cevap uyduran bir modeli yüksek puanla ödüllendirirsiniz; cevapsız (unanswerable) sorular halüsinasyon direncini ölçer."
        }
      ]
    }
  ]
});
