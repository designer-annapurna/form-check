# Form Check by @the_abhinav_arc

Ek free website jo gym ya running video se form check karti hai. Saara kaam user ke phone ya PC ke browser me hota hai. Koi server nahi lagta aur video kahin upload nahi hoti.

## GitHub Pages par live kaise karein (PC se, ~10 minute)

1. **github.com** par jaakar free account banao, ya login karo.
2. Upar right me **+** dabao, phir **New repository** chuno.
   - Repository name: `form-check`
   - **Public** chuno
   - **Create repository** dabao
3. Agle page par **"uploading an existing file"** link dabao.
4. Ye zip file extract karo. `form-check` folder ke **andar** ki saari cheezein (`index.html`, `app.js`, `config.js`, `README.md` aur `vendor` folder) ek saath upload box me drag karo.
   - `vendor` folder me badi files hain (~25 MB total), isliye upload hone do.
5. Neeche **Commit changes** dabao.
6. Repository me **Settings** tab kholo, left side me **Pages** dabao.
   - **Source**: Deploy from a branch
   - **Branch**: `main` aur `/ (root)` chuno, phir **Save** dabao
7. 1–2 minute ruko, phir page refresh karo. Upar aapka link dikhega:
   `https://<aapka-username>.github.io/form-check/`
8. Ye link apni Instagram bio me lagao.

## Apna naam ya handle badalna

GitHub par `config.js` kholo, pencil (Edit) icon dabao, handle aur Instagram link badlo, phir **Commit changes** dabao. Website 1–2 minute me update ho jaayegi.

## Kuch zaroori baatein

- Instagram ke andar link kholne par website upar banner dikhati hai ki Chrome/Safari me kholo. Wahan video download aur share theek se chalte hain.
- Body tracker ki files free CDN (jsDelivr, Google) se aati hain, isliye GitHub ki bandwidth bachi rehti hai. Backup ke liye zip wala `vendor` folder bhi upload kar sakte ho: CDN na chale to website wahan se load karegi.
- Ye tool medical advice nahi hai. Numbers 2D video se nikalte hain, isliye thoda farak ho sakta hai.
- Body tracking: Google MediaPipe (Apache 2.0 license, `vendor/LICENSE-mediapipe.txt`).
