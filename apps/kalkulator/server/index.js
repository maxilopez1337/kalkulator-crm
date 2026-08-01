
import express from 'express';
import puppeteer from 'puppeteer';
import cors from 'cors';
import bodyParser from 'body-parser';

const app = express();
const PORT = 3002;

// Fix 4: CORS tylko z lokalnych originów deweloperskich
app.use(cors({
    origin: ['http://localhost:5173', 'http://127.0.0.1:5173'],
}));
app.use(bodyParser.json({ limit: '20mb' }));

// Reuse a single browser instance for performance
let browserInstance = null;
async function getBrowser() {
    if (!browserInstance) {
        browserInstance = await puppeteer.launch({
            headless: 'new',
            args: [
                // Fix 5: Usunięto --disable-web-security i --allow-running-insecure-content
                '--no-sandbox',
                '--disable-setuid-sandbox',
                '--disable-dev-shm-usage',
                '--font-render-hinting=none',
                '--force-color-profile=srgb',
            ],
        });
        // Clear cached instance if browser disconnects unexpectedly
        browserInstance.on('disconnected', () => { browserInstance = null; });
    }
    return browserInstance;
}

app.post('/generate-pdf', async (req, res) => {
    const { html, filename } = req.body;

    if (!html || typeof html !== 'string') {
        return res.status(400).json({ error: 'Missing HTML content' });
    }

    let page;
    try {
        const browser = await getBrowser();
        page = await browser.newPage();

        // Fix 1: Wyłącz JavaScript — PDF nie wymaga JS, eliminuje wektor SSRF
        await page.setJavaScriptEnabled(false);

        // Fix 2: Blokuj requesty sieciowe — zezwól tylko na zasoby inline (data:, blob:)
        await page.setRequestInterception(true);
        page.on('request', (req) => {
            const url = req.url();
            if (url.startsWith('data:') || url.startsWith('blob:')) {
                req.continue();
            } else {
                req.abort('blockedbyclient');
            }
        });

        // Viewport matching A4 at 96 dpi so all mm-based layouts render correctly
        await page.setViewport({ width: 794, height: 1123, deviceScaleFactor: 2 });

        // JS wyłączony — domcontentloaded wystarczy (nie czekamy na sieć)
        await page.setContent(html, {
            waitUntil: 'domcontentloaded',
            timeout: 45_000,
        });

        // Extra pause for font swap / final layout
        await new Promise(r => setTimeout(r, 800));

        const pdfBuffer = await page.pdf({
            format: 'A4',
            landscape: false,
            printBackground: true,
            preferCSSPageSize: false,
            margin: { top: '0', right: '0', bottom: '0', left: '0' },
        });

        await page.close();

        const safeFilename = (filename || 'oferta-eliton-prime.pdf')
            .replace(/[^a-z0-9\-_.() ]/gi, '_');

        res.set({
            'Content-Type': 'application/pdf',
            'Content-Length': pdfBuffer.length,
            'Content-Disposition': `attachment; filename="${safeFilename}"`,
            'Cache-Control': 'no-store',
        });

        res.send(pdfBuffer);

    } catch (error) {
        if (page) await page.close().catch(() => {});
        console.error('PDF Generation Error:', error);
        res.status(500).json({ error: 'Error generating PDF', detail: error.message });
    }
});

// Fix 3: Nasłuchuj tylko na localhost — nie wystawiaj portu na sieć LAN
app.listen(PORT, '127.0.0.1', () => {
    console.log(`PDF Server running on http://127.0.0.1:${PORT}`);
});
