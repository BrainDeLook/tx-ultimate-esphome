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
      {25, 55, 75},                // Rising
      {75, 55, 25},                // Falling
      {30, 55, 30, 55, 30},        // Triple
      {60, 75, 30, 110, 30},       // Heartbeat
      {25, 55, 45, 55, 70},        // Steps
  };
  static constexpr int count = sizeof(patterns)/sizeof(patterns[0]);

  template<typename Motor>
  void start(int pattern, unsigned standard_ms, uint32_t now, Motor &motor) {
    // Drop overlapping requests, including during cooldown.
    if (pattern <= 0 || pattern >= count || active_ || (cooling_ && now-since_ < 60)) return;
    index_=0;
    pattern_=pattern;
    active_=true;
    cooling_=false;
    since_=now;
    duration_=pattern==1 ? standard_ms : patterns[pattern][0];
    motor.turn_on();
  }

  template<typename Motor>
  void tick(uint32_t now, Motor &motor) {
    if (!active_ || now-since_ < duration_) return;
    since_=now;
    duration_=patterns[pattern_][++index_];
    if (index_ & 1) motor.turn_off();
    if (!duration_) {
      active_=false;
      cooling_=true;
    } else if (!(index_ & 1)) {
      motor.turn_on();
    }
  }

 private:
  uint32_t since_{0};
  unsigned duration_{0};
  uint8_t pattern_{0}, index_{0};
  bool active_{false}, cooling_{false};
};
inline Haptics haptics;
}
