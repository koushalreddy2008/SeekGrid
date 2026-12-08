
#ifndef TYPO_CORRECTION_H
#define TYPO_CORRECTION_H

#include <string>
#include <vector>
#include <utility>
#include <cstddef>

using namespace std;

class TypoCorrection {

public:

    // Calculate Levenshtein edit distance.
    static size_t levenshteinDistance(
        const string& first,
        const string& second
    );

    // Find the closest matching words
    // from the search engine vocabulary.
    static vector<pair<string, size_t>> suggestCorrections(

        const string& query,

        const vector<string>& vocabulary,

        size_t maxDistance = 2,

        size_t maxSuggestions = 5

    );

};

#endif
