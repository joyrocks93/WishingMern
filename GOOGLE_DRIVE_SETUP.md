# Google Drive Reaction Upload Setup (Free, ~3 Minutes)

This lets Kolu's consented reaction videos save offline in IndexedDB while she's on the train and upload automatically into a private folder in **your Google Drive** when signal returns—without exposing your Google account credentials in the website.

## Step 1: Create a Google Drive Folder
1. Open [Google Drive](https://drive.google.com) and create a folder (e.g., `Kolu Birthday Reactions`).
2. Open the folder and copy its **Folder ID** from the browser URL:
   `https://drive.google.com/drive/folders/<THIS_PART_IS_YOUR_FOLDER_ID>`

## Step 2: Create the Google Apps Script Web App
1. Go to [script.google.com](https://script.google.com) and click **New project**.
2. Replace `Code.gs` with the following code (pasting your `FOLDER_ID`):

```javascript
const FOLDER_ID = 'PASTE_YOUR_GOOGLE_DRIVE_FOLDER_ID_HERE';

function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);
    const bytes = Utilities.base64Decode(data.base64);
    const blob = Utilities.newBlob(
      bytes,
      data.mimeType || 'video/webm',
      data.filename || ('kolu-reaction-' + Date.now() + '.webm')
    );

    const folder = DriveApp.getFolderById(FOLDER_ID);
    const file = folder.createFile(blob);

    return ContentService
      .createTextOutput(JSON.stringify({ ok: true, id: file.getId() }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ ok: false, error: String(err) }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}
```

3. Click **Save**, then click **Deploy → New deployment**.
4. Click the gear icon next to "Select type" and choose **Web app**.
5. Set:
   - **Execute as**: `Me`
   - **Who has access**: `Anyone`
6. Click **Deploy**, authorize Drive access for your own script, and copy the **Web app URL** (`https://script.google.com/macros/s/.../exec`).

## Step 3: Paste the URL into the App
Open `src/data/birthdayConfig.ts` and paste the URL into `reactionRecorder.driveUploadUrl`:

```ts
reactionRecorder: {
  enabled: true,
  driveUploadUrl: 'https://script.google.com/macros/s/.../exec',
  maxSegmentSeconds: 60,
},
```

Commit and push to `main` so Vercel picks it up!
