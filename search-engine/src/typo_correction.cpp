
#include "typo_correction.h"
#include "tokenizer.h"

#include <algorithm>
#include <unordered_set>


// ========================================
// LEVENSHTEIN DISTANCE
// ========================================

std::size_t TypoCorrection::levenshteinDistance(
    const std::string& first,
    const std::string& second
) {


    std::size_t m = first.size();

    std::size_t n = second.size();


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

    std::vector<std::size_t> previous(n + 1);


    // Current DP row.

    std::vector<std::size_t> current(n + 1);


    // Base case.

    for (std::size_t j = 0; j <= n; j++) {

        previous[j] = j;

    }


    // Fill DP table row by row.

    for (std::size_t i = 1; i <= m; i++) {


        current[0] = i;


        for (std::size_t j = 1; j <= n; j++) {


            // No operation is needed if
            // both characters are equal.

            std::size_t cost =
                (first[i - 1] == second[j - 1])
                ? 0 : 1;


            // Three possible operations.

            std::size_t deletion =
                previous[j] + 1;


            std::size_t insertion =
                current[j - 1] + 1;


            std::size_t substitution =
                previous[j - 1] + cost;


            // Choose the minimum operation cost.

            current[j] = std::min({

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

std::vector<
    std::pair<std::string, std::size_t>
>
TypoCorrection::suggestCorrections(

    const std::string& query,

    const std::vector<std::string>& vocabulary,

    std::size_t maxDistance,

    std::size_t maxSuggestions

) {


    std::vector<
        std::pair<std::string, std::size_t>
    > suggestions;


    if (maxSuggestions == 0) {
        return suggestions;
    }


    std::string normalizedQuery =
        Tokenizer::normalizeToken(query);


    if (normalizedQuery.empty()) {
        return suggestions;
    }


    std::unordered_set<std::string> visited;


    // Compare the query with every vocabulary word.

    for (const std::string& word : vocabulary) {


        if (word == normalizedQuery) {
            continue;
        }


        // Avoid duplicate suggestions.

        if (!visited.insert(word).second) {
            continue;
        }


        std::size_t distance =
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

    std::sort(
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
