# Relatify CRM - Product Requirements Document (PRD)

## 1) Product Overview

### Product Name
- `Relatify CRM`

### Vision
- KOBI ve küçük/orta satış ekipleri için sade, hızlı ve günlük kullanıma uygun bir CRM oluşturmak.
- Satış fırsatlarının kaçmasını engelleyen, takip disiplini yüksek bir operasyon aracı sunmak.

### Product Promise
- Hızlı veri girişi
- Net pipeline görünürlüğü
- Güçlü follow-up yönetimi
- Düşük öğrenme maliyeti

---

## 2) Business Objectives

1. Fırsatların takip edilmeden kaybolmasını azaltmak.
2. Lead’den satışa dönüşümü artırmak.
3. Satış tahmin doğruluğunu iyileştirmek.
4. Ekip içinde müşteri bilgisini merkezileştirmek.

### Primary KPIs
- Lead -> Opportunity dönüşüm oranı
- Opportunity -> Won dönüşüm oranı
- Overdue follow-up oranı
- Ortalama satış döngü süresi (days to close)
- Haftalık aktif kullanıcı oranı (WAU/MAU)

---

## 3) Target Users

### Primary Users
- Founder-led sales yapan ekipler
- 2-20 kişilik satış ekipleri
- Ajans ve hizmet şirketlerinin satış operasyonu

### Secondary Users
- Sales manager
- Customer success handover yapan ekip üyeleri

---

## 3.1 Technical Stack Standard (Required)

Bu proje için öneri değil, uygulanacak standart stack:

1. `Frontend Framework`
- Next.js 15+ (App Router)
- React 19+
- TypeScript 5+ (strict mode)

2. `UI & Styling`
- Tailwind CSS 4
- Radix UI primitives:
  - `@radix-ui/react-dialog`
  - `@radix-ui/react-select`
  - `@radix-ui/react-popover`
  - `@radix-ui/react-dropdown-menu`
  - `@radix-ui/react-tabs` (yalnızca gerçekten gerekliyse)
  - `@radix-ui/react-alert-dialog`
- Icon set: `lucide-react`
- Toast: `sonner`

3. `Backend & DB`
- Supabase (PostgreSQL + Auth + RLS)
- `@supabase/supabase-js`
- `@supabase/ssr`

4. `State & Data`
- Zustand (client state)
- Query katmanı: feature-based custom service modules

5. `Data Visualization`
- Recharts

6. `Date Utilities`
- date-fns
- date-fns-tz

7. `DnD`
- `@dnd-kit/core`
- `@dnd-kit/sortable`
- `@dnd-kit/utilities`

8. `Quality & Tooling`
- ESLint + TypeScript checks
- Build gate: `next build` zorunlu

9. `i18n`
- JSON dictionary tabanlı yapı (`en`, `tr`, `de`, `es`)

---

## 4) Scope Definition

## 4.1 MVP Scope (Must Have)

1. `Leads`
- Lead oluşturma/düzenleme
- Lead source, status, owner
- Lead convert akışı

2. `Accounts (Companies)`
- Şirket kaydı
- Domain, sektör, segment, lokasyon
- Account owner

3. `Contacts`
- Contact bilgileri (isim, email, telefon, title)
- Account ilişkisi

4. `Deals`
- Deal oluşturma/düzenleme
- Value, currency, expected close date, owner
- Stage yönetimi

5. `Pipeline`
- Çoklu pipeline desteği
- Stage bazlı kanban görünümü
- Drag-drop stage geçişi

6. `Activities`
- Call / email / meeting / follow-up task
- Due date, completed state
- Deal/Contact/Account ile ilişki

7. `Notes + Timeline`
- Varlık bazlı notlar
- Tüm kritik aksiyonları zaman akışında gösterme

8. `Basic Reporting`
- Stage bazlı pipeline değeri
- Won/Lost analizi
- Owner bazlı performans

9. `Auth & Multi-tenant`
- Company bazlı tenant model
- Admin/member rol modeli

## 4.2 V1 Scope (Should Have)

- CSV import/export
- Saved filters/views
- Duplicate detection + merge
- Basit otomasyon kuralı (ör. stage değişince follow-up oluştur)

## 4.3 Later Scope (Could Have)

- Forecasting
- Advanced automation engine
- İletişim entegrasyonları (mail/calendar/telephony)
- Quotation/proposal modülü

---

## 5) Functional Requirements

## 5.1 Core Entities

### Lead
- Fields:
  - `name`, `company_name`, `email`, `phone`
  - `source`, `status`, `owner_id`
- Actions:
  - create / update / archive
  - convert -> account + contact + deal

### Account
- Fields:
  - `name`, `domain`, `industry`, `segment`, `country`, `owner_id`
- Relations:
  - has many contacts
  - has many deals
  - has many activities

### Contact
- Fields:
  - `full_name`, `email`, `phone`, `title`, `account_id`, `owner_id`
- Actions:
  - primary contact belirleme
  - activity bağlantısı

### Deal
- Fields:
  - `title`, `account_id`, `value`, `currency`
  - `pipeline_id`, `stage_id`
  - `owner_id`, `expected_close_date`, `probability`
- Actions:
  - stage move
  - mark won/lost + reason

### Activity
- Types:
  - `call`, `email`, `meeting`, `task`, `note`
- Fields:
  - `due_at`, `completed_at`, `assigned_to`, `related_type`, `related_id`

## 5.2 Pipeline Behavior

1. Stage sırası yönetilebilir olmalı.
2. Drag-drop stage değişimi desteklenmeli.
3. Stage değişimi timeline event üretmeli.
4. Won/Lost terminal stage olmalı.

## 5.3 Filtering & Views

1. Global arama: lead/account/contact/deal.
2. Pipeline filtreleri:
- owner
- stage
- value range
- expected close date
3. Hazır görünümler:
- My deals
- Overdue tasks
- No activity in last X days

## 5.4 Notifications

1. Assignment notification
2. Due/overdue activity notification
3. Mention notification (yorum/not mentionları)

---

## 6) Non-Functional Requirements

1. `Performance`
- Tüm liste ekranlarında pagination zorunlu.
- Ağır raporlar aggregate sorgu ile çalışmalı.

2. `Reliability`
- Kritik aksiyonlarda optimistic UI + rollback.
- Kritik alan değişikliklerinde activity/audit kaydı.

3. `Security`
- Company isolation zorunlu.
- Yetki kontrolleri hem RLS hem servis katmanında uygulanmalı.

4. `Localization`
- Diller: `en`, `tr`, `de`, `es`.

5. `Accessibility`
- Klavye navigasyonu
- Label/aria standartları
- Kontrast ve odak görünürlüğü

---

## 7) UX Principles

1. Her ana ekranda birincil aksiyon görünür olmalı.
2. Veri girişinde minimum zorunlu alan olmalı.
3. Kullanıcıya “next best action” net gösterilmeli.
4. Boş durum ekranları aksiyona yönlendirmeli.
5. Mobilde tek kolon, desktop’ta kontrollü çok kolon.

---

## 8) Information Architecture

- `/dashboard`
- `/leads`
- `/accounts`
- `/contacts`
- `/deals`
- `/pipeline`
- `/activities`
- `/reports`
- `/settings/company`

---

## 9) Data Model (High-level)

- `companies`
- `company_members`
- `profiles`
- `crm_leads`
- `crm_accounts`
- `crm_contacts`
- `crm_pipelines`
- `crm_pipeline_stages`
- `crm_deals`
- `crm_deal_contacts`
- `crm_activities`
- `crm_notes`
- `crm_activity_logs`

### Data Constraints
- Her tabloda `company_id` zorunlu.
- `crm_deals.stage_id` sadece aynı company’ye ait stage olabilir.
- Won/Lost stage’leri terminal olmalı.

---

## 10) Service Boundaries

- Query modülleri entity bazlı:
  - `queries/crm/leads`
  - `queries/crm/accounts`
  - `queries/crm/contacts`
  - `queries/crm/deals`
  - `queries/crm/activities`
  - `queries/crm/reports`
- API route’lar yalnızca integration, import ve automation gibi server-only işlerde kullanılmalı.

---

## 11) Rollout Plan

## Phase 1 (MVP Core)
- Leads + Accounts + Contacts
- Deals + Pipeline
- Activities + Timeline
- Basic Reports

## Phase 2 (Operational Features)
- Import/Export
- Duplicate merge
- Saved views
- Basic automation

## Phase 3 (Scale & Intelligence)
- Forecasting
- Integrations
- Advanced analytics

---

## 12) Risks & Mitigations

1. `Scope bloat`
- Mitigation: MVP sınırlarına sıkı bağlı kal.

2. `Data quality problems`
- Mitigation: duplicate warning + merge flow.

3. `Low adoption`
- Mitigation: dashboard’da overdue/next action odaklı UX.

4. `Performance regressions`
- Mitigation: pagination + query budget + profiling.

---

## 13) Definition of Done (MVP)

1. Lead, account, contact, deal, activity CRUD production-ready.
2. Pipeline drag-drop ve stage transition logging stabil.
3. Overdue follow-up görünürlüğü mevcut.
4. 4 dilde i18n tamam.
5. RLS ve yetki kontrolleri doğrulanmış.
6. Build, type-check ve temel smoke testler başarılı.
