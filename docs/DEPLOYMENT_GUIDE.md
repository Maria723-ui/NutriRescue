# NutriRescue: Ghid de Publicare pe GitHub & Găzduire Gratuită

> **Directorul Local al Proiectului**: `C:\Users\user\.gemini\antigravity\scratch\nutrirescue`  
> **Destinație de Publicare**: **GitHub Pages** (Gratuit, conexiune securizată HTTPS, URL activ pentru juriu)  
> **Competiții Țintă**: **MoldSEF (Moldova Science & Engineering Fair) & Infomatrix International Contest**

---

## 🌟 Prezentare Generală

NutriRescue a fost construit cu o **arhitectură web nativă în JavaScript ES6**, fără dependențe de `npm`, `node_modules` sau baze de date externe. Aceasta înseamnă că proiectul poate fi găzduit gratuit în sub 3 minute direct pe **GitHub Pages**, oferind juriului un link funcțional imediat pe orice telefon, tabletă sau laptop.

---

## Metoda Rapidă: Încărcare Directă prin Browser (Fără Instalare Git)

### Pasul 1: Crearea Depozitului pe GitHub
1. Accesați [github.com](https://github.com/) și autentificați-vă în contul dvs.
2. În colțul din dreapta-sus, apăsați pe pictograma **`+`** ➔ **New repository**.
3. Denumiți depozitul: **`nutrirescue`**.
4. Setați vizibilitatea pe **Public** (necesar pentru găzduirea gratuită pe GitHub Pages).
5. Lăsați debifată opțiunea „Add a README file” (veți încărca fișierul README complet din proiect).
6. Apăsați butonul verde **Create repository**.

### Pasul 2: Încărcarea Fișierelor
1. Pe pagina depozitului nou creat, apăsați pe butonul **Add file** (dreapta-sus) ➔ **Upload files**.
2. Deschideți dosarul proiectului în Windows File Explorer:  
   👉 `C:\Users\user\.gemini\antigravity\scratch\nutrirescue`
3. Selectați și trageți (Drag & Drop) toate fișierele și dosarele în browser:
   * `index.html` *(Interfața principală)*
   * `README.md` *(Manualul complet al proiectului)*
   * `run.bat` & `server.ps1` *(Lansatoarele locale)*
   * `css/` *(Stiluri vizuale)*
   * `js/` *(Modulele JavaScript: app.js, ocr-scanner.js, vrp-router.js, decay-engine.js, dispatch-manager.js)*
   * `ai-transparency/` *(AI Manifesto, Dataset Card, Prompt Log)*
   * `benchmarks/` *(Rezultatele celor 100 de teste reale VRP în CSV și JSON)*
   * `docs/` *(Rezumatul MoldSEF RO/EN, Studiul Economic 30p, Jurnalul de laborator, Ghidul de prezentare)*
4. În caseta de mesaj de la baza paginii, introduceți: `feat: Release NutriRescue pentru evaluarea Nota 10 MoldSEF si Infomatrix`.
5. Apăsați pe butonul verde **Commit changes**.

---

## Activarea Găzduirii Web Gratuite (GitHub Pages)

Odată ce fișierele au fost încărcate pe GitHub:
1. În depozitul dvs. de pe GitHub, apăsați pe fila **Settings** (pictograma rotiță din colțul dreapta-sus).
2. În meniul din stânga, derulați până la secțiunea **Code and automation** și apăsați pe **Pages**.
3. La secțiunea **Build and deployment**:
   * **Source**: Selectați `Deploy from a branch`.
   * **Branch**: Selectați `main` (sau `master`) din meniul derulant.
   * **Folder**: Lăsați selectat `/(root)`.
4. Apăsați butonul **Save**.
5. Așteptați 60–90 de secunde și reîncărcați pagina.
6. Va apărea un banner verde care confirmă:  
   `Your site is live at https://<nume-utilizator>.github.io/nutrirescue/`

---

## 🎪 Recomandare pentru Standul Competițional: Cod QR Interactiv

Odată ce site-ul este activ pe GitHub Pages:
1. Copiați linkul public generat: `https://<nume-utilizator>.github.io/nutrirescue/`.
2. Generați gratuit un cod QR de înaltă rezoluție (de exemplu pe [qr-code-generator.com](https://www.qr-code-generator.com/)).
3. Inserați acest cod QR pe **Posterul Științific A0** și pe display-ul de pe masă.
4. **În timpul jurizării**: Invitați membrii juriului să scaneze codul QR cu propriul lor telefon pentru a testa în timp real scanarea ambalajelor, calculul reducerilor dinamice și notificările Telegram!
