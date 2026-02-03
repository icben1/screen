# Ice Cream Photo Wall

This project lets customers upload a photo, and the newest upload is shown on the in-store iPad.

## Quick start

```bash
npm install
npm start
```

Open <http://localhost:3000> on the iPad and on any customer device.

## Notes

- New uploads overwrite the previous photo at `/latest`.
- The display refreshes every 10 seconds.
- Uploads are limited to 10 MB and image-only MIME types.
