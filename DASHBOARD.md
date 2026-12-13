# Research dashboard

Use the repository root on Vercel with the Other preset and no build command. Vercel serves public/index.html and runs api/search.js on Node. Run vercel dev locally. No API keys are required.

Search sends the topic to Hacker News via Algolia and returns up to 50 stories. Results may be cached for five minutes. Select a bar to highlight a row. Stars are stored in the current browser, with separate example and live collections. CSV exports the filtered table.

The legacy Python directory runs separately. This dashboard does not start its scheduler, invoke Celery, or display MongoDB records.
