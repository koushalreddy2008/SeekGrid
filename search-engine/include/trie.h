#ifndef TRIE_H
#define TRIE_H

#include <string>
#include <vector>
#include <unordered_map>
#include <memory>

using namespace std;

class Trie {

private:

   struct Node {

    bool isEndOfWord = false;

    unordered_map<char, unique_ptr<Node>> children;

};

    Node root;
    void collectWords(
    const Node* node,
    string& currentWord,
    vector<string>& results,
    size_t limit
) const;



public:

    void insert(const string& word);

    vector<string> autocomplete(
    const string& prefix,
    size_t limit = 5
) const;

void clear();
};
#endif














