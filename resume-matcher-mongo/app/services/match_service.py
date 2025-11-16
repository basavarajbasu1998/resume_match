from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
from .pdf_service import preprocess_text

def calculate_similarity(requirement: str, resume: str) -> float:
    req_processed = preprocess_text(requirement)
    res_processed = preprocess_text(resume)

    vectorizer = TfidfVectorizer(stop_words="english", max_features=1000, ngram_range=(1,2))
    tfidf = vectorizer.fit_transform([req_processed, res_processed])
    similarity = cosine_similarity(tfidf[0:1], tfidf[1:2])[0][0]
    return round(similarity * 100, 2)
