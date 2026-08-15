# Galgotias Student Council (GSC) ERP Portal (v2.0)
**Official Student Registration & Club Management Portal**  
*Galgotias University • Academic Session 2026-2027*

---

## Core System Highlights

### 1. Dynamic Form Builder & Portal Customizer (`/admin/customizer`)
- **Zero Code Re-Deployment**: Core Admin can add custom form questions (Text, Select, Number, Textarea, Phone), change public headlines, banner announcements, and degree program lists directly from the admin panel.
- **Admin Feature Lock Matrix**: Core Admin can lock or grant permissions to Club Heads (Allow Head Edit, Allow Head Delete, Allow Spot Add).

### 2. Full Student Management & CRUD
- **Edit Student Details**: Core Admin and Club Heads (for their assigned club) can edit any registered student's academic and contact details.
- **Multi-Select Bulk Delete**: Checkbox selection for multiple rows with 1-click bulk removal.
- **Manual Spot Onboarding**: Onboard walk-in and offline student registrations directly from the ERP.

### 3. High-Speed & Satisfying Public Portal (`/register`)
- Clean, fast, single-page registration experience with live dynamic field rendering, instant 1-click submit, and immediate printable confirmation slip (`GSC-2026-XXXXXX`).

### 4. Core Admin & Club Head Security
- **Strict Club Isolation**: Club Heads can only access data belonging to their assigned society.
- **Razorpay Architecture Ready**: Server-side HMAC SHA256 signature verification and webhook ledger.

---

## Initial Core Admin Credentials

- **Username**: `admin`
- **Password**: `Admin@GSC2026#Secure`
- **Role**: `CORE_ADMIN`
- **Access URL**: `/login`

---

## Quick Start Command

```bash
cd C:\Users\singh\.gemini\antigravity\scratch\galgotias-erp
npm run dev
```
Open **`http://localhost:3000`** in your browser.
