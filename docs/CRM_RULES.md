# Relatify CRM - RULES (AI Agent Build Contract)

Bu dosya, AI agent’ın CRM projesini geliştirirken uyması gereken zorunlu kuralları tanımlar.

## 1) Product Scope Rules

1. Öncelik sırası:
- Lead yönetimi
- Deal pipeline
- Follow-up disiplini
- Reporting

2. MVP dışında kalan kapsamlar varsayılan olarak eklenmez.
3. Yeni özellik eklemeden önce şu kontrol yapılır:
- “Günlük satış operasyonunda doğrudan değer üretiyor mu?”

## 2) UX Rules

1. Her ekran birincil aksiyonu ilk bakışta göstermelidir.
2. Formlar minimum zorunlu alanla başlamalıdır.
3. Her ana ekranda “next action” sinyali olmalıdır:
- overdue task
- no recent activity
- unassigned owner
4. Boş durumlar aksiyon odaklı olmalıdır.
5. Modal karmaşıklığı sınırlandırılmalıdır:
- section bazlı sade düzen
- gereksiz sekme ve derin hiyerarşi yok

## 3) Architecture Rules

1. Multi-tenant zorunlu:
- Her iş tablosunda `company_id` bulunmalı.
2. DB erişimi query katmanı üzerinden yapılmalı.
3. Entity bazlı query modül ayrımı zorunlu:
- `queries/crm/leads`
- `queries/crm/accounts`
- `queries/crm/contacts`
- `queries/crm/deals`
- `queries/crm/activities`
4. İş mantığı UI içine dağılmamalı; servis/query katmanında tutulmalı.

## 3.1 Stack Compliance Rules

1. Aşağıdaki teknoloji setinden sapma kullanıcı onayı olmadan yapılamaz:
- Next.js (App Router), React, TypeScript
- Tailwind CSS + Radix UI + lucide-react
- Supabase (Auth, DB, RLS)
- Zustand
- dnd-kit
- Recharts
- date-fns/date-fns-tz
- sonner
2. Yeni paket eklemeden önce gerekçe belirtilmeli:
- hangi problemi çözüyor
- mevcut stack ile neden çözülemiyor
3. Aynı işi yapan ikinci paket eklenmez (ör. ikinci toast veya ikinci state lib).

## 4) Database & Security Rules

1. Tüm CRM tablolarında RLS aktif olmalı.
2. SELECT/INSERT/UPDATE/DELETE policy’leri company üyeliği ile sınırlandırılmalı.
3. Role kontrolü:
- admin/member ayrımı hem policy hem uygulama katmanında doğrulanmalı.
4. PII güvenliği:
- hassas veriler debug log’a ham biçimde yazılmamalı.

## 5) Code Quality Rules

1. TypeScript strict uyumu zorunlu.
2. `any` kullanımından kaçınılmalı; zorunluysa kısa gerekçe yorumuyla kullanılmalı.
3. 300+ satırı aşan UI dosyaları alt bileşenlere bölünmeli.
4. Her feature’da aşağıdakiler birlikte tamamlanmalı:
- migration
- type güncellemesi
- query fonksiyonları
- UI entegrasyonu
- hata/loading/empty state

## 6) i18n Rules

1. Desteklenen diller:
- `en`, `tr`, `de`, `es`
2. Yeni metin anahtarı 4 dile de eklenmeden iş tamamlanmış sayılmaz.
3. Hard-coded UI metin kullanımı yasak (debug dışında).

## 7) Notification & Activity Rules

1. Kritik aksiyonlar activity log üretmelidir:
- lead converted
- deal stage changed
- deal won/lost
- activity completed
2. Notification spam’i engellenmelidir:
- yalnızca ilgili kullanıcılar bilgilendirilmeli.
3. Notification metadata zorunlu alanları:
- `related_type`
- `related_id`
- `company_id`

## 8) Reporting Rules

1. MVP rapor seti:
- pipeline by stage
- owner performance
- won/lost trend
2. Rapor sorgularında pagination veya aggregate kullanılmalı.
3. Dashboard KPI’larında veri zaman damgası gösterilmeli (`as of`).

## 9) Performance Rules

1. Liste ekranlarında sayfalama zorunlu.
2. Geniş veri çekimleri sınırlandırılmalı (limit/range).
3. Ağır bileşenlerde gereksiz re-render engellenmeli.
4. Drag-drop ve filtreleme etkileşimlerinde 60fps hedeflenmeli.

## 10) Delivery Rules

1. Her büyük iş sonrası:
- `build`
- `type-check`
- kritik akış smoke test
çalıştırılmalı.
2. Build geçmeden task tamamlandı olarak raporlanmamalı.
3. Değişen dosyalar ve davranış farkı kullanıcıya net raporlanmalı.

## 11) Non-Goals for MVP

1. Gelişmiş forecasting motoru
2. Full marketing automation
3. CPQ/quotation suite
4. Çok karmaşık workflow engine

---

## Agent Checklist (Per Task)

1. Scope kontrolü (MVP dışı mı?)
2. Data model + RLS etkisi
3. Query katmanı güncellemesi
4. i18n (4 dil) güncellemesi
5. Build ve smoke doğrulaması
6. Değişiklik özeti + risk notları
