THE ZERO FILE — IMAGE PATH REPAIR (ROOT-READY PACKAGE)

IMPORTANT: This ZIP is arranged for the ROOT of the GitHub repository.
When opened, index.html must sit beside the folders assets/, css/, data/, and js/.

INSTALL
1. Back up your current repository folder.
2. Extract this ZIP directly INTO the repository root (the same folder that contains index.html).
3. Choose MERGE folders and REPLACE files when asked. Do not put the whole ZIP inside a new nested folder.
4. Confirm that these paths exist in the repository:
   index.html
   assets/images/logo.png
   assets/avatars/cases/case_001.png
   assets/avatars/characters/
   data/cases.json
5. Commit and Push to GitHub.
6. Open /THE-ZERO-FILE/image-check.html after deployment. The page lists every checked image path and marks failed files.
7. Then open the game and hard refresh with Ctrl+F5.

WHAT THIS FIX CHANGES
- Uses the original logo.png and original CASE #001 cover PNG, both present in the supplied project archive.
- Adds a PNG fallback for case covers that were optimized as WebP.
- Adds PNG fallback for character portraits when a WebP path is unavailable.
- Restores a default investigator avatar if a saved avatar path no longer exists.
- Keeps the existing WebP portraits for normal optimized loading.
- Preserves quiz data and investigation progress logic.

If image-check.html reports failures, the listed paths are the files that did not reach the browser. This can distinguish a missing upload from a code or browser-cache issue.

SECURITY: server/.env is not included. Keep private credentials separately.
