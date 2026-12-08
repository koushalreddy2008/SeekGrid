#include "inverted_index.h"
#include <algorithm>

using namespace std;
//-----add document-------
void InvertedIndex::addDocument(
    int documentId,
    const vector<string>& tokens
) {
    removeDocument(documentId);
    unordered_map<string, int> frequencies;

    size_t documentLength = 0;
    
    for(const string& token: tokens){
        if(token.empty()){
            continue;
        }
        frequencies[token]++;
        documentLength++;
    }

    documentLengths[documentId]= documentLength;
    totalDocumentLength+=documentLength;

    vector<string>uniqueTerms;
    for (const auto& entry : frequencies){
        const string& term= entry.first;
        int frequency= entry.second;

        postings[term].push_back(documentId);
        termFrequencies[term][documentId] = frequency;
        uniqueTerms.push_back(term);
        
    }
    documentuniqueTerms[documentId] = uniqueTerms;
}


//----remove document-------

void InvertedIndex::removeDocument(int documentId) {

    auto documentIt = documentLengths.find(documentId);

    if (documentIt == documentLengths.end()) {
       return;
    }

    totalDocumentLength -= documentIt->second;
    auto termsIt = documentuniqueTerms.find(documentId);
    if (termsIt != documentuniqueTerms.end()) {
        for (const string& term : termsIt->second) {
            auto postingIt = postings.find(term);
             if (postingIt != postings.end()) {

                auto& ids = postingIt->second;

                ids.erase(
                    remove(
                        ids.begin(),
                        ids.end(),
                        documentId
                    ),
                    ids.end()
                );

                if (ids.empty()) {
                    postings.erase(postingIt);
                }
            }
            auto frequencyIt = termFrequencies.find(term);
            if (frequencyIt != termFrequencies.end()) {

                frequencyIt->second.erase(documentId);

                if (frequencyIt->second.empty()) {
                    termFrequencies.erase(frequencyIt);
                }
            }
        }

        documentuniqueTerms.erase(termsIt);
    }

    documentLengths.erase(documentIt);
}


//------get postings--------

const vector<int>& InvertedIndex::getPostings(
    const string& term
) const {
    static const vector<int> emptyResult;
    auto it = postings.find(term);
    if (it == postings.end()) {
    return emptyResult;
   }
   return it->second;
}

//----get term frequency

int InvertedIndex::getTermFrequency(
    const string& term,
    int documentId
) const {
    auto termIt = termFrequencies.find(term);

if (termIt == termFrequencies.end()) {
    return 0;
}
auto documentIt = termIt->second.find(documentId);

if (documentIt == termIt->second.end()) {
    return 0;
}

return documentIt->second;
}


// ----get document frequency-------

size_t InvertedIndex::getDocumentFrequency(
    const string& term
) const {
    auto it = postings.find(term);
    if (it == postings.end()) {
    return 0;
}
return it->second.size();
}


//-------get document length------

size_t InvertedIndex::getDocumentLength(
    int documentId
) const {
    auto it = documentLengths.find(documentId);
    if (it == documentLengths.end()) {
    return 0;
}
return it->second;
}


//-----get document count-----------

size_t InvertedIndex::getDocumentCount() const {

    return documentLengths.size();
}

//--------get average document length------

double InvertedIndex::getAverageDocumentLength() const {
    if (documentLengths.empty()) {
    return 0.0;
}
return static_cast<double>(totalDocumentLength) /
       static_cast<double>(documentLengths.size());


}

//--------get vocabulary--------

vector<string> InvertedIndex::getVocabulary() const {

    vector<string> vocabulary;

    for (const auto& entry : postings) {
        vocabulary.push_back(entry.first);
    }

    // Sort vocabulary alphabetically.
    sort(
        vocabulary.begin(),
        vocabulary.end()
    );

    return vocabulary;
}

//-----check whether term exists--------

bool InvertedIndex::containsTerm(
    const string& term
) const {

    return postings.find(term) != postings.end();
}





     

    