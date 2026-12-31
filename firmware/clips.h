#pragma once
#include "scenes.h"
#include "esphome/components/speaker/tx_level.h"
#include <esp_partition.h>
#include <esp_crc.h>
#include <nvs.h>
#include "esphome/core/helpers.h"
#include "esphome/components/speaker/speaker.h"
namespace tx86 {
struct SoundIndex {
  char signature[8];
  uint32_t lengths[7];
  uint32_t crc;
};
static_assert(sizeof(SoundIndex)==40);
class Clips {
  static constexpr unsigned block=1536, limit=48000;
  nvs_handle_t db{};
  // The two relay clips stay in NVS. Gesture clips use the unused tail of
  // tx_audio only if the verified stock bank ends before it.
  static constexpr unsigned start=0x88000, stride=0xc000, slots=7;
  static_assert(start+10*stride==0x100000 && limit<=stride);
  bool space=false;
  static unsigned address(unsigned s,unsigned b){return start+((s-2)*2+b)*stride;}
  uint32_t meta[slots]{};
  const char *keys[slots]={"off","on","tap","left","right","double","hold"};
  int session{}, target=-1, next{}, total{};
  unsigned slot{}, bank{}, remaining{}, index{}, cursor{}, used{};
  int16_t pcm[800];
  Leveler leveler;
  const esp_partition_t *sounds{};
  SoundIndex directory{};
  unsigned offset{};
  bool original{};
  bool load_sounds(){
    sounds=esp_partition_find_first(ESP_PARTITION_TYPE_DATA, ESP_PARTITION_SUBTYPE_ANY,"tx_audio");
    if(!sounds || esp_partition_read(sounds,0,&directory,sizeof(directory))!=ESP_OK ||
       memcmp(directory.signature,"TX17PCM2",8)) return false;
    size_t size=sizeof(directory);
    for(auto len:directory.lengths){
      if(len<320 || len>160000 || (len&1) || size+len>sounds->size)return false;
      size+=len;
    }
    uint32_t crc=esp_crc32_le(0,reinterpret_cast<const uint8_t*>(&directory),36);
    for(size_t pos=sizeof(directory);pos<size;pos+=sizeof(pcm)){
      size_t n=std::min(sizeof(pcm),size-pos);
      if(esp_partition_read(sounds,pos,pcm,n)!=ESP_OK)return false;
      crc=esp_crc32_le(crc,reinterpret_cast<const uint8_t*>(pcm),n);
    }
    space=crc==directory.crc && size<=start && sounds->size>=start+10*stride;
    return crc==directory.crc;
  }
  uint32_t deadline{};
  static std::string key(unsigned s,unsigned b,unsigned i){
    return "c"+std::to_string(s*100+b*40+i);
  }
  bool commit(int s,uint32_t m){
    if(nvs_set_u32(db,keys[s],m)!=ESP_OK || nvs_commit(db)!=ESP_OK) return false;
    meta[s]=m;
    return true;
  }
 public:
  void setup(){
    if(!load_sounds()){
      sounds=nullptr;
      ESP_LOGW("clips","No valid local sound bank. Custom clips remain available.");
    }
    if(nvs_open("txclips",NVS_READWRITE,&db)!=ESP_OK) return;
    for(int s=0;s<(space?7:2);s++){
      uint32_t m=0;
      if(nvs_get_u32(db,keys[s],&m)==ESP_OK && m<=limit*2+1 && !(m&2)) meta[s]=m;
    }
  }
  bool available(unsigned s) const {return s<slots && (meta[s]>>1)>0;}
  std::string gesture_status() const {
    if(!space || !db)return "disabled";
    char out[48];
    snprintf(out,sizeof(out),"%u,%u,%u,%u,%u",unsigned(meta[2]>>1),unsigned(meta[3]>>1),
      unsigned(meta[4]>>1),unsigned(meta[5]>>1),unsigned(meta[6]>>1));
    return out;
  }
  std::string status(int token=0,int part=0) const {
    nvs_stats_t st{};
    nvs_get_stats(nullptr,&st);
    char out[96];
    snprintf(out,sizeof(out),"%u,%u,%d,%d,%u,%u,%u",unsigned(meta[0]>>1),unsigned(meta[1]>>1), token,part,
      unsigned(esp_get_free_heap_size()),unsigned(esp_get_minimum_free_heap_size()),unsigned(st.free_entries));
    return out;
  }
  // Write the inactive bank first. Only the final metadata write makes it audible.
  bool upload(int s,int token,int pos,int size,const std::string &data){
    if(!db||s<0||s>=(space?7:2)||token<1||pos<0||size<0||size>int(limit)||(size&1))return false;
    if(pos==0){
      target=s;session=token;next=0;total=size;
      if(!size){target=-1;return data.empty() && commit(s,meta[s]&1);}
    }
    if(s!=target||token!=session||pos!=next||size!=total||pos>=size)return false;
    const unsigned n=std::min(block,unsigned(size-pos));
    if(data.size()!=4*((n+2)/3))return false;
    static uint8_t buf[block+1];
    if(esphome::base64_decode(data,buf,sizeof(buf))!=n)return false;
    const unsigned b=1-(meta[s]&1);
    if(s>=2){
      const unsigned base=address(s,b);
      if(!pos && esp_partition_erase_range(sounds,base,((size+4095)/4096)*4096)!=ESP_OK)return false;
      if(esp_partition_write(sounds,base+pos,buf,n)!=ESP_OK)return false;
      uint8_t verify[128];
      for(unsigned i=0;i<n;i+=sizeof(verify)){
        size_t count=std::min<unsigned>(sizeof(verify),n-i);
        if(esp_partition_read(sounds,base+pos+i,verify,count)!=ESP_OK || memcmp(buf+i,verify,count))return false;
      }
    }else if(nvs_set_blob(db,key(s,b,pos/block).c_str(),buf,n)!=ESP_OK)return false;
    next+=n;
    if(next<total)return true;
    target=-1;
    return commit(s,(size<<1)|b);
  }
  std::string export_page(int s,int page){
    if(s<0||s>=(space?7:2)||page<0||page>=375)return "error";
    unsigned off=unsigned(page)*128;
    if(off>=(meta[s]>>1))return "error";
    static uint8_t buf[block];
    if(s>=2){
      unsigned bytes=std::min<unsigned>(128u,(meta[s]>>1)-off);
      if(esp_partition_read(sounds,address(s,meta[s]&1)+off,buf,bytes)!=ESP_OK)return "error";
      return Studio::encode(buf,bytes);
    }
    size_t n=sizeof(buf);
    if(nvs_get_blob(db,key(s,meta[s]&1,off/block).c_str(),buf,&n)!=ESP_OK || n<=off%block)return "error";
    return Studio::encode(buf+off%block,std::min<size_t>(128,n-off%block));
  }
  void begin(unsigned s,unsigned choice){
    leveler = Leveler{};
    slot=s;bank=meta[s]&1;remaining=meta[s]>>1;index=cursor=used=0;
    original=choice!=7 || (!remaining && s<2);
    if(!original && s>=2)offset=address(s,bank);
    if(original){
      unsigned selected=choice<7 ? choice : (s?3:1);
      offset=sizeof(directory);
      for(unsigned i=0;i<selected;i++)offset+=directory.lengths[i];
      remaining=sounds?directory.lengths[selected]:0;
    }
    deadline=esphome::millis()+remaining/32+1200;
  }
  bool pump(esphome::speaker::Speaker &speaker,float volume){
    if(int32_t(esphome::millis()-deadline)>=0)return true;
    if(cursor==used){
      if(!remaining)return true;
      used=std::min(block,remaining);
      cursor=0;
      if(original || slot>=2){
        if(esp_partition_read(sounds,offset,pcm,used)!=ESP_OK)return true;
        offset+=used;
      }else{
        size_t len=used;
        if(nvs_get_blob(db,key(slot,bank,index++).c_str(),pcm,&len)!=ESP_OK||len!=used)return true;
      }
      remaining-=used;
      leveler.process(pcm, used/2, amplitude(volume*.01f));
    }
    cursor+=speaker.play(reinterpret_cast<uint8_t*>(pcm)+cursor,used-cursor,0);
    return !remaining && cursor==used;
  }
};
inline Clips clips;
}
