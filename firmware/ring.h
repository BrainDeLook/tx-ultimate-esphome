#pragma once
#include "esphome/components/light/addressable_light.h"
#include "esphome/components/light/esp_hsv_color.h"
#include "esphome/components/select/select.h"
#include <array>
#include <cmath>
#include <cstring>
#include "panel_map.h"
#include "scenes.h"

namespace tx86 {
using namespace esphome;
using Light = light::LightState;
using Selector = select::Select;
using Pixels = std::array<uint64_t, 56>;

// The editor keeps OFF distinct from "inherit" and retains the last colour
// and intensity when a pixel is turned off. Zero-initialized slots inherit.
struct Pixel {
  uint8_t r, g, b, level;
  bool on;

  static Pixel from(const light::LightColorValues &v) {
    return {to_uint8_scale(v.get_red()), to_uint8_scale(v.get_green()),
            to_uint8_scale(v.get_blue()), to_uint8_scale(v.get_brightness()), v.is_on()};
  }
  uint64_t pack() const {
    return (uint64_t(2 + on) << 32) | (uint64_t(level) << 24) |
           (uint64_t(r) << 16) | (uint64_t(g) << 8) | b;
  }
  static Pixel unpack(uint64_t x) {
    return {uint8_t(x >> 16), uint8_t(x >> 8), uint8_t(x),
            uint8_t(x >> 24), bool((x >> 32) & 1)};
  }
  void send(Light &dest, bool save) const {
    auto call = dest.make_call();
    call.set_state(on).set_brightness(level / 255.f).set_color_brightness(1.f)
        .set_rgb(r / 255.f, g / 255.f, b / 255.f)
        .set_transition_length(0).set_save(save).perform();
  }
};

class Ring {
 public:
  void setup(Light &relay, Light &live, Light &off, Light &on, Light &editor,
             light::AddressableLight &leds, Pixels &slots, Selector &profile,
             Selector &area, Selector &off_effect, Selector &on_effect) {
    relay_ = &relay;
    live_ = &live;
    base_[0] = &off;
    base_[1] = &on;
    editor_ = &editor;
    leds_ = &leds;
    slots_ = slots.data();
    profile_ = &profile;
    area_ = &area;
    effect_[0] = &off_effect;
    effect_[1] = &on_effect;
    // Register after restoration. Reflected HA state must not feed back
    // into the profiles, and switching the relay must not save the mirror.
    relay.add_remote_values_callback([this]() { refresh(); });
    for (auto *base : base_) {
      base->add_remote_values_callback([this]() { if (!syncing_) refresh(); });
    }
    live.add_remote_values_callback([this]() {
      if (syncing_) return;
      syncing_ = true;
      Pixel::from(live_->remote_values).send(*base_[active()], true);
      syncing_ = false;
      refresh();
    });
    editor.add_remote_values_callback([this]() {
      if (syncing_) return;
      const auto x = Pixel::from(editor_->remote_values).pack();
      selected([x](uint64_t &slot) { slot = x; });
      changed_[editing()] = true;
      dirty_ = true;
    });
    profile.add_on_state_callback([this](size_t) { load_editor(); });
    area.add_on_state_callback([this](size_t) { load_editor(); });
    for (auto *fx : effect_) {
      fx->add_on_state_callback([this](size_t) { dirty_ = true; });
    }
    refresh();
  }

  void clear(bool whole_profile) {
    if (!leds_) return;
    if (whole_profile) std::fill_n(slots_ + editing() * 28, 28, uint64_t(0));
    else selected([](uint64_t &value) { value = 0; });
    changed_[editing()] = true;
    load_editor();
    dirty_ = true;
  }

  optional<std::string> snapshot(unsigned bank) {
    if (!slots_ || !changed_[bank]) return {};
    changed_[bank] = false;
    return panel_map::encode(Pixel::from(base_[bank]->remote_values).pack(), slots_ + bank * 28);
  }

  bool paint(int bank, const std::string &pixels) {
    if (!slots_ || bank < 0 || bank > 1 || !panel_map::patch(slots_ + bank * 28, pixels)) return false;
    changed_[bank] = true;
    if (editing() == unsigned(bank)) load_editor();
    if (active() == unsigned(bank)) dirty_ = true;
    return true;
  }

  using Prefs=std::array<int,9>;
  Prefs prefs{0,1380,420,15,0xff8844,20,1,0,70};
  uint32_t night_mask=0x0FFFFFFFu;
  bool night=false;
  unsigned mode=0, tint=0, preset=0;
  uint32_t since=0, span=0, wake_at=0;
  bool waking=false;
  std::string schedule() const{
    std::string s;
    for(int n:prefs){if(!s.empty())s+=',';s+=std::to_string(n);}
    return s;
  }
  void refresh_levels(){dirty_=true;}
  void clock_tick(int minute){
    bool n=prefs[0]&&minute>=0&&(prefs[1]<prefs[2]?minute>=prefs[1]&&minute<prefs[2]:minute>=prefs[1]||minute<prefs[2]);
    if(n!=night){night=n;dirty_=true;}
  }
  float volume(float v)const{return night?std::min(v,float(prefs[5])):v;}
  void wake(uint32_t now){if(prefs[7]){wake_at=now;waking=true;}}
  void notify(int kind,int rgb,int seconds,int scene){
    mode=kind;tint=rgb;span=seconds*1000u;since=millis();preset=scene;
    transition_.choice=0;dirty_=true;
  }
  // An HA automation may switch the relay in response to the gesture.
  bool gesture_active(uint32_t stamp) const {
    return transition_.gesture && transition_.choice && stamp-transition_.start < transition_.hold+transition_.fade;
  }
  void trigger(uint32_t stamp, unsigned choice, unsigned hold, unsigned fade, unsigned level, bool gesture=false, unsigned lead=0) {
    transition_ = {stamp,choice,hold,fade,studio.gamma[(level*255+50)/100]/255.f,gesture,std::min(lead,std::min(hold,fade))};
    dirty_ = true;
  }

  // Append after the 16 slots to preserve existing selected indices.
  static constexpr unsigned PROFILE_FADE = 17;
  void fade_profile(uint32_t stamp, unsigned duration, bool preview, bool lit) {
    // Previews visit the opposite profile and return without touching the relay.
    const bool returning = preview && active() == unsigned(lit);
    trigger(stamp,PROFILE_FADE,returning ? 250 : duration,0,0);
    preview_return_ = preview ? (returning ? duration : 250) : 0;
    std::memcpy(fade_from_,sent_,sizeof(sent_));
    waking=false;
  }

  void render(uint32_t stamp, unsigned speed) {
    static uint32_t previous=stamp;
    static uint64_t phase100=0;
    phase100 += uint64_t(stamp-previous)*speed;
    previous=stamp;
    const uint64_t now=phase100/100;
    if (!leds_) return;
    float from_weight=0.f;
    unsigned bank=active();
    if (transition_.choice==PROFILE_FADE) {
      auto &tr=transition_;
      if(mode)tr.choice=0;
      else {
        unsigned elapsed=stamp-tr.start;
        if(preview_return_ && elapsed>=tr.hold){
          std::memcpy(fade_from_,sent_,sizeof(sent_));
          tr.start=stamp;
          tr.hold=preview_return_;
          preview_return_=0;
          elapsed=0;
          dirty_=true;
        }
        if(preview_return_)bank=1-bank;
        if(elapsed>=tr.hold){
          tr.choice=0;
          dirty_=true;
        }else{
          const float t=float(elapsed)/tr.hold;
          from_weight=1.f-t*t*(3.f-2.f*t);
        }
      }
    }
    const auto master = Pixel::from(base_[bank]->remote_values);
    const auto fx = master.on ? effect_[bank]->active_index().value_or(0) : 0;
    static unsigned seen=0,last=0;
    static uint64_t start=0;
    unsigned current=bank*32+fx;
    if(current!=last||seen!=studio.revision){
      start=now;last=current;seen=studio.revision;dirty_=true;
    }
    const auto blend=fx>=4?studio.sample(fx-4,now-start):Studio::Blend{};
    Studio::Blend overlay{};
    float weight=1.f;
    const unsigned age=stamp-since;
    if(mode && age>=span){mode=0;dirty_=true;}
    if(mode && mode==6 && preset)overlay=studio.sample(preset-1,age,1);
    if (!mode && transition_.choice && transition_.choice!=PROFILE_FADE) {
      auto &tr=transition_;
      const unsigned elapsed=stamp-tr.start, fade_start=tr.hold-tr.lead, total=fade_start+tr.fade;
      const unsigned slot=tr.choice-1;
      const unsigned period=studio.period(slot);
      if (elapsed>=total || !period) {
        tr.choice=0;
        dirty_=true; // Repaint even when returning to a static or dark profile.
      } else {
        overlay=studio.sample(slot,elapsed,1,tr.hold,tr.fade,tr.gesture);
        if (overlay.a) waking=false;  // The touch highlight must not cover the transition.
        if (elapsed>fade_start) {
          const float t=float(elapsed-fade_start)/tr.fade;
          weight=1.f-t*t*(3.f-2.f*t);
        }
      }
    }
    if(waking&&stamp-wake_at>=1500){waking=false;dirty_=true;}
    if (!dirty_ && fx==0 && !overlay.a && !mode && !waking && transition_.choice!=PROFILE_FADE) return;
    const float boost=waking?std::min(1.f,std::min((stamp-wake_at)/280.f,(1500-(stamp-wake_at))/700.f)):0.f;
    float progress=mode?float(age)/span:0.f;
    float alpha=mode?std::min(1.f,std::min(age/120.f,(span-age)/350.f)):0.f;
    float pulse=mode==2?.55f-.45f*cosf(age*.00418879f):mode==3?.55f-.45f*cosf(age*.010472f):1.f;
    const float night_level=studio.gamma[(prefs[3]*255+50)/100]/255.f;
    const bool lamp=night && prefs[6] && !bank && master.on;
    const float level=night?night_level:1.f;
    const float gain=studio.gamma[(prefs[8]*255+50)/100]/255.f;
    if (dirty_) {
      for (int i = 0; i < 28; i++) {
        const auto x = slots_[bank * 28 + i];
        const Pixel p = x ? Pixel::unpack(x) : master;
        const float k = master.on && p.on ? master.level / 255.f * (x ? p.level / 255.f : 1.f) : 0.f;
        const uint8_t rgb[] = {p.r, p.g, p.b};
        for (int c = 0; c < 3; ++c) {
          linear_[i][c] = 255.f * powf(k * rgb[c] / 255.f, 1.6f);

        }
        energy_[i] = 255.f * powf(k, 1.6f);
      }
      dirty_ = false;
    }
    const float breath = fx == 1 ? powf(.62f + .38f * cosf((now % 5000) * .00125663706f), 1.6f) : 1.f;
    const float offset = fx == 2 ? (now % 5040) / 180.f : 0.f;
    const int shift = int(offset);
    const float t = offset - shift;
    bool changed=!sent_once_;
    const float mix = t*t*(3.f-2.f*t);
    for (int i = 0; i < 28; i++) {
      const int a = (i + 28 - shift) % 28;
      const int b = (a + 27) % 28;
      uint8_t result[3];
      for (int c = 0; c < 3; ++c) {
        float v = breath * (linear_[a][c] + (linear_[b][c] - linear_[a][c]) * mix);
        if (blend.a) {
          const float x=studio.gamma[blend.a->rgb[i][c]], y=studio.gamma[blend.b->rgb[i][c]];
          v=(x+(y-x)*blend.t)*studio.gamma[master.level]/255.f;
        } else if (fx == 3) {
          const float phase = (now % 10240) / 10240.f + i / 28.f - c / 3.f;
          const float wave = .5f + .5f * cosf(6.2831853f * phase);
          v = energy_[i] * wave * wave;
        }
        const int shiftc=16-8*c;
        if(lamp) v=(night_mask & (1u<<i)) ? studio.gamma[(prefs[4]>>shiftc)&255] : 0.f;
        if (!mode && overlay.a) {
          const float x=studio.gamma[overlay.a->rgb[i][c]], y=studio.gamma[overlay.b->rgb[i][c]];
          const float top=(x+(y-x)*overlay.t)*transition_.gain;
          v+=(top-v)*weight;
        }
        if(mode){
          float top=studio.gamma[(tint>>shiftc)&255]*pulse;
          if(mode==4)top*=std::clamp((1.f-progress)*28-i,0.f,1.f);
          if(mode==5)top*=progress*progress;
          if(mode==6 && overlay.a){
            const float x=studio.gamma[overlay.a->rgb[i][c]],y=studio.gamma[overlay.b->rgb[i][c]];
            top=x+(y-x)*overlay.t;
          }
          v+=(top*gain-v)*alpha;
        }else if(waking && master.on && (!lamp || (night_mask & (1u<<i)))){
          v+=std::max(0.f,studio.gamma[c==0?255:c==1?186:112]*.6f-v)*boost;
        }
        v*=level;
        if(from_weight>0.f)v+=(fade_from_[i][c]-v)*from_weight;
        // A fixed fractional intensity must produce a stable LED value.
        // Small hysteresis only on moving, near-black channels.
        const int last=sent_[i][c];
        const bool keep=(fx || overlay.a) && v>0.f && v<10.f && fabsf(v-last)<.62f;
        result[c]=keep ? last : uint8_t(std::clamp(int(v+.5f),0,255));
        changed |= last!=result[c];
        sent_[i][c]=result[c];
      }
      (*leds_)[i].set_raw(Color(result[0],result[1],result[2]));
    }
    if(changed) leds_->schedule_show();
    sent_once_=true;
  }

 private:
  unsigned active() const { return relay_->remote_values.is_on(); }
  size_t editing() const { return profile_->active_index().value_or(0); }
  template<class F> void selected(F fn) {
    // T5-86, zero-based order: top 20..26, right 27,0..5, bottom 6..12, left 13..19.
    const auto area = area_->active_index().value_or(0);
    constexpr int first[] = {20, 27, 6, 13};
    const int start = area < 4 ? first[area] : int(area - 4);
    for (int i = 0; i < (area < 4 ? 7 : 1); ++i)
      fn(slots_[editing() * 28 + (start + i) % 28]);
  }
  void load_editor() {
    // For a mixed side, preview the first LED. Merely switching the
    // selector must never overwrite any of the other pixels.
    uint64_t first = 0;
    bool seen = false;
    selected([&](uint64_t value) { if (!seen) { first = value; seen = true; } });
    Pixel preview = Pixel::from(base_[editing()]->remote_values);
    preview.level = 255;
    preview.on = true;
    if (first) preview = Pixel::unpack(first);
    syncing_ = true;
    preview.send(*editor_, false);
    syncing_ = false;
  }
  void refresh() {
    changed_[0] = changed_[1] = true;
    syncing_ = true;
    Pixel::from(base_[active()]->remote_values).send(*live_, false);
    syncing_ = false;
    load_editor();
    dirty_ = true;
  }
  struct Transition {
    uint32_t start;
    unsigned choice,hold,fade;
    float gain;
    bool gesture;
    unsigned lead;
  } transition_{};
  Light *relay_{}, *live_{}, *base_[2]{}, *editor_{};
  Selector *profile_{}, *area_{}, *effect_[2]{};
  light::AddressableLight *leds_{};
  uint64_t *slots_{};
  float linear_[28][3]{}, energy_[28]{};
  uint8_t sent_[28][3]{}, fade_from_[28][3]{};
  unsigned preview_return_{};
  bool sent_once_{};
  bool syncing_{false}, dirty_{false};
  bool changed_[2]{};
};
}  // namespace tx86
inline tx86::Ring tx_ring;

