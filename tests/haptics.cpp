#include "../firmware/haptics.h"
#include <cassert>
#include <cstdio>
struct Motor {
  float level=0;
  int starts=0,stops=0;
  float pulses[3]{};
  void set_level(float v){
    assert(v>=0 && v<=1);
    if(!level && v){assert(starts<3);pulses[starts++]=v;}
    if(level && !v) ++stops;
    level=v;
  }
};
int main(){
  const int expected[]={0,1,1,2,1,1,1,3,3,3};
  for(int power=-1;power<=101;power++){
    for(int pattern=0;pattern<=tx86::Haptics::count;pattern++){
      Motor m;
      tx86::Haptics h;
      uint32_t base=0xffffffd0;
      h.start(pattern,80,power,base,m);
      if(pattern<=0||pattern>=10||power<1||power>100){
        assert(!m.level && !m.starts);continue;
      }
      h.start(4,80,100,base+1,m);
      int on=0;
      for(unsigned t=0;t<600;t+=5){
        float before=m.level;
        h.tick(base+t,m);
        assert(m.level<=power/100.f+0.00001f);
        if(m.level)on+=5;
        if(t && t<120 && pattern==5)assert(before<m.level);
        if(t && t<120 && pattern==6)assert(before>m.level);
      }
      assert(!m.level && m.starts==expected[pattern] && m.stops==m.starts);
      assert(on<=160);
      if(pattern==1)assert(on==80);
      if(pattern==9)assert(m.pulses[0]<m.pulses[1] && m.pulses[1]<m.pulses[2]);
      if(pattern==8)assert(m.pulses[0]>m.pulses[1] && m.pulses[1]>m.pulses[2]);
    }
  }
  puts("PASS PWM limits, ramps, steps, heartbeat, zero, overlap, wraparound, motor off");
}
