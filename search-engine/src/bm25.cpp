#include "bm25.h"

#include <bits/stdc++.h>
using namespace std;


// ========================================
// BM25 CONSTRUCTOR
// ========================================

BM25::BM25(double k1Value, double bValue)
    : k1(k1Value), b(bValue) {

    // Validate parameter values.

    if (k1 < 0.0) {
        k1 = 1.5;
    }

    if (b < 0.0 || b > 1.0) {
        b = 0.75;
    }
}


// ========================================
// CALCULATE BM25 SCORE
// ========================================

double BM25::score(
    const vector<string>& queryTokens,
    int documentId,
    const InvertedIndex& index
) const {

    size_t totalDocuments = index.getDocumentCount();

    double averageLength = index.getAverageDocumentLength();

    size_t documentLength = index.getDocumentLength(documentId);

    // Avoid division by zero.

    if (totalDocuments == 0 || averageLength == 0.0) {
        return 0.0;
    }

    double totalScore = 0.0;

    // Avoid counting duplicate query terms twice.

    unordered_set<string> processedTerms;

    for (const string& term : queryTokens) {

        if (!processedTerms.insert(term).second) {
            continue;
        }

        // Get term frequency.

        int tf = index.getTermFrequency(term, documentId);

        if (tf == 0) {
            continue;
        }

        // Get document frequency.

        size_t df = index.getDocumentFrequency(term);

        if (df == 0) {
            continue;
        }

        // Calculate Inverse Document Frequency.

        double idf = log(
            1.0 +
            (static_cast<double>(totalDocuments - df) + 0.5) /
            (static_cast<double>(df) + 0.5)
        );

        // Calculate document length normalization.

        double lengthNormalization =
            1.0 - b +
            b * (
                static_cast<double>(documentLength) /
                averageLength
            );

        // Calculate the term frequency component.

        double numerator =
            static_cast<double>(tf) * (k1 + 1.0);

        double denominator =
            static_cast<double>(tf) +
            k1 * lengthNormalization;

        double termScore = idf * numerator / denominator;

        totalScore += termScore;
    }

    return totalScore;
}