# SANTIONI SPIRITS — Vercel / GitHub deploy

Bu paket statik HTML/CSS/JavaScript sayt sifatida tayyorlangan. Build vositasi yoki npm install talab qilinmaydi.

## GitHub'ga joylash
1. GitHub'da yangi repository yarating (masalan, `santa`).
2. ZIP ichidagi fayl va papkalarni repository'ning ENG TASHQI (root) qismiga yuklang.
3. `index.html` repository bosh sahifasida ko'rinishi kerak. `site/index.html` ko'rinishida ichma-ich papkada qoldirmang.
4. Commit qiling.

## Vercel'ga deploy
1. Vercel → Add New → Project → GitHub repository'ni tanlang.
2. **Root Directory:** `./` (yoki bo'sh / repository root). `Santa` yoki `site` deb yozmang.
3. **Framework Preset:** `Other`.
4. **Build Command:** bo'sh (Override yoqilmagan).
5. **Output Directory:** `.` (yoki bo'sh, default root).
6. **Install Command:** bo'sh (Override yoqilmagan).
7. Deploy bosing.

Agar avvalgi Vercel loyihasidan foydalanayotgan bo'lsangiz: Settings → Build and Deployment → Root Directory qiymatini repository root (`./`) qilib saqlang. Keyin Deployments → Redeploy.

## GitHub Pages (ixtiyoriy)
Repository → Settings → Pages → Deploy from a branch → `main` → `/(root)` → Save.

## Muhim
- `index.html`, `art/`, `fonts/`, CSS va JS fayllari bir darajada turishi shart.
- Papka va fayl nomlarining katta-kichik harflarini o'zgartirmang.
- Sayt audio va rasmlarni lokal `art/` papkasidan yuklaydi.
- Saytni ommaga chiqarishdan oldin brend, rasm, shrift va audio materiallaridan foydalanish huquqini tekshiring.
