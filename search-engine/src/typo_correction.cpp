
#include "typo_correction.h"
#include "tokenizer.h"

#include <algorithm>
#include <unordered_set>

using namespace std;


// ========================================
// LEVENSHTEIN DISTANCE
// ========================================

size_t TypoCorrection::levenshteinDistance(
    const string& first,
    const string& second
) {

    size_t m = first.size();
    size_t n = second.size();

    // If the first string is empty,
    // all characters must be inserted.
    if (m == 0) {
        return n;
    }

    // If the second string is empty,
    // all characters must be deleted.
    if (n == 0) {
        return m;
    }

    // Previous DP row.
    vector<size_t> previous(n + 1);

    // Current DP row.
    vector<size_t> current(n + 1);

    // Base case.
    for (size_t j = 0; j <= n; j++) {
        previous[j] = j;
    }

    // Fill DP table row by row.
    for (size_t i = 1; i <= m; i++) {

        current[0] = i;

        for (size_t j = 1; j <= n; j++) {

            // No operation is needed if
            // both characters are equal.
            size_t cost =
                (first[i - 1] == second[j - 1])
                ? 0 : 1;

            // Three possible operations.
            size_t deletion = previous[j] + 1;

            size_t insertion = current[j - 1] + 1;

            size_t substitution = previous[j - 1] + cost;

            // Choose the minimum operation cost.
            current[j] = min({
                deletion,
                insertion,
                substitution
            });
        }

        // Move current row into previous row.
        previous.swap(current);
    }

    return previous[n];
}


// ========================================
// SUGGEST CORRECTIONS
// ========================================

vector<pair<string, size_t>>
TypoCorrection::suggestCorrections(

    const string& query,

    const vector<string>& vocabulary,

    size_t maxDistance,

    size_t maxSuggestions

) {

    vector<pair<string, size_t>> suggestions;

    if (maxSuggestions == 0) {
        return suggestions;
    }

    string normalizedQuery =
        Tokenizer::normalizeToken(query);

    if (normalizedQuery.empty()) {
        return suggestions;
    }

    unordered_set<string> visited;

    // Compare the query with every vocabulary word.
    for (const string& word : vocabulary) {

        if (word == normalizedQuery) {
            continue;
        }

        // Avoid duplicate suggestions.
        if (!visited.insert(word).second) {
            continue;
        }

        size_t distance =
            levenshteinDistance(
                normalizedQuery,
                word
            );

        // Keep words within the allowed distance.
        if (distance <= maxDistance) {

            suggestions.push_back({
                word,
                distance
            });
        }
    }

    // Sort by edit distance first.
    // Alphabetical order breaks ties.
    sort(
        suggestions.begin(),
        suggestions.end(),

        [](const auto& a, const auto& b) {

            if (a.second != b.second) {
                return a.second < b.second;
            }

            return a.first < b.first;
        }
    );

    // Limit the number of suggestions.
    if (suggestions.size() > maxSuggestions) {
        suggestions.resize(maxSuggestions);
    }

    return suggestions;
}
