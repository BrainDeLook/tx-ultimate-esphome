#pragma once
#include <algorithm>
#include <cmath>
#include <cstdint>

namespace tx86 {
// Both controls represent the same fraction of the available level.
inline float amplitude(float slider) { return slider * slider; }

// ESPHome 2026.12 I2S maps a nonzero volume linearly from -49 to 0 dB.
inline float i2s_volume(float slider) {
  if (slider <= 0.f) return 0.f;
  return std::max(0.001f, 1.f + (40.f / 49.f) * std::log10(slider));
}

class Leveler {
  float gain_{1.f};
  bool first_{true};
 public:
  static constexpr unsigned window = 256;
  void process(int16_t *samples, unsigned count, float level = 1.f) {
    while (count) {
      const unsigned n = std::min(count, window);
      int peak = 0;
      float energy = 0;
      for (unsigned i=0; i<n; ++i) {
        const int x = samples[i];
        peak = std::max(peak, std::abs(x));
        energy += float(x*x);
      }
      // Never boost an already loud block. Limit added gain to 12 dB.
      const float ceiling = peak ? 32112.f / peak : 4.f;
      const float rms = std::sqrt(energy/n);
      const float target = std::clamp(std::min(ceiling, 9600.f / std::max(rms, 1.f)), 1.f, 4.f);
      if (first_ && peak > 64) { gain_ = target; first_ = false; }
      // Fast reduction, slow recovery (~0.5 s at 16 kHz). Silence stays silent.
      const float end = target < gain_ ? target : gain_ + (target-gain_)*(n/8000.f);
      // Reach the lower gain before the first sample that would overload.
      unsigned ramp = n;
      if (ceiling < gain_) {
        for (unsigned i=0; i<n; ++i) {
          if (std::abs(int(samples[i]))*gain_ > 32112.f) { ramp=i+1; break; }
        }
      }
      const float step = (end-gain_)/ramp;
      for (unsigned i=0; i<n; ++i) {
        gain_ = i+1 < ramp ? gain_ + step : end;
        const int x = samples[i];
        samples[i] = int16_t(std::lround(x * gain_ * level));
      }
      gain_=end;
      samples+=n;
      count-=n;
    }
  }
};
}  // namespace tx86
