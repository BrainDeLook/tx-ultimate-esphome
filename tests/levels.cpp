#include "tx_level.h"
#include <cassert>
#include <cstdio>
#include <random>
#include <vector>
int main(int argc, char **argv){
  using namespace tx86;
  assert(i2s_volume(0)==0 && i2s_volume(1)==1);
  for(int i=1;i<=100;i++) assert(i2s_volume(i*.01f)>=i2s_volume((i-1)*.01f));
  Leveler level;
  std::mt19937 rnd(1);
  for(int block=0;block<5000;block++){
    int16_t pcm[256];
    for(auto &x:pcm)x=int16_t(rnd())/(1+block%90);
    if(block%5==0)pcm[rnd()%256]=-32768;
    auto original=std::vector<int16_t>(pcm,pcm+256);
    level.process(pcm,256);
    for(unsigned i=0;i<256;i++){
      assert(int(pcm[i])*original[i]>=0);
      assert(std::abs(int(pcm[i]))>=std::abs(int(original[i])));
      assert(std::abs(int(pcm[i]))<=std::min(32768,4*std::abs(int(original[i]))));
    }
    level.process(pcm,256,0);
    for(auto x:pcm)assert(x==0);
  }
  puts("PASS gain limits, silence, polarity and slider");
  for(int i=1;i<argc;i++){
    auto f=fopen(argv[i],"rb"); assert(f);
    Leveler stream;
    double in=0,out=0;
    int peak=0,maxout=0;
    int16_t pcm[256];
    while(auto n=fread(pcm,2,256,f)){
      for(unsigned j=0;j<n;j++){in+=pcm[j]*pcm[j];peak=std::max(peak,std::abs(int(pcm[j])));}
      stream.process(pcm,n);
      for(unsigned j=0;j<n;j++){out+=pcm[j]*pcm[j];maxout=std::max(maxout,std::abs(int(pcm[j])));}
    }
    fclose(f);
    printf("%d: peak %d -> %d, RMS %+.2f dB\n",i,peak,maxout,10*log10(out/in));
  }
}
