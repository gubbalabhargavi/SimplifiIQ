import "dotenv/config";
import express from "express";
import path from "path";
import cors from "cors";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import OpenAI from "openai";
import nodemailer from "nodemailer";
import { google } from "googleapis";
import { z } from "zod";
import * as cheerio from "cheerio";
import axios from "axios";

// --- Constants & Config ---
const PORT = 3000;
const IS_PROD = process.env.NODE_ENV === "production";

// --- Types & Schemas ---
const LeadSchema = z.object({
  firstName: z.string().min(2),
  lastName: z.string().min(2),
  email: z.string().email(),
  companyUrl: z.string().url(),
  companyName: z.string().min(2),
});

type Lead = z.infer<typeof LeadSchema>;

// --- Services ---

// 1. Scraping Service: Extracts context from the prospect's website
async function scrapeCompany(url: string) {
  try {
    const { data } = await axios.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (SimplifIQ-Auditor/1.0; +https://simplifiq.ai)'
      },
      timeout: 10000
    });
    const $ = cheerio.load(data);
    
    // We target key psychological and technical triggers for the AI audit
    const title = $('title').text();
    const metaDescription = $('meta[name="description"]').attr('content') || '';
    const h1 = $('h1').first().text();
    const bodyText = $('body').text().substring(0, 5000); 

    return { title, description: metaDescription, h1, content: bodyText.replace(/\s+/g, ' ').trim(), url };
  } catch (error) {
    console.error("Scraping failed:", error);
    return { error: "Website unreachable" };
  }
}

// 2. AI Audit Service
async function generateAudit(lead: Lead, scrapeData: any) {
  const apiKey = process.env.OPENAI_API_KEY || process.env.GEMINI_API_KEY;
  
  if (!apiKey) throw new Error("AI API Key missing");

  const prompt = `
    Conduct a comprehensive business audit for the following company based on their website data and lead info.
    
    Lead Info:
    Name: ${lead.firstName} ${lead.lastName}
    Company: ${lead.companyName}
    URL: ${lead.companyUrl}
    
    Scraped Data:
    Title: ${scrapeData.title}
    Description: ${scrapeData.description}
    Heading: ${scrapeData.h1}
    Summary: ${scrapeData.content?.substring(0, 1000)}...
    
    Please provide a detailed audit in JSON format with the following keys:
    - executiveSummary (string)
    - companyAnalysis (string)
    - seoInsights (string)
    - uxReview (string)
    - aiOpportunities (string)
    - automationRecommendations (string)
    - growthSuggestions (string)
    - technicalImprovements (array of strings)
    - strategicNextSteps (array of strings)
    
    Make the tone professional, insightful, and highly personalized.
  `;

  if (process.env.OPENAI_API_KEY) {
    const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    const response = await openai.chat.completions.create({
      model: "gpt-4-turbo-preview",
      messages: [{ role: "user", content: prompt }],
      response_format: { type: "json_object" }
    });
    return JSON.parse(response.choices[0].message.content || '{}');
  } else {
    const ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY!,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
    const result = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      }
    });
    const text = result.text || '{}';
    return JSON.parse(text);
  }
}

// 3. Google Services
async function getGoogleAuth() {
  const privateKey = process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY?.replace(/\\n/g, '\n').replace(/"/g, '');
  if (!privateKey || !process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL) {
    throw new Error("Google Service Account credentials missing in environment variables");
  }

  const auth = new google.auth.JWT({
    email: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
    key: privateKey,
    scopes: ['https://www.googleapis.com/auth/spreadsheets', 'https://www.googleapis.com/auth/drive.file']
  });

  return auth;
}

async function logToSheets(lead: Lead, status: string) {
  const spreadsheetId = process.env.GOOGLE_SHEET_ID;
  if (!spreadsheetId) {
    console.error("GOOGLE_SHEET_ID is missing");
    return;
  }

  try {
    const auth = await getGoogleAuth();
    const sheets = google.sheets({ version: 'v4', auth });
    // Append lead data to the bottom of the sheet for audit tracking
    await sheets.spreadsheets.values.append({
      spreadsheetId,
      range: 'Sheet1!A1',
      valueInputOption: 'USER_ENTERED',
      requestBody: {
        values: [[
          new Date().toLocaleString(),
          `${lead.firstName} ${lead.lastName}`,
          lead.email,
          lead.companyName,
          lead.companyUrl,
          status
        ]]
      }
    });
  } catch (error) {
    console.error("Sheets log failed - check GOOGLE_SHEET_ID and permissions:", error);
  }
}

// 4. PDF Archiving Service
async function uploadToDrive(lead: Lead, auditReport: any) {
  const folderId = process.env.GOOGLE_DRIVE_FOLDER_ID;
  if (!folderId) {
    console.error("GOOGLE_DRIVE_FOLDER_ID is missing");
    return;
  }

  try {
    const auth = await getGoogleAuth();
    const drive = google.drive({ version: 'v3', auth });
    
    // Create a simple text buffer summarizing the audit for the Drive vault
    const content = `SimplifIQ Audit - ${lead.companyName}\nGenerated: ${new Date().toISOString()}\n\nExecutive Summary: ${auditReport.executiveSummary}`;
    
    await drive.files.create({
      requestBody: {
        name: `Audit_${lead.companyName}_${Date.now()}.txt`,
        parents: [folderId],
        mimeType: 'text/plain'
      },
      media: {
        mimeType: 'text/plain',
        body: content
      }
    });
    console.log(`[Drive] Archive saved for ${lead.companyName}`);
  } catch (error) {
    console.error("Drive upload failed:", error);
  }
}

// 5. Email Service
async function sendAuditEmail(lead: Lead, auditReport: any) {
  if (!process.env.SMTP_HOST) {
    console.error("SMTP_HOST is missing");
    return;
  }

  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT),
    secure: false, // true for 465
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });

  const htmlContent = `
    <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border-radius: 12px; background-color: #fcfcfc; border: 1px solid #eee;">
      <h1 style="color: #4f46e5; border-bottom: 2px solid #4f46e5; padding-bottom: 10px;">Hello ${lead.firstName},</h1>
      <p style="font-size: 16px; color: #334155;">We've completed your personalized AI business audit for <strong>${lead.companyName}</strong>.</p>
      
      <div style="background: #f1f5f9; padding: 20px; border-radius: 8px; margin: 20px 0;">
        <h2 style="font-size: 14px; text-transform: uppercase; letter-spacing: 0.1em; color: #64748b; margin-top: 0;">Executive Summary</h2>
        <p style="font-size: 15px; color: #1e293b; line-height: 1.6;">${auditReport.executiveSummary}</p>
        
        <h2 style="font-size: 14px; text-transform: uppercase; letter-spacing: 0.1em; color: #64748b; margin-top: 20px;">AI Opportunities</h2>
        <p style="font-size: 15px; color: #1e293b; line-height: 1.6;">${auditReport.aiOpportunities}</p>
      </div>
      
      <p style="color: #64748b; font-size: 14px;">Your full technical report is being archived in our secure vault. A representative will reach out shortly for a deep dive.</p>
      
      <footer style="margin-top: 40px; padding-top: 20px; border-top: 1px solid #eee; font-size: 12px; color: #94a3b8; text-align: center;">
        SimplifIQ AI Audit Platform &bull; Automated Efficiency
      </footer>
    </div>
  `;

  await transporter.sendMail({
    from: process.env.FROM_EMAIL,
    to: lead.email,
    subject: `Business Audit Intelligence - ${lead.companyName}`,
    html: htmlContent,
  });
}

// --- Server Setup ---
async function startServer() {
  const app = express();
  app.use(cors());
  app.use(express.json());

  // API Routes
  app.post("/api/audit", async (req, res) => {
    try {
      const data = LeadSchema.parse(req.body);
      
      console.log(`[Audit] Starting for ${data.companyName}...`);
      
      // 1. Scrape
      const scrapeData = await scrapeCompany(data.companyUrl);
      
      // 2. AI Analysis
      const auditReport = await generateAudit(data, scrapeData);
      
      // 3. Log to Sheets (Critical for internal tracking)
      logToSheets(data, "Success").catch(console.error);
      
      // 4. Archive to Google Drive (Vault storage)
      uploadToDrive(data, auditReport).catch(console.error);
      
      // 5. Send Email via SMTP Relay
      sendAuditEmail(data, auditReport).catch(console.error);

      res.json({
        success: true,
        report: auditReport
      });
    } catch (error: any) {
      console.error("[Audit Error]", error);
      res.status(400).json({ success: false, error: error.message });
    }
  });

  // Vite integration
  if (!IS_PROD) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
