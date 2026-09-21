# In-House Projects Hosting Folder (WebSolverCafe)

Yeh folder aapke **In-House Projects** ko bina kisi alag hosting ya subdomain ke host karne ke liye banaya gaya hai.

---

## 🚀 Kaise Use Karein? (How It Works)

Aapko kisi bhi project ko alag se deploy karne ki zaroorat nahi hai:
1. Apne project ka ek folder banayein, jaise: `my-new-app`.
2. Us project ki files (`index.html`, CSS, JS, images, ya React/Vite/Next build ka `dist`/`build` folder) isme paste kar dein:
   ```
   websolverCafe/
     └── inhouse-projects/
           ├── sample-project/
           │     └── index.html
           ├── my-crypto-tracker/
           │     ├── index.html
           │     ├── style.css
           │     └── script.js
           └── restaurant-pos/
                 ├── index.html
                 └── assets/
   ```

---

## 🌐 Instant Live URLs:
Jaise hi aap folder paste karenge, wo automatically in URLs par live ho jayega:

1. **`https://websolvercafe.com/apps/my-crypto-tracker/`**
2. **`https://websolvercafe.com/projects/my-crypto-tracker/`**
3. **`https://websolvercafe.com/lab/my-crypto-tracker/`**

---

## 💡 Supported Tech Stacks:
- **HTML / CSS / Vanilla JavaScript**
- **React / Vite**: Run `npm run build`, aur `dist/` folder ka saara content is folder me daal dein.
- **Vue.js / Angular / Svelte**: Production build export paste karein.
- **Tailwind CSS / Bootstrap** static pages.
