# Profile site

## إضافة مقطع جديد / Add a new video

1. افتح ملف `videos.json` في GitHub واضغط أيقونة القلم ✏️
2. انسخ أي بلوك وعدّله، وحطه **أول القائمة** عشان يطلع أول شي:

```json
{
  "title": "اسم المشروع",
  "client": "اسم العميل",
  "role": "دورك",
  "url": "https://www.youtube.com/watch?v=XXXXXXXXXXX",
  "poster": ""
},
```

3. اضغط **Commit changes**، والموقع يتحدث خلال دقيقة.

**وش أحط في `url`؟**
- رابط YouTube (عادي أو Shorts) ← الصورة المصغرة تطلع تلقائيًا
- رابط Vimeo ← حط صورة في `poster`
- ملف فيديو تابع للموقع: ارفعه داخل مجلد `videos/` (Add file ← Upload files) واكتب `videos/اسم-الملف.mp4`. حد الرفع من المتصفح **25MB**، فالأفضل للمقاطع الطويلة YouTube.

`poster` اختياري: رابط صورة أو `videos/cover.jpg`.

## تعديل الاسم والنبذة والتواصل
كلها في `index.html` تحت التعليقات `EDIT`.
