# Deployment Guide

This application is ready for production deployment on platforms like Vercel or Cloud Run.

## Vercel Deployment
1. Connect your repository to Vercel.
2. Add all environment variables from `.env.example` to Vercel's Project Settings.
3. Use the following build settings:
   - Framework Preset: Others
   - Build Command: `npm run build`
   - Output Directory: `dist`
   - Install Command: `npm install`

## Environment Variables Configuration
Ensure the following variables are set in your production environment:
- `OPENAI_API_KEY`: Your OpenAI API key.
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`: For the email engine.
- `GOOGLE_SERVICE_ACCOUNT_EMAIL`: The email of your Google Cloud Service Account.
- `GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY`: The base64 or raw private key.
- `GOOGLE_SHEET_ID`: Target spreadsheet for lead logging.
- `GOOGLE_DRIVE_FOLDER_ID`: Destination folder for PDF backups.

## API Setup
1. Create a Google Cloud Project.
2. Enable Sheets API and Drive API.
3. Create a Service Account and download the JSON key.
4. Share your Google Sheet and Drive Folder with the Service Account email.
