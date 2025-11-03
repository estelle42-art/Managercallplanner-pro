
CallPlannerProUrssafCesuV7 - Lite (static)

Contenu:
 - index.html : page principale
 - styles.css : styles
 - app.js     : logique JS (units, wishes, import, calc simple)
 - codes.js   : codes locaux (owner/manager) - edit if needed
 - README.md  : this file

Usage local simple:
1) Dézipper le dossier.
2) Ouvrir index.html dans un navigateur (Chrome/Edge recommended).
3) Saisir le code :
   - owner: ESTELLEPRO
   - manager: MGR-2025  or URSSAF-CESU-OK

Notes techniques:
 - The app stores data in localStorage under key 'cp_state_v1'.
 - For production deploy (Render), keep codes.js or inject server-side secrets.
 - If you want the managers to have limited access, distribute a ZIP with only manager codes in codes.js.
