#ifndef INVERTED_INDEX_H
#define INVERTED_INDEX_H

#include <string>
#include <vector>
#include <unordered_map>
#include <cstddef>

using namespace std;

class InvertedIndex{

  private:
   
  unordered_map<string,vector<int>>postings;
  unordered_map<string,unordered_map<int,int>>termFrequencies;
  unordered_map<int,size_t>documentLengths;
  unordered_map<int,vector<string>>documentuniqueTerms;

  size_t totalDocumentLength=0;

  public:
    void addDocument(int documentId, const vector<string>& tokens);
    void removeDocument(int documentID);

     const vector<int>& getPostings(
     const string& term
    ) const;
   
     int getTermFrequency(
     const string& term,
     int documentId
    ) const;

    size_t getDocumentFrequency(const string& term) const;
     
    size_t getDocumentLength(int documentID) const;
       

    size_t getDocumentCount() const;

    double getAverageDocumentLength() const;

    vector<string> getVocabulary() const;

     bool containsTerm(
     const string& term
    ) const;

};
#endif
