#pragma once
#include <stdint.h>

namespace tx86 {
// Alternating motor and pause durations in ms. A zero ends the pattern.
class Haptics {
 public:
  static constexpr uint8_t patterns[][6] = {
      {0},                         // Off
      {25},                        // Standard (uses the panel slider)
      {35},                        // Tap
      {35, 65, 35},                // Double
      {100},                       // Long
      {120},                // Rising
      {120},                // Falling
      {30, 55, 30, 55, 30},        // Triple
      {60, 75, 30, 110, 30},       // Heartbeat
      {25, 55, 45, 55, 70},        // Steps
  };
  static constexpr int count = sizeof(patterns)/sizeof(patterns[0]);

  template<typename Motor>
  void start(int pattern, unsigned standard_ms, float strength, uint32_t now, Motor &motor) {
    // Drop overlapping requests, including during cooldown.
    if (!(strength > 0 && strength <= 100) || pattern <= 0 || pattern >= count || active_ || (cooling_ && now-since_ < 60)) return;
    index_=0;
    pattern_=pattern;
    active_=true;
    cooling_=false;
    since_=now;
    duration_=pattern==1 ? standard_ms : patterns[pattern][0];
    peak_=strength/100.f;
    motor.set_level(level(0));
  }

  template<typename Motor>
  void tick(uint32_t now, Motor &motor) {
    if (!active_) return;
    const uint32_t elapsed=now-since_;
    if (elapsed < duration_) {
      if (pattern_==5 || pattern_==6) motor.set_level(level(elapsed));
      return;
    }
    since_=now;
    duration_=patterns[pattern_][++index_];
    if (index_ & 1) motor.set_level(0.f);
    if (!duration_) {
      active_=false;
      cooling_=true;
    } else if (!(index_ & 1)) {
      motor.set_level(level(0));
    }
  }

 private:
  float level(unsigned elapsed) const {
    // All envelopes are bounded by the user setting, including the first tick.
    if (pattern_==5 || pattern_==6) {
      float t=float(elapsed)/duration_;
      if (pattern_==6) t=1.f-t;
      return peak_*(0.35f+0.65f*t*t*(3.f-2.f*t));
    }
    if (pattern_==9) return peak_*(index_==0 ? .45f : index_==2 ? .72f : 1.f);
    if (pattern_==8 && index_>0) return peak_*(index_==2 ? .75f : .55f);
    return peak_;
  }
  float peak_{0};
  uint32_t since_{0};
  unsigned duration_{0};
  uint8_t pattern_{0}, index_{0};
  bool active_{false}, cooling_{false};
};
inline Haptics haptics;
}
