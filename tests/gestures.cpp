#include "../firmware/panel.h"
#include <cassert>
#include <initializer_list>
#include <cstdio>
using Swipe = TxPanel::Swipe;
static bool frame(TxPanel &p,unsigned now,unsigned len,unsigned code,unsigned pos=0){
  unsigned data[]={170,85,1,2,len,code,pos};
  for(unsigned i=0;i<5+(len==1?1:2);i++)
    if(p.receive(data[i],now))return true;
  return false;
}
int main(int argc,char **argv){
  for(unsigned mask=0;mask<4;mask++){
    for(unsigned code:{12u,13u}){
      TxPanel p;
      p.set_swipes(mask&1,mask&2);
      bool enabled=mask&(code==13?1:2);
      assert(frame(p,100,2,0,6)==!mask);
      assert(frame(p,289,3,code,2)==(mask&&!enabled));
      assert(p.swipe==(enabled?(code==13?Swipe::Left:Swipe::Right):Swipe::None));
      assert(!frame(p,290,1,7));
      assert(!p.poll(500));
    }
  }
  TxPanel p;
  p.set_swipes(true,true);
  assert(!frame(p,30,2,0,3)&&frame(p,70,1,3));
  assert(!frame(p,190,2,0,7)&&frame(p,244,1,11));
  assert(!frame(p,450,2,0,5)&&frame(p,520,2,4,5));
  assert(!frame(p,820,2,0,4)&&!p.poll(1119)&&p.poll(1120)&&!p.poll(1140));
  assert(!frame(p,2200,1,4));
  assert(!frame(p,2400,2,0,4)&&!frame(p,2470,3,12)&&p.swipe==Swipe::Right);
  assert(!frame(p,2610,2,0,4)&&!frame(p,2670,3,12)&&p.swipe==Swipe::Right);
  assert(!frame(p,2900,2,0,4));
  p.set_swipes(false,false);
  assert(!p.poll(3300));
  using Extra=TxPanel::Extra;
  for(unsigned mask=0;mask<16;mask++){
    TxPanel q;
    const bool twice=mask&4,hold=mask&8;
    q.configure(mask&1,mask&2,twice,hold,300,650,false);
    assert(frame(q,10,2,0,3)==!mask);
    assert(frame(q,70,1,3)==(mask&&!twice));
    assert(!q.poll(170));
    assert(frame(q,200,2,0,4)==!mask);
    assert(frame(q,270,1,4)==(mask&&!twice));
    assert((q.extra==Extra::Double)==twice);
    assert(!q.poll(600));
    assert(q.actions==(twice?0:2));
    unsigned before=q.actions;
    assert(frame(q,1000,2,0,3)==!mask);
    q.poll(1310);
    q.poll(1650);
    frame(q,1850,1,3);
    assert((q.extra==Extra::Hold)==hold);
    q.poll(2300);
    assert(q.actions==before+!hold);
  }
  TxPanel q;
  q.configure(true,true,true,true,250,700,false);
  assert(!frame(q,50,2,0,3)&&!frame(q,100,1,3));
  assert(!q.poll(349)&&q.poll(350));
  assert(!frame(q,500,2,0,3)&&!frame(q,1200,1,3)&&q.extra==Extra::Hold);
  assert(!frame(q,1400,2,0,3)&&!q.poll(7400)&&!frame(q,7500,1,3)&&q.extra==Extra::None);
  assert(!frame(q,7700,2,0,3)&&!frame(q,7800,3,13,1)&&q.swipe==Swipe::Left);
  assert(!frame(q,8000,2,0,4)&&!frame(q,8100,1,4));
  q.configure(false,false,false,false,300,650,false);
  assert(!q.poll(9000)&&frame(q,9100,2,0,4));
  q.configure(false,false,true,true,300,650,false);
  assert(!frame(q,0xffffff00u,2,0,3)&&!frame(q,0xffffffb0u,1,3));
  assert(!frame(q,20,2,0,3)&&!frame(q,90,1,3)&&q.extra==Extra::Double);

  if(argc==2){
    auto f=fopen(argv[1],"r");assert(f);
    TxPanel plain,enabled;
    enabled.set_swipes(true,true);
    unsigned t,l,c,x,n=0,swipes=0,prev=0;
    while(fscanf(f,"%u%u%u%u",&t,&l,&c,&x)==4){
      if(t-prev>=300)enabled.poll(t);
      auto before=enabled.actions;
      frame(plain,t,l,c,x);
      bool relay=frame(enabled,t,l,c,x);
      if(l==3){
        assert(!relay&&enabled.actions==before);
        assert(enabled.swipe==(c==12?Swipe::Right:Swipe::Left));
        ++swipes;
      }
      n++;prev=t;
    }
    enabled.poll(prev+320);
    printf("%u frames, %u swipes, %u -> %u relay actions\n",n,swipes,plain.actions,enabled.actions);
    assert(swipes==18 && plain.actions==enabled.actions+swipes);
  }
  puts("PASS");
}
