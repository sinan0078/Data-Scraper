# Research dashboard

Use the repository root on Vercel with the Other preset and no build command. Vercel serves public/index.html and runs api/search.js on Node. Run vercel dev locally. No API keys are required.

Search sends the topic to Hacker News via Algolia and returns up to 50 stories. Results may be cached for five minutes. Select a bar to highlight a row. Stars are stored in the current browser, with separate example and live collections. CSV exports the filtered table.

The legacy Python directory runs separately. This dashboard does not start its scheduler, invoke Celery, or display MongoDB records.

## Social sources
Set REDDIT_CLIENT_ID, REDDIT_CLIENT_SECRET and REDDIT_USER_AGENT (descriptive app/version and Reddit contact) for an approved Reddit OAuth client with application-only access. Set X_BEARER_TOKEN for an X developer app with recent search access. Use Vercel server variables for the intended environment and redeploy. The preview works without these using Hacker News. No scraping fallback is used. X returns likes and replies, Reddit returns scores and comments. Before sharing configured endpoints publicly, restrict access and configure provider spending limits. Run node --test tests/social.test.js for mocked provider checks.

## Local analysis
The browser classifies English titles or X post text using logistic regression with binary word features. Scores within ±0.65 log odds are marked unclear. This measures wording, not public opinion. The model was trained on reviews, not validated for social media. It does not call a hosted LLM. Run python scripts/train.py with scikit-learn to regenerate public/model.json.

Training data adapted into model weights from Kotzias, D. (2015), Sentiment Labelled Sentences, UCI Machine Learning Repository, https://doi.org/10.24432/C57604, licensed under CC BY 4.0 https://creativecommons.org/licenses/by/4.0/.
