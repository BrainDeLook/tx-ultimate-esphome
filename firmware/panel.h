#pragma once
#include <stdint.h>

class TxPanel {
 public:
  uint32_t downs{}, actions{}, blocked{}, frames{};
#ifdef ESP_LOGD
  // Capture RX only. Format after the burst so logging never delays the
  // first contact. The UART receiver and interval run on the same thread.
  void log_rx(uint32_t now) {
    if (!raw_size_ || now - last_byte_ < 3) return;
    char text[sizeof(raw_) * 2 + 1];
    ESP_LOGD("panel.rx", "t=%lu rx=%s%s", (unsigned long)last_byte_,
             esphome::format_hex_to(text, raw_, raw_size_), overflow_ ? "..." : "");
    raw_size_ = 0;
    overflow_ = false;
  }
#endif
  enum class Swipe : uint8_t { None, Left, Right };
  Swipe swipe{Swipe::None};
  enum class Extra : uint8_t { None, Double, Hold };
  Extra extra{Extra::None};
  void set_swipes(bool left, bool right) { configure(left,right,false,false,300,650,false); }
  void configure(bool left,bool right,bool twice,bool hold,uint32_t window,uint32_t duration,bool detached) {
    const unsigned mask = (left ? 1 : 0) | (right ? 2 : 0) | (twice ? 4 : 0) | (hold ? 8 : 0);
    if (mask==mask_ && window==window_ && duration==duration_ && detached==detached_) return;
    mask_=mask;
    window_=window;
    duration_=duration;
    detached_=detached;
    waiting_=pending_=false;
    phase_=Phase::Idle;
    swipe=Swipe::None;
    extra=Extra::None;
  }
  bool poll(uint32_t now) {
    extra=Extra::None;
    swipe=Swipe::None;
    if (waiting_ && (!pending_ || last_event_-first_up_ > window_) && now-first_up_ >= window_) {
      waiting_=false;
      ++actions;
      return true;
    }
    if (!pending_) return false;
    if (mask_ & 8) {
      // A missed UP looks just like a held finger. Never fire a hold on timeout.
      if (now-last_event_ >= 6000) pending_=false;
      return false;
    }
    if (now-last_event_ < 300) return false;
    pending_=false;
    if (!tap(last_event_)) return false;
    ++actions;
    return true;
  }
  bool receive(uint8_t value, uint32_t now) {
#ifdef ESP_LOGD
    if (raw_size_ < sizeof(raw_)) raw_[raw_size_++] = value;
    else overflow_ = true;
#endif
    swipe = Swipe::None;
    extra = Extra::None;
    static constexpr uint8_t header[] = {0xaa, 0x55, 1, 2};
    if (now - last_byte_ > 40) used_ = 0;
    last_byte_ = now;
    if (used_ < sizeof(header)) {
      used_ = value == header[used_] ? used_ + 1 : (value == 0xaa ? 1 : 0);
      return false;
    }
    if (used_ == 4 && (value < 1 || value > 3)) {
      used_ = value == 0xaa ? 1 : 0;
      return false;
    }
    frame_[used_++] = value;
    // The single relay only needs the event and position. Ignore trailing
    // checksum/padding, which varies between touch controller versions.
    if (used_ < (frame_[4] == 1 ? 6 : 7)) return false;
    used_ = 0;
    const auto len = frame_[4], code = frame_[5];
    const uint8_t pos = len == 1 ? code : frame_[6];
    const bool toggle = handle(len, code, pos, now);
    ++frames;
    if (len == 2 && code == 0 && pos <= 12) {
      ++downs;
      if (!toggle && !pending_) ++blocked;
    }
    if (toggle) ++actions;
#ifdef ESP_LOGD
    ESP_LOGD("panel", "t=%lu len=%u code=%u pos=%u toggle=%d", (unsigned long)now, len, code, pos, toggle);
#endif
    return toggle;
  }

 private:
  enum class Phase { Idle, Pressed, Gesture, Released };
  bool tap(uint32_t when) {
    if (!(mask_ & 4)) return true;
    const bool flush=waiting_;
    if (waiting_ && when-first_up_ <= window_) {
      waiting_=false;
      extra=Extra::Double;
      return false;
    }
    first_up_=when;
    waiting_=true;
    return flush;
  }
  bool handle(uint8_t len, uint8_t code, uint8_t pos, uint32_t now) {
    const bool down = len == 2 && code == 0 && pos <= 12;
    const bool drag = len == 2 && code > 0 && code <= 10 && pos <= 10;
    const bool swipe = len == 3 && (code == 12 || code == 13);
    const bool palm = len == 1 && code == 11;
    const bool release = len == 1 && (code <= 10 || (code >= 16 && code <= 26));
    if (!(down || drag || swipe || palm || release)) return false;

    const auto previous = phase_;
    const uint32_t gap = now - last_event_;
    if (mask_ && down && previous==Phase::Pressed && gap<120) return false;
    last_event_ = now;
    if (mask_) {
      // The controller sends DOWN before direction. A missing UP must not
      // disable a tap, and a late gesture must never perform a second action.
      if (down) {
        const bool previous_tap = pending_ && !(mask_ & 8) && tap(now-gap);
        phase_ = Phase::Pressed;
        pending_ = true;
        return previous_tap;
      }
      const bool was_pending = pending_;
      pending_ = false;
      if (previous == Phase::Pressed && !was_pending) {
        phase_ = release ? Phase::Released : Phase::Gesture;
        return false;
      }
      if (was_pending && release && (mask_ & 8) && gap >= duration_) {
        phase_=Phase::Released;
        if (gap < 6000) extra=Extra::Hold;
        return false;
      }
      const uint32_t when=was_pending && waiting_ ? now-gap : now;
      if (swipe) {
        phase_ = Phase::Gesture;
        if (previous == Phase::Gesture && gap < 120) return false;
        const bool left = code == 13;
        if (!(mask_ & (left ? 1 : 2))) return tap(when);
        this->swipe = left ? Swipe::Left : Swipe::Right;
        return false;
      }
      if (release) {
        phase_ = Phase::Released;
        return (was_pending || previous == Phase::Idle ||
               (previous == Phase::Released && gap >= 105) ||
               (previous == Phase::Gesture && code <= 10 && gap > 5500)) && tap(when);
      }
      phase_ = Phase::Gesture;
      return (was_pending || previous == Phase::Idle || gap >= 90) && tap(when);
    }
    if (down) {
      phase_ = Phase::Pressed;
      // Some gestures have no UP. In the first trace a fresh DOWN after a
      // missing UP came as early as 348 ms. Keep a shorter debounce window.
      // The guard only applies to consecutive DOWN frames, never after UP.
      if (previous == Phase::Pressed) return gap >= 120;
      return previous != Phase::Gesture || gap >= 55;
    }
    if (release) {
      phase_ = Phase::Released;
      // Quick taps can arrive as UP only. A held press or swipe may take
      // seconds to finish, so never re-fire on its trailing UP.
      return previous == Phase::Idle || (previous == Phase::Released && gap >= 105)
          || (previous == Phase::Gesture && code <= 10 && gap > 5500);
    }
    phase_ = Phase::Gesture;
    if (previous == Phase::Pressed) return false;
    return previous == Phase::Idle || gap >= 90;
  }
#ifdef ESP_LOGD
  uint8_t raw_[72]{};
  uint8_t raw_size_{0};
  bool overflow_{false};
#endif
  uint32_t first_up_{0}, window_{300}, duration_{650};
  bool waiting_{false}, detached_{false};
  unsigned mask_{0};
  bool pending_{false};
  Phase phase_{Phase::Idle};
  uint8_t frame_[7]{};
  uint8_t used_{0};
  uint32_t last_byte_{0};
  uint32_t last_event_{0};
};

inline TxPanel tx_panel;

