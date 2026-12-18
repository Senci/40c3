#!/usr/bin/env bash
# 40C3 greeting gimmicks for fastfetch. Usage: congress.sh countdown|ethic|citizen|chaos
G=$'\e[38;2;117;181;75m' D=$'\e[38;2;59;88;49m' T=$'\e[38;2;19;174;163m' A=$'\e[38;2;250;185;62m' R=$'\e[0m'
start=$(date -d 2026-12-27T10:00 +%s) end=$(date -d 2026-12-31 +%s) now=$(date +%s)

case $1 in
countdown)
  if (( now < start )); then
    s=$((start - now)); d=$((s / 86400)) h=$((s % 86400 / 3600))
    left=$(( (s + 86399) / 86400 )); (( left > 20 )) && left=20
    rep() { local s=; for ((k = 0; k < $1; k++)); do s+=$2; done; printf %s "$s"; }
    echo "${d}d ${h}h until doors open  ${G}$(rep $((20 - left)) ■)${D}$(rep "$left" □)${R}"
  elif (( now < end )); then
    day=$(( (now - start) / 86400 + 1 ))
    echo "${A}day ${day} of 4${R} — you are there. drink mate, sleep 6h, shower."
  else
    echo "see you at 41C3"
  fi ;;
ethic)  # CCC hacker ethics, one per day
  e=("Always yield to the Hands-On Imperative!"
     "All information should be free."
     "Mistrust authority — promote decentralization."
     "Judge hackers by their acting, not bogus criteria."
     "You can create art and beauty on a computer."
     "Computers can change your life for the better."
     "Don't litter other people's data."
     "Make public data available, protect private data.")
  echo "${e[$(( $(date +%j | sed 's/^0*//') % ${#e[@]} ))]}" ;;
citizen)  # official 40C3 citizens, one per terminal
  c=(bip bep Mona Barbara Adam Luckycat bigcat Blahaj)
  echo "${T}${c[RANDOM % ${#c[@]}]}${R} says: be excellent to each other." ;;
chaos)
  echo "$(( $(date +%Y) - 1984 )) years since 1C3 ${D}▪${R} 40th congress" ;;
esac
