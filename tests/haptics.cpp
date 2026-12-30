#include "../firmware/haptics.h"
#include <cassert>
#include <cstdio>
struct Motor {
  bool on=false;
  int starts=0,stops=0;
  void turn_on(){ assert(!on);on=true;starts++; }
  void turn_off(){ assert(on);on=false;stops++; }
};
int main(){
  const int expected[]={0,1,1,2,1,2,2,3,3,3};
  for(int pattern=0;pattern<tx86::Haptics::count;pattern++){
    Motor m;
    tx86::Haptics h;
    uint32_t base=0xffffffd0;
    h.start(pattern,80,base,m);
    if(pattern)h.start(4,80,base+1,m);
    int on=0;
    for(unsigned t=0;t<600;t++){
      h.tick(base+t,m);
      if(m.on)++on;
    }
    assert(!m.on && m.starts==expected[pattern] && m.stops==m.starts);
    assert(on<=160);
    if(pattern==1)assert(on==80);
    h.start(10,80,base+601,m);
    assert(!m.on);
  }
  puts("PASS all patterns, disabled, overlap, wraparound, motor off");
}
