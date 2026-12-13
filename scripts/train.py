"""Run from repo root with Python 3 and scikit-learn. See DASHBOARD.md."""
import io
import json
import urllib.request
import zipfile
from pathlib import Path
from sklearn.feature_extraction.text import CountVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import cross_val_score

url = "https://archive.ics.uci.edu/static/public/331/sentiment+labelled+sentences.zip"
archive = zipfile.ZipFile(io.BytesIO(urllib.request.urlopen(url, timeout=30).read()))
samples = [line.rsplit("\t", 1) for name in archive.namelist()
           if name.endswith("_labelled.txt") and not name.startswith("__")
           for line in archive.read(name).decode().splitlines() if "\t" in line.strip()]
texts, labels = zip(*samples)
vectorizer = CountVectorizer(binary=True, min_df=4, token_pattern=r"[a-z]+")
x = vectorizer.fit_transform(texts)
model = LogisticRegression(max_iter=500)
print("Five-fold review accuracy, fixed vocabulary:", cross_val_score(model, x, labels).mean())
model.fit(x, labels)
weights = {term: round(float(w), 3) for term, w in zip(vectorizer.get_feature_names_out(), model.coef_[0])}
Path("public/model.json").write_text(json.dumps([float(model.intercept_[0]), weights]))
