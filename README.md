# Fix My Lab Protocol

> AI-powered lab protocol analysis — upload a protocol, get actionable feedback.

**Live app:** [fix-my-lab-protocol.jaydata.bio](https://fix-my-lab-protocol.jaydata.bio)

---

## What it does

Upload a lab protocol (PDF, DOCX, XLSX, or plain text) and Fix My Lab Protocol will:

- **Parse & structure** the protocol into discrete steps, reagents, and parameters
- **Flag potential issues** — missing controls, ambiguous volumes, temperature gaps, and more
- **Suggest optimisations** grounded in the literature, with inline references
- **Search PubMed** for related articles and surface relevant excerpts
- **Look up reagents & products** with supplier details
- **Draft chase emails** for missing information from collaborators
- **Chat with your report** — ask follow-up questions about the analysis
- **Export** the improved protocol as Word, PDF, or clipboard

## Tech stack

| Layer | Tech |
|-------|------|
| Framework | Next.js 14 (App Router) |
| UI | React 18, Tailwind CSS v3, Framer Motion |
| AI | Claude (Anthropic SDK) |
| Literature | PubMed NCBI E-utilities |
| Auth | NextAuth v5 (magic-link email) |
| Email | Resend |
| Document parsing | pdf-parse, mammoth, xlsx |
| Export | docx, jspdf, html-to-image |
| Hosting | Vercel |

## Getting started

```bash
# Clone
git clone https://github.com/neurogenomics/fix-my-lab-protocol.git
cd fix-my-lab-protocol

# Install
npm install

# Configure environment
cp .env.local.example .env.local
# Add your ANTHROPIC_API_KEY (required) and other keys — see .env.local.example

# Run
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## API routes

| Endpoint | Purpose |
|----------|---------|
| `/api/upload` | Parse uploaded documents (PDF, DOCX, XLSX, TXT) |
| `/api/analyze` | Run Claude analysis on parsed protocol text |
| `/api/potential-issues` | Deep-dive issue detection |
| `/api/search-literature` | PubMed article search |
| `/api/fetch-reference` | Retrieve article metadata and excerpts |
| `/api/extract-excerpt` | Pull relevant passages from references |
| `/api/product-lookup` | Reagent / product supplier search |
| `/api/chase-for-me` | Generate chase emails for missing info |
| `/api/search-community` | Community protocol search |
| `/api/upload-data` | Supplementary data file upload |
| `/api/report/chat` | Conversational follow-ups on the analysis |
| `/api/feedback` | User feedback submission |

## License

Private repository — all rights reserved.
