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
egg)  # time/date triggers first, then one of 50 random lines
  hm=$(date +%H:%M) md=$(date +%m-%d)
  [[ $hm == 13:37 ]] && { echo "${A}1337${R} — you opened a shell at leet o'clock. respect."; exit; }
  [[ $hm == 23:23 ]] && { echo "${A}23:23${R} — fnord. nothing to see here."; exit; }
  [[ $hm == 04:2[0-9] ]] && { echo "it is 4am. the congress calls this \"evening\"."; exit; }
  [[ $md == 12-27 ]] && { echo "${A}doors open today.${R} don't forget your wristband."; exit; }
  [[ $md == 12-31 ]] && { echo "congress is over. post-congress depression starts in 3… 2…"; exit; }
  (( RANDOM % 42 == 0 )) && { echo "${A}you found the 1-in-42 egg.${R} the answer was always 42."; exit; }
  eggs=(
    "fnord."
    "the Computerfreunde Barmbek once had a bunker. the bunker is gone; the hackerspace isn't."
    "the Datenklo is not a bathroom. please stop asking."
    "a Club-Mate a day keeps the sleep away."
    "6-2-1: six hours sleep, two meals, one shower. minimum."
    "the Fairydust rocket is still waiting for launch clearance."
    "a pneumatic tube just delivered this message. probably."
    "the ball pit is a valid place for a code review."
    "your DECT phone has 3 missed calls from an assembly you never joined."
    "there is always one more lightning talk."
    "be an angel: sign up for a shift in the Himmel."
    "blinkenlights: if it doesn't blink, solder it until it does."
    "somewhere in the CCH, someone is lockpicking a lock you own."
    "the Fahrplan is more of a suggestion."
    "Tschunk is not a hydration strategy."
    "every lanyard hides a talk proposal."
    "the wifi works. it's your threat model that's broken."
    "turn it off and on again — the hardware hacking area's motto."
    "you are not lost, you are exploring the assemblies."
    "the c3lingo angels translate talks, not your commit messages."
    "Chaos Post delivers. eventually."
    "there are 10 kinds of hackers: those who sleep and those at congress."
    "have you tried soldering it?"
    "the Hackcenter never sleeps. neither should your fan."
    "loud keyboards are a form of applause."
    "trust the network, verify the cable."
    "it's not a bug, it's an art installation."
    "this terminal has been certified excellent to each other."
    "remember: all creatures welcome. also your weird side project."
    "your laptop stickers are a dependency tree."
    "don't litter other people's data. or the hall."
    "the queue for the Mate fridge is a distributed system."
    "someone just rickrolled the info beamer. again."
    "a citizen is watching. bip approves."
    "Blahaj is on the network and has root."
    "Luckycat is waving at your uptime."
    "Mona would like a word about your dotfiles."
    "difficult to model. easy to love."
    "hydrate. there's no mate in the ball pit."
    "the shortest talk was 0 slides. it was excellent."
    "packets don't sleep. you should."
    "someone pinged 127.0.0.1 and found themselves."
    "the CCH has more blinking LEDs than stars tonight."
    "your git history is the real Fahrplan."
    "assembly tip: bring an extension cord, make a friend."
    "the poc is always listening. mostly to DECT ringtones."
    "every congress starts with 'I'll sleep more this year'."
    "a solder fume is just a hacker's incense."
    "you can create art and beauty on a computer. this greeting tried."
    "the info desk knows. ask the info desk."
    "logout is not an option. it's a lifestyle choice."
  )
  echo "${eggs[RANDOM % ${#eggs[@]}]}" ;;
esac
