module.exports = (title, message = 'این بخش هنوز کامل نشده و در حال آماده‌سازی است.') => `<!DOCTYPE html>
<html lang="fa" dir="rtl">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title} | از نخ تا هویت</title>
<link href="https://fonts.googleapis.com/css2?family=Vazirmatn:wght@300;500;700&display=swap" rel="stylesheet">
<style>
*{margin:0;padding:0;box-sizing:border-box}
body{min-height:100vh;display:grid;place-items:center;text-align:center;padding:2rem;font-family:Vazirmatn,Tahoma,sans-serif;font-weight:300;line-height:2;color:#352D2B;background:radial-gradient(ellipse at 15% 20%,rgba(164,140,100,.22),transparent 45%),radial-gradient(ellipse at 85% 90%,rgba(107,84,64,.2),transparent 50%),#E9DDC9;box-shadow:inset 0 0 120px rgba(107,84,64,.28)}
svg{width:150px;fill:none;stroke:#722F3F;stroke-width:1.6;stroke-linecap:round}
path{stroke-dasharray:2600;stroke-dashoffset:2600;animation:draw 6s ease forwards}
@keyframes draw{to{stroke-dashoffset:0}}
h1{color:#254638;font-weight:700;font-size:clamp(2rem,7vw,3.6rem);line-height:1.4;margin:1.5rem 0 .5rem}
p{font-size:1.15rem;margin-bottom:2rem}
a{display:inline-block;background:#722F3F;color:#F6F1E8;text-decoration:none;padding:.7rem 2rem;border-radius:40px}
a:hover{background:#254638}
a:focus-visible{outline:2px solid #254638;outline-offset:4px}
@media(prefers-reduced-motion:reduce){path{animation:none;stroke-dashoffset:0}}
</style>
</head>
<body>
<main>
<svg viewBox="0 0 100 120" aria-hidden="true"><path id="t"/></svg>
<h1>${title}</h1>
<p>${message}</p>
<a href="/">بازگشت به خانه</a>
</main>
<script>
let d='';for(let t=0;t<=13*Math.PI*2;t+=.12){const r=2+t*.52,w=1+.05*Math.sin(t*5);d+=(t?'L':'M')+(50+r*.78*Math.cos(t)*w).toFixed(1)+' '+(62+r*Math.sin(t)*w-t*.05).toFixed(1)}
document.getElementById('t').setAttribute('d',d+' C96 110 90 118 70 119');
</script>
</body>
</html>`;
