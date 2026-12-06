<div align="center">

<img src="./public/logo.svg" alt="شعار OmniTools" width="88" />

# OmniTools

### كل ما تحتاجه. في مكان واحد بسيط.

[English](./README.md) · [العربية](./README.ar.md) · [المستودع](https://github.com/HSG6/OmniTools)

</div>

---

**OmniTools** منصة مفتوحة المصدر ومجانية تضم **88 أداة عملية** لمعالجة الصور وملفات PDF والفيديو والصوت والنصوص والشيفرة، إضافة إلى الحسابات اليومية.

## تشغيل المشروع

```bash
git clone https://github.com/HSG6/OmniTools.git
cd OmniTools
npm install
npm run dev
```

افتح `http://localhost:5173`.

## الفحص والبناء

```bash
npm run check
npm run build
npm run preview
```

## الخصوصية

تعالج معظم الملفات محليًا في المتصفح. لا تُرفع إلى خادم OmniTools. يوضّح شارة المعالجة داخل كل أداة طريقة عملها الفعلية. يستخدم محول العملات Frankfurter API، بينما يعالج FFmpeg.wasm ملفات الوسائط محليًا بعد تحميل المحرك عند أول استخدام.

## المساهمة

اقرأ [دليل المساهمة](./CONTRIBUTING.md) وأضف الترجمة العربية مع أي نص جديد. شغّل الفحوصات قبل فتح pull request.

## الترخيص

[MIT](./LICENSE) — Copyright © 2026 HSG6.
