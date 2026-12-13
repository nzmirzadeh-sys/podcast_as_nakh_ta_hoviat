const express = require('express');
const path = require('path');
const comingSoon = require('./views/coming-soon');

const app = express();
const PORT = process.env.PORT || 3000;
app.disable('x-powered-by');
app.use(express.json({ limit: '10kb' }));
app.use(express.static(path.join(__dirname, 'public')));

// صفحه‌هایی که هنوز آماده نیستند. وقتی صفحه‌ای ساخته شد، خطش را از اینجا حذف کنید.
const pages = {
  articles: 'مقالات', stories: 'روایت‌ها', podcast: 'پادکست', research: 'پژوهش و دانش',
  heritage: 'فرهنگ و هنر', industry: 'صنعت و نوآوری', categories: 'دسته‌بندی‌ها',
  about: 'درباره ما', english: 'نسخه انگلیسی', instagram: 'اینستاگرام',
  contact: 'تماس با ما', telegram: 'تلگرام', linkedin: 'لینکدین'
};
app.get('/essay', (req, res) => res.sendFile(path.join(__dirname, 'public', 'essay.html')));
for (const [slug, title] of Object.entries(pages)) {
  app.get('/' + slug, (req, res) => res.send(comingSoon(title)));
}

// خبرنامه (نمایشی): فقط اعتبارسنجی می‌کند و چیزی ذخیره نمی‌شود.
app.post('/api/subscribe', (req, res) => {
  const email = String(req.body?.email || '').trim();
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ message: 'لطفاً یک نشانی ایمیل معتبر وارد کنید.' });
  }
  res.json({ message: 'درخواست شما دریافت شد. این نسخه نمایشی است و ایمیل ذخیره نمی‌شود.' });
});

app.get('/health', (req, res) => res.send('ok'));

app.use((req, res) => res.status(404).send(comingSoon('صفحه پیدا نشد', 'چنین صفحه‌ای در سایت وجود ندارد.')));

app.listen(PORT, () => console.log('Server running on port ' + PORT));
