#ifndef BM25_H
#define BM25_H

#include <string>
#include <vector>
#include "inverted_index.h"

using namespace std;

class BM25{

private:

  double k1;
  double b;

public:

  explicit BM25(
        double k1 = 1.5,
        double b = 0.75
    );

    double score(
    const vector<string>& queryTokens,
    int documentId,
    const InvertedIndex& index
) const;


};
#endif;
