
#include "trie.h"
#include "tokenizer.h"

#include <algorithm>

using namespace std;


// ========================================
// INSERT WORD
// ========================================

void Trie::insert(const string& word) {

    string normalizedWord =
        Tokenizer::normalizeToken(word);

    if (normalizedWord.empty()) {
        return;
    }

    Node* current = &root;

    // Traverse each character.
    for (char ch : normalizedWord) {

        // Create a child if it does not exist.
        if (current->children.find(ch) ==
            current->children.end()) {

            current->children[ch] =
                make_unique<Node>();
        }

        current = current->children[ch].get();
    }

    // Mark the final node as a complete word.
    current->isEndOfWord = true;
}


// ========================================
// RECURSIVE WORD COLLECTION
// ========================================

void Trie::collectWords(
    const Node* node,
    string& currentWord,
    vector<string>& results,
    size_t limit
) const {

    if (results.size() >= limit) {
        return;
    }

    // If this node represents a complete word,
    // add it to the results.
    if (node->isEndOfWord) {
        results.push_back(currentWord);
    }

    // Get all child characters.
    vector<char> characters;

    for (const auto& child : node->children) {
        characters.push_back(child.first);
    }

    // Sort characters to generate predictable suggestions.
    sort(
        characters.begin(),
        characters.end()
    );

    // Visit each child.
    for (char ch : characters) {

        if (results.size() >= limit) {
            break;
        }

        currentWord.push_back(ch);

        collectWords(
            node->children.at(ch).get(),
            currentWord,
            results,
            limit
        );

        // Backtrack after returning from recursion.
        currentWord.pop_back();
    }
}


// ========================================
// AUTOCOMPLETE
// ========================================

vector<string> Trie::autocomplete(
    const string& prefix,
    size_t limit
) const {

    vector<string> results;

    if (limit == 0) {
        return results;
    }

    string normalizedPrefix =
        Tokenizer::normalizeToken(prefix);

    if (normalizedPrefix.empty()) {
        return results;
    }

    const Node* current = &root;

    // Traverse the prefix.
    for (char ch : normalizedPrefix) {

        auto it = current->children.find(ch);

        // Prefix does not exist.
        if (it == current->children.end()) {
            return results;
        }

        current = it->second.get();
    }

    // We have reached the prefix node.
    // Now collect all complete words below it.
    string currentWord = normalizedPrefix;

    collectWords(
        current,
        currentWord,
        results,
        limit
    );

    return results;
}


// ========================================
// CLEAR TRIE
// ========================================

void Trie::clear() {

    root = Node{};

}
