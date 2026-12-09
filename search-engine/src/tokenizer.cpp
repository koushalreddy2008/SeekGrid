#include "tokenizer.h"
#include <cctype>

using namespace std;

string Tokenizer::normalizeToken(const string& token){
    string result;
    for(unsigned char ch: token){
       
        if(isalnum(ch)){
            result+= static_cast<char>(tolower(ch));
        }
        else if((ch=='+'|| ch=='#') && !result.empty() ){
            result+=static_cast<char>(ch);
        }
    }
    return result;
}

  vector<string> Tokenizer::tokenize(const string& text){
    vector<string>tokens;
    string current_token;
    for(unsigned char ch:text){
        if(isalnum(ch)){
            current_token+= static_cast<char>(tolower(ch));
        }
        else if ((ch == '+' || ch == '#') && !current_token.empty()) {

         current_token += static_cast<char>(ch);

        }
        else{
            if(!current_token.empty()){
                tokens.push_back(current_token);
                current_token.clear();
            }
        }
    }
    if(!current_token.empty()){
        tokens.push_back(current_token);
    }
    return tokens;
  }