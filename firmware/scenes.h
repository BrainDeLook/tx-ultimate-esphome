#pragma once
#include <nvs.h>
#include <algorithm>
#include "esphome/core/helpers.h"

namespace tx86 {
struct Frame {
  uint8_t ticks, curve, rgb[28][3];
};
struct Scene {
  uint8_t version, count, name[30];
  Frame frames[16];
  bool valid(size_t n) const {
    if(version!=1 || count>16 || n!=32+count*86 || (count&&!name[0]))return false;
    for(int i=0;i<count;i++){
      const auto &f=frames[i];
      if(f.ticks<2||f.ticks>200||f.curve>2)return false;
    }
    return true;
  }
};
static_assert(sizeof(Scene)==1408);
class Studio {
  nvs_handle_t db{};
  // NVS stays authoritative. Only the current base and overlay need stable pointers.
  struct Page { int id=-1; Scene scene{}; };
  Page cache[2]{};
  Scene scratch{};
  uint8_t headers[16][32]{};
  unsigned periods[16]{};
  static std::string key(int i){return "scene"+std::to_string(i);}
 public:
  static std::string encode(const uint8_t *p,size_t n){
    constexpr char alphabet[]="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
    std::string out;
    out.reserve(4*((n+2)/3));
    for(size_t i=0;i<n;i+=3){
      uint32_t v=uint32_t(p[i])<<16;
      if(i+1<n)v|=p[i+1]<<8;
      if(i+2<n)v|=p[i+2];
      out+=alphabet[v>>18];out+=alphabet[(v>>12)&63];
      out+=i+1<n?alphabet[(v>>6)&63]:'=';
      out+=i+2<n?alphabet[v&63]:'=';
    }
    return out;
  }
  bool read(int i,Scene &dest) const {
    size_t n=sizeof(Scene);
    return nvs_get_blob(db,key(i).c_str(),&dest,&n)==ESP_OK && n>=32 && dest.valid(n);
  }
  void refresh(int i){
    memcpy(headers[i],&scratch,32);
    periods[i]=0;
    for(int j=0;j<scratch.count;j++)periods[i]+=scratch.frames[j].ticks*50;
    for(auto &page:cache)if(page.id==i)page.id=-1;
    revision++;
  }
 public:
  unsigned revision{};
  float gamma[256]{};
  void setup(){
    for(int i=0;i<256;i++)gamma[i]=255.f*powf(i/255.f,1.6f);
    if(nvs_open("txstudio",NVS_READWRITE,&db)!=ESP_OK)return;
    for(int i=0;i<16;i++){
      if(!read(i,scratch))memset(&scratch,0,32);
      refresh(i);
    }
  }
  std::string directory(int start)const{
    std::string r="S1";
    for(int i=start;i<start+4;i++)r+=encode(headers[i],32);
    return r;
  }
  std::string request(int i,int token,int page,const std::string &body){
    const auto tag=std::to_string(token)+":";
    if(!db||i<0||i>15||token<1)return tag+"error";
    if(page>=0){
      if(!read(i,scratch))return tag+"error";
      const size_t n=scratch.count*86;
      if(page>7||page*172>=n)return tag+"error";
      return tag+encode(reinterpret_cast<const uint8_t*>(scratch.frames)+page*172,
                        std::min<size_t>(172,n-page*172));
    }
    if(page!=-1||body.size()>1880)return tag+"error";
    auto &incoming=scratch;
    const auto n=esphome::base64_decode(body,reinterpret_cast<uint8_t*>(&incoming),sizeof(Scene));
    if(n<32||!incoming.valid(n)||encode(reinterpret_cast<uint8_t*>(&incoming),n)!=body)return tag+"error";
    if(nvs_set_blob(db,key(i).c_str(),&incoming,n)!=ESP_OK||nvs_commit(db)!=ESP_OK)return tag+"error";

    refresh(i);
    return tag+"ok";
  }
  unsigned period(unsigned slot) const { return periods[slot]; }
  struct Blend {const Frame *a{}, *b{};float t{};};
  Blend sample(int i,uint64_t elapsed,unsigned layer=0,unsigned hold=0,unsigned fade=0,bool gesture=false,bool stop_last=true) {
    if(!periods[i])return {};
    auto &page=cache[layer];
    if(page.id!=i){
      page.id=-1;
      if(!read(i,page.scene))return {};
      page.id=i;
    }
    const auto &s=page.scene;
    if(hold){
      const Frame &last=s.frames[s.count-1];
      if(gesture ? (last.curve==2 && fade) : stop_last){
        // Relay movement ends at hold. Gestures keep their previous timing.
        // Exclude the final still frame from the motion duration.
        const unsigned moving=periods[i]-last.ticks*50;
        const unsigned finish=hold+(gesture?std::min(180u,fade/2):0u);
        if(elapsed>=finish)return {&last,&last,0.f};
        elapsed=elapsed*moving/finish;
      }else{
        elapsed=elapsed*periods[i]/hold;
      }
    }
    unsigned at=elapsed%periods[i];
    for(int j=0;j<s.count;j++){
      const auto &f=s.frames[j];
      unsigned ms=f.ticks*50;
      if(at<ms){
        float t=float(at)/ms;
        if(!f.curve)t=t*t*(3-2*t);
        if(f.curve==2)t=0;
        return {&f,&s.frames[(j+1)%s.count],t};
      }
      at-=ms;
    }
    return {};
  }
};
inline Studio studio;
}
