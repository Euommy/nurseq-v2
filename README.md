# NurseQ v2: BSCN 3001 study site

Static site for personal study. Open `index.html` through GitHub Pages (or `python -m http.server 8000`).

## Files
- `index.html`, `assets/style.css`, `assets/app.js`: the site (app.js has small additions for Resume and extra questions).
- `assets/extras.js`, `assets/extras.css`: header links, footer, My answers, Cheat sheet, Account (sign in, sync, export/import, reset).
- `assets/config.js`: Firebase keys for sign-in (empty = no accounts, progress stays in the browser).
- `data/questions.json`: original 1,049 questions. Do not edit.
- `data/extra-questions.json`: add new questions here (ids from 100300 up).
- `tools/check_extra.py`: run `python tools/check_extra.py` before every upload.

## Add questions
Append to `data/extra-questions.json`:
`{"w":"Week 9: Perfusion, Clotting and Vascular","t":"Lewis Ch. 32","c":"","q":"Question?","o":["A","B","C","D"],"a":[1],"r":"Rationale","n":"NCLEX tip","id":100300}`
Use an unused `id`. `"a":[0,2]` makes it select-all-that-apply. Use an existing week name to join that week.

## Turn on sign-in (Firebase, free)
1. console.firebase.google.com > Add project (turn Google Analytics off).
2. Build > Authentication > Get started > Email/Password > Enable.
3. Authentication > Settings > Authorized domains > Add `YOUR-USERNAME.github.io`.
4. Build > Firestore Database > Create database (production mode). Rules tab, paste, Publish:
```
rules_version = '2';
service cloud.firestore {
  match /databases/{db}/documents {
    match /users/{uid} {
      allow read, write: if request.auth != null && request.auth.uid == uid;
    }
  }
}
```
5. Project settings (gear) > Your apps > Web (</>) > register app > copy the config values into `assets/config.js`.
6. Commit. Open the site > Account > Create account.

## Week 13 (Elimination, Infection and Inflammation)
- 115 questions are in `data/extra-questions.json` (ids 100300 to 100414) under "Week 13: Elimination, Infection and Inflammation".
- `lecture-wk13.html` and `assets/lecture-wk13/` hold 32 photos of the Week 13 lecture slides, linked from the header ("Week 13 photos").
