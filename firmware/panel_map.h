#pragma once
#include <array>
#include <cstdint>
#include <string>

namespace tx86::panel_map {
// One 34-bit slot per LED, six URL-safe digits (high bits first).
// UI reads a master + 28 slots and writes only the selected LEDs.
constexpr char digits[] = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
inline std::string encode(uint64_t master, const uint64_t *slots) {
  std::string out("T1:");
  out.reserve(177);
  for (int i = -1; i < 28; ++i) {
    uint64_t value = i == -1 ? master : slots[i];
    for (int shift = 30; shift >= 0; shift -= 6)
      out.push_back(digits[(value >> shift) & 63]);
  }
  return out;
}

inline bool patch(uint64_t *slots, const std::string &data) {
  if (data.size() != 168) return false;
  std::array<uint64_t,28> next;
  for (int i = 0; i < 28; ++i) {
    if (data.compare(i * 6, 6, "......") == 0) {
      next[i] = slots[i];
      continue;
    }
    uint64_t value = 0;
    for (int j = 0; j < 6; ++j) {
      const auto digit = std::char_traits<char>::find(digits, 64, data[i * 6 + j]);
      if (!digit) return false;
      value = (value << 6) | uint64_t(digit - digits);
    }
    const uint64_t flag = value >> 32;
    if (value != 0 && flag != 2 && flag != 3) return false;
    next[i] = value;
  }
  // Invalid requests cannot partially change a profile.
  for (int i = 0; i < 28; ++i) slots[i] = next[i];
  return true;
}
}  // namespace tx86::panel_map
