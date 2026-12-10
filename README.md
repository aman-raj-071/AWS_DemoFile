# Portfolio site for AWS (Amplify | S3 + CloudFront)

A single-page static portfolio with an optional AWS backend for the contact form.
The frontend is pure static HTML/CSS/JS (no build step). The backend uses
**Amplify Gen2** (Lambda + DynamoDB + HTTP API).

## 0. Quick start (local)
Run any static file server in this folder, e.g.
```bash
python -m http.server 8000
```
then open http://localhost:8000/. No dependencies or installs are needed.

## 1. Customise
Edit `index.html` (name, text, projects, email) and `css/style.css` (colours at the top).
Add your resume as `resume.pdf` in this folder, or remove its button.

## 2. Create the S3 bucket
1. AWS Console > S3 > Create bucket (e.g. `yourname-portfolio-2026`).
2. Keep **Block all public access ON**. CloudFront will read the bucket privately.
3. Upload everything in this folder (or run `./deploy.sh your-bucket-name`).

## 3. Create the CloudFront distribution
1. CloudFront > Create distribution > Origin domain: your S3 bucket.
2. Origin access: **Origin access control (OAC)**. Create one, then copy the bucket
   policy CloudFront offers and paste it into the bucket's Permissions > Bucket policy.
3. Default root object: `index.html`.
4. Viewer protocol policy: **Redirect HTTP to HTTPS**.
5. Custom error response: 403 and 404 -> `/error.html`, response code 404.
6. Wait about 5 minutes, then open the `xxxx.cloudfront.net` URL.

## 4. Optional custom domain
1. Certificate Manager (region **us-east-1**): request a certificate for your domain.
2. Add the domain as an alternate domain name (CNAME) on the distribution and pick the certificate.
3. Route 53: create an **A (alias)** record pointing to the distribution.

## 5. Deploy with AWS Amplify (recommended)
1. Open the **AWS Amplify** console → **Create new app** → **Deploy without Git**
   (or connect a Git repo/repository if you prefer).
2. **Drag and drop** the project folder (or the zip of this project) into the console.
3. Amplify auto-detects the build settings from `amplify.yml`. If it does not,
   create the environment manually with:
   - **Build settings:** the contents of `amplify.yml`.
   - **Base directory:** `/`
   - **Output / artifact directory:** `/`
4. Click **Deploy**. You get a `https://<random>.amplifyapp.com` URL instantly.
5. (Optional) In **App settings → Domain management**, add your custom domain.

## 6. Backend — API for contact messages (Amplify Gen2)

The project ships with a small AWS backend you can use to store contact messages
(or any other input). It saves JSON records to DynamoDB via a Lambda function
exposed through an HTTP API.

Files:
- `amplify/backend.ts` — defines the backend (function, table, API).
- `amplify/functions/contact/handler.ts` — the Lambda that saves messages.
- `package.json` — backend tooling dependencies.

### Deploy the backend
1. Have the Amplify CLI / AWS credentials ready:
   ```bash
   npm install
   npx amplify configure   # set up AWS credentials once
   ```
2. Deploy the backend:
   ```bash
   npx amplify deploy      # or: amplify deploy
   ```
   This creates the Lambda, the DynamoDB table and the HTTP API, and prints
   a `contactApiUrl` output (keep this value).

### Calling the API
`POST {contactApiUrl}/contact` with JSON body:
```json
{ "name": "...", "email": "...", "message": "..." }
```
- Returns `200 {"ok":true,"id":"..."}` on success.
- Messages land in the DynamoDB table `ContactMessageTable`.

> The page itself uses plain email contact (no form). To use the backend, point
> any form — or a `fetch` call — at the URL above. Local dev needs no backend or
> AWS credentials; the site works fully on its own.

## Updating later
- **Amplify (no Git):** re-deploy by dragging the folder/zip again.
- **Backend change:** after editing files under `amplify/`, re-run `npx amplify deploy`.
- **S3 + CloudFront:** `./deploy.sh your-bucket-name YOUR_DISTRIBUTION_ID`

## Cost
A small personal site typically costs well under $1 per month. Set an AWS Budgets alert anyway.
